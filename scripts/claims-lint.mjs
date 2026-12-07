#!/usr/bin/env node
// Claims lint for the Nethermind docs. Enforces the claims policy in
// CONTRIBUTING.md: banned wording, no competitor names in performance or
// feature contexts, no performance number without a source, no AI attribution.
//
// Usage:
//   node scripts/claims-lint.mjs              lint the roots in claims-lint.config.json
//   node scripts/claims-lint.mjs <file>...    lint only these files (paths relative to the repo)
//   node scripts/claims-lint.mjs --self-test  check the linter against scripts/claims-lint.fixtures
//
// Output: `path:line:col: rule: message`, one per violation. Exit code 1 when
// any violation (or self-test mismatch) is found.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');
const configPath = path.join(scriptDir, 'claims-lint.config.json');
const fixturesDir = path.join(scriptDir, 'claims-lint.fixtures');

function loadConfig() {
  const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const re = (pattern, flags = '') => new RegExp(pattern, `${flags}g`.replace(/g+/, 'g'));
  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return {
    roots: raw.roots,
    extensions: new Set(raw.extensions),
    forbiddenTerms: raw.forbiddenTerms.map(term => ({
      id: term.id,
      regex: re(term.pattern, term.flags),
      allow: (term.allowPhrases ?? []).map(phrase => re(escape(phrase), 'i')),
      message: term.message ?? `"${term.id}" is banned wording`
    })),
    competitors: {
      regex: re(raw.competitors.pattern, raw.competitors.flags),
      forbiddenPaths: raw.competitors.forbiddenPaths.map(p => new RegExp(p)),
      performanceWords: re(raw.competitors.performanceWords, 'i'),
      allowedPaths: raw.competitors.allowedPaths.map(p => new RegExp(p)),
      allowedPhrases: raw.competitors.allowedPhrases.map(p => re(p, 'i'))
    },
    numbers: {
      paths: raw.numbersWithoutSource.paths.map(p => new RegExp(p)),
      regex: re(raw.numbersWithoutSource.pattern, raw.numbersWithoutSource.flags),
      source: new RegExp(raw.numbersWithoutSource.sourcePattern)
    },
    attribution: raw.attribution.map(p => re(p, 'i'))
  };
}

// Replace every match of `regexes` with spaces so offsets stay valid.
function blank(text, regexes) {
  let out = text;
  for (const regex of regexes) {
    out = out.replace(regex, match => ' '.repeat(match.length));
  }
  return out;
}

function lineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '\n') starts.push(i + 1);
  }
  return starts;
}

function position(starts, offset) {
  let lo = 0;
  let hi = starts.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (starts[mid] <= offset) lo = mid;
    else hi = mid - 1;
  }
  return { line: lo + 1, col: offset - starts[lo] + 1 };
}

// Prose paragraphs: runs of non-blank lines outside fenced code blocks.
// Front matter is its own paragraph.
function paragraphs(text, starts) {
  const lines = text.split('\n');
  const result = [];
  let current = null;
  let fence = null;
  const flush = () => {
    if (current) result.push(current);
    current = null;
  };
  lines.forEach((line, index) => {
    const start = starts[index];
    const end = start + line.length;
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fence) {
      if (fenceMatch && fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) {
        fence = null;
      }
      return;
    }
    if (fenceMatch) {
      flush();
      fence = fenceMatch[1];
      return;
    }
    const frontMatterEdge = line === '---' && (index === 0 || current?.frontMatter);
    if (frontMatterEdge && index === 0) {
      flush();
      current = { start, end, frontMatter: true };
      return;
    }
    if (frontMatterEdge) {
      current.end = end;
      flush();
      return;
    }
    if (line.trim() === '') {
      if (!current?.frontMatter) flush();
      return;
    }
    if (current) current.end = end;
    else current = { start, end, frontMatter: false };
  });
  flush();
  return result;
}

// Sentence-sized units of a paragraph: list items, table rows and headings
// start a new unit; `.`, `!` or `?` followed by whitespace ends one.
function sentences(text, paragraph) {
  const units = [];
  let unitStart = paragraph.start;
  const body = text.slice(paragraph.start, paragraph.end);
  const boundary = /\n(?=\s*(?:[-*+]\s|\d+\.\s|\||#|<))|[.!?](?=\s)/g;
  let match;
  while ((match = boundary.exec(body)) !== null) {
    const cut = paragraph.start + match.index + match[0].length;
    units.push({ start: unitStart, end: cut });
    unitStart = cut;
  }
  units.push({ start: unitStart, end: paragraph.end });
  return units;
}

function benchRanges(text) {
  const ranges = [];
  const regex = /<Bench\b[\s\S]*?(?:\/>|<\/Bench>)/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    ranges.push([match.index, match.index + match[0].length]);
  }
  return ranges;
}

export function lintText(relPath, text, config) {
  const file = relPath.split(path.sep).join('/');
  const starts = lineStarts(text);
  const violations = [];
  const report = (offset, rule, message) => {
    const { line, col } = position(starts, offset);
    violations.push({ file, line, col, rule, message });
  };
  const each = (regex, haystack, fn) => {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(haystack)) !== null) {
      fn(match);
      if (match[0] === '') regex.lastIndex++;
    }
  };

  // (a) banned wording
  for (const term of config.forbiddenTerms) {
    each(term.regex, blank(text, term.allow), match =>
      report(match.index, `forbidden-term/${term.id}`, term.message)
    );
  }

  // (d) AI attribution
  for (const regex of config.attribution) {
    each(regex, text, match =>
      report(match.index, 'ai-attribution', `AI attribution is not allowed: "${match[0]}"`)
    );
  }

  // (b) competitor names
  const { competitors } = config;
  const neutral = blank(text, competitors.allowedPhrases);
  const paras = paragraphs(text, starts);
  if (competitors.forbiddenPaths.some(p => p.test(file))) {
    each(competitors.regex, neutral, match =>
      report(
        match.index,
        'competitor-in-page',
        `"${match[0]}" must not be named on performance, feature, blog or landing pages`
      )
    );
  } else if (!competitors.allowedPaths.some(p => p.test(file))) {
    for (const paragraph of paras) {
      for (const unit of sentences(text, paragraph)) {
        const sentence = neutral.slice(unit.start, unit.end);
        competitors.performanceWords.lastIndex = 0;
        if (!competitors.performanceWords.test(sentence)) continue;
        each(competitors.regex, sentence, match =>
          report(
            unit.start + match.index,
            'competitor-performance-sentence',
            `"${match[0]}" appears in the same sentence as a performance word`
          )
        );
      }
    }
  }

  // (c) performance numbers need a source
  if (config.numbers.paths.some(p => p.test(file))) {
    const benches = benchRanges(text);
    const inBench = offset => benches.some(([from, to]) => offset >= from && offset < to);
    for (const paragraph of paras) {
      const body = text.slice(paragraph.start, paragraph.end);
      if (config.numbers.source.test(body)) continue;
      each(config.numbers.regex, body, match => {
        const offset = paragraph.start + match.index;
        if (inBench(offset)) return;
        report(
          offset,
          'number-without-source',
          `"${match[0]}" needs a <Bench> component, a link or a facts: id in its paragraph`
        );
      });
    }
  }

  return violations.sort((x, y) => x.line - y.line || x.col - y.col);
}

function collectFiles(root, config) {
  const files = [];
  const visit = dir => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(full);
      else if (config.extensions.has(path.extname(entry.name))) files.push(full);
    }
  };
  for (const scanRoot of config.roots) visit(path.join(root, scanRoot));
  return files.sort();
}

function lintFiles(root, files, config) {
  return files.flatMap(full =>
    lintText(path.relative(root, full), fs.readFileSync(full, 'utf8'), config)
  );
}

const format = v => `${v.file}:${v.line}:${v.col}: ${v.rule}: ${v.message}`;

// Attribution fixtures are assembled at run time so no file in the repository
// contains an attribution line.
function attributionCases() {
  const parts = [
    ['Generated', 'with [Claude Code](https://example.com)'],
    ['Co-Authored', '-By: Claude <noreply@example.com>'],
    ['🤖 AI', 'agent (tool / model) on behalf of @someone']
  ];
  return {
    text: `# Page\n\n${parts.map(p => (p[1].startsWith('-') ? p.join('') : p.join(' '))).join('\n\n')}\n\nAI agents can call the node's MCP server.\n`,
    expected: ['3:ai-attribution', '5:ai-attribution', '7:ai-attribution', '7:ai-attribution']
  };
}

function selfTest(config) {
  const expected = JSON.parse(fs.readFileSync(path.join(fixturesDir, 'expected.json'), 'utf8'));
  const actual = {};
  for (const v of lintFiles(fixturesDir, collectFiles(fixturesDir, config), config)) {
    (actual[v.file] ??= []).push(`${v.line}:${v.rule}`);
  }
  const synthetic = attributionCases();
  actual['<attribution>'] = lintText('docs/ai/page.md', synthetic.text, config).map(
    v => `${v.line}:${v.rule}`
  );
  expected['<attribution>'] = synthetic.expected;

  let failures = 0;
  for (const file of new Set([...Object.keys(expected), ...Object.keys(actual)])) {
    const want = [...(expected[file] ?? [])].sort().join('\n');
    const got = [...(actual[file] ?? [])].sort().join('\n');
    if (want !== got) {
      failures++;
      console.error(
        `self-test mismatch in ${file}\n  expected:\n    ${want.replace(/\n/g, '\n    ') || '(none)'}\n  actual:\n    ${got.replace(/\n/g, '\n    ') || '(none)'}`
      );
    }
  }
  const fixtureFiles = Object.keys(expected).length;
  if (failures) {
    console.error(`claims-lint self-test: ${failures} of ${fixtureFiles} fixtures failed`);
    return 1;
  }
  console.log(`claims-lint self-test: ${fixtureFiles} fixtures passed`);
  return 0;
}

function main(argv) {
  const config = loadConfig();
  if (argv.includes('--self-test')) return selfTest(config);
  const files = argv.length
    ? argv.map(arg => path.resolve(repoRoot, arg))
    : collectFiles(repoRoot, config);
  const violations = lintFiles(repoRoot, files, config);
  for (const v of violations) console.log(format(v));
  if (violations.length) {
    console.error(`claims-lint: ${violations.length} violation(s) in ${files.length} file(s)`);
    return 1;
  }
  console.log(`claims-lint: ${files.length} file(s) clean`);
  return 0;
}

process.exitCode = main(process.argv.slice(2));
