/**
 * Path of the Markdown twin that docusaurus-plugin-llms writes for a doc of
 * the latest version: `/a/b/` -> `/a/b.md`, `/` -> `/index.md`.
 */
export function markdownTwinPath(docPath: string): string {
  const trimmed = docPath.replace(/\/+$/, '');
  return trimmed === '' ? '/index.md' : `${trimmed}.md`;
}
