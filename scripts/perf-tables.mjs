#!/usr/bin/env node
// Writes plain Markdown tables of results.json records into performance pages, between
// `{/* perf-table <filter JSON> */}` and `{/* /perf-table */}`. The filter uses the
// <BenchTable> keys; a value may be a string or a list of accepted strings. The tables
// keep the numbers in the page text, which the llms files and `.md` twins otherwise lose.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { formatValue } from '../src/components/Bench/format.mjs';
import { selectRecords } from '../src/components/Bench/select.mjs';

const siteRoot = fileURLToPath(new URL('../', import.meta.url));

const SITE_URL = 'https://docs.nethermind.io';
const block = /(\{\/\* perf-table (\{.*?\}) \*\/\}\n)([\s\S]*?)(\{\/\* \/perf-table \*\/\})/g;
const shortBoundary = {
  'engine_newPayload response time':
    "End-to-end response time seen by the consensus client. On the normal new-block path the response does not wait for the block's own commit; repeated calls and waits for other commits differ, see the full boundary above",
  'engine_newPayload throughput (total gas / total response time)':
    'Total gas of the observed blocks / summed engine_newPayload response time',
  'Sync duration': 'Duration syncoor reports for each successful run',
  'Execution-client disk usage at sync end':
    'Execution-client disk usage in the last syncoor progress entry of each successful run'
};

const cell = value => String(value).replaceAll('|', '\\|');

export function renderTable(records, filter) {
  const rows = selectRecords(records, filter);
  if (!rows.length) throw new Error(`No records match perf-table filter ${JSON.stringify(filter)}`);
  const lines = [
    '<details>',
    '<summary>Data as a table</summary>',
    '',
    '| Metric | Statistic | Value | Window (UTC) | Nethermind | Network | Hardware | Boundary | Samples | Source |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |'
  ];
  for (const record of rows) {
    const boundary = shortBoundary[record.metric];
    if (!boundary) throw new Error(`No short boundary for metric: ${record.metric}`);
    lines.push(
      `| ${[
        record.metric,
        record.statistic,
        `${formatValue(record)} ${record.unit}`,
        `${record.window.from} to ${record.window.to}`,
        record.nethermind_version,
        record.network,
        record.hardware,
        boundary,
        record.sample_size,
        `[public source](${record.source_url}), [archived data](${SITE_URL}${record.archived_path})`
      ]
        .map(cell)
        .join(' | ')} |`
    );
  }
  lines.push('', '</details>', '');
  return lines.join('\n');
}

export function renderPage(records, text) {
  return text.replace(
    block,
    (_, open, filter, _body, close) =>
      `${open}\n${renderTable(records, JSON.parse(filter))}\n${close}`
  );
}

// Formatters pad table cells; compare the content, not the padding.
const normalize = text =>
  text
    .replace(/[ \t]+/g, ' ')
    .replace(/\| ?-+ ?(?=\|)/g, '|---')
    .replace(/\n{2,}/g, '\n')
    .trim();

async function performancePages(root) {
  const dirs = [path.join(root, 'docs/performance')];
  for (const version of await readdir(path.join(root, 'versioned_docs'))) {
    dirs.push(path.join(root, 'versioned_docs', version, 'performance'));
  }
  const pages = [];
  for (const dir of dirs) {
    let names;
    try {
      names = await readdir(dir);
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    pages.push(...names.filter(name => name.endsWith('.mdx')).map(name => path.join(dir, name)));
  }
  return pages;
}

// Use the same selectors as the published page tables, including accepted-value lists.
export async function unmatchedRecords(records, { root = siteRoot } = {}) {
  const matched = new Set();
  for (const page of await performancePages(root)) {
    const text = await readFile(page, 'utf8');
    for (const [, , filter] of text.matchAll(block)) {
      for (const record of selectRecords(records, JSON.parse(filter))) matched.add(record.id);
    }
  }
  return records.filter(record => !matched.has(record.id));
}

// Returns the pages whose tables do not match `records`; rewrites them when `write` is set.
export async function syncPerfTables(records, { root = siteRoot, write = false } = {}) {
  const stale = [];
  for (const page of await performancePages(root)) {
    const text = await readFile(page, 'utf8');
    const next = renderPage(records, text);
    if (normalize(next) === normalize(text)) continue;
    stale.push(path.relative(root, page));
    if (write) await writeFile(page, next);
  }
  return stale;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const { records } = JSON.parse(
      await readFile(path.join(siteRoot, 'static/data/performance/results.json'), 'utf8')
    );
    const check = process.argv.includes('--check');
    const stale = await syncPerfTables(records, { write: !check });
    for (const page of stale) console.log(`${check ? 'Stale' : 'Wrote'} ${page}`);
    if (check && stale.length) process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
