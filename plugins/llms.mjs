// Wraps docusaurus-plugin-llms and cleans its output after it is written.
// Docusaurus runs plugin postBuild hooks in parallel, so the cleanup has to run
// inside the same hook, after the wrapped plugin has finished.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import llmsPlugin from 'docusaurus-plugin-llms';

const plugin = llmsPlugin.default ?? llmsPlugin;

// Heading IDs such as `{#option-1}` or MDX-escaped `\{#option-1\}` at line end.
const headingId = /[ \t]*\\?\{#[\w-]+\\?\}[ \t]*$/gm;
// JSX-only attributes are noise in plain Markdown.
const className = / className="[^"]*"/g;

async function* markdownOutputs(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* markdownOutputs(full);
    else if (entry.name.endsWith('.md') || /^llms.*\.txt$/.test(entry.name)) yield full;
  }
}

export default function llmsWithCleanup(context, options) {
  const inner = plugin(context, options);
  const siteUrl = context.siteConfig.url.replace(/\/$/, '');
  return {
    ...inner,
    name: 'llms-with-cleanup',
    async postBuild(props) {
      await inner.postBuild?.(props);
      for await (const file of markdownOutputs(props.outDir)) {
        const text = await readFile(file, 'utf8');
        const cleaned = text
          .replaceAll('pathname:///', `${siteUrl}/`)
          .replace(/\]\(\/(images|img)\//g, `](${siteUrl}/$1/`)
          .replace(headingId, '')
          .replace(className, '');
        if (cleaned !== text) await writeFile(file, cleaned);
      }
    }
  };
}
