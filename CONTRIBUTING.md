# Contributing to the Nethermind docs

The site is built with [Docusaurus](https://docusaurus.io) and published to
https://docs.nethermind.io from the `main` branch.

## Set up

Node.js 20 or later is required; CI uses Node.js 22.

```bash
npm ci
npm start        # dev server with live reload
npm run build    # production build into ./build
npm run serve    # serve ./build locally
```

## Where to edit

| Folder                                         | Version               | URL           | Search engines                |
| ---------------------------------------------- | --------------------- | ------------- | ----------------------------- |
| `versioned_docs/version-2.3.0/`                | 2.3.0, latest release | `/`           | indexed                       |
| `docs/`                                        | Next, unreleased      | `/next/`      | `noindex`                     |
| `versioned_docs/version-2.2.0/`                | 2.2.0                 | `/2.2.0/`     | indexed                       |
| `versioned_docs/version-{2.1.0,2.0.0,1.39.0}/` | unmaintained          | `/<version>/` | `noindex`, not in the sitemap |

- Change the latest docs in `versioned_docs/version-2.3.0/` and make the same
  change in `docs/`, so the next release starts from current content.
- Document only what ships in a released version. A feature, flag or default
  that exists only on `master` waits for the release that ships it.
- Every page needs a `description` in its front matter (160 characters at
  most). It is used for search results, link previews and `llms.txt`.
- Link to other pages by file path (`../fundamentals/sync.md#snap-sync`), not by
  URL. The build fails on broken links, broken anchors and broken Markdown
  links.
- When you move or delete a page, add a redirect in `redirects.js`.

## Claims policy

These rules apply to every page, the landing page and the blog.

1. **Released versions only.** Content describes Nethermind 2.3.0 and the
   Nethermind light client 1.0.2. Nothing from an unreleased version, `master`
   or a preview.
2. **No competitor comparisons.** No page names another client (Reth, Geth,
   Erigon, Besu, ethrex, revm, Helios, Nimbus-EL or any other) in a performance
   or feature-versus context. No comparison pages, no ratios against another
   client, no head-to-head tables. Neutral ecosystem facts are allowed: the
   consensus clients Nethermind pairs with, the migration-from-Geth guide,
   Kurtosis `el_type` values, Geth-compatible tracer output.
3. **Performance numbers come from public sources only.** Every number states
   the date window, Nethermind version, hardware and metric boundary, and links
   to a public source a reader can open (ethPandaOps, syncoor, or third-party
   public data labelled as third-party-run). A measurement of an unreleased
   build qualifies only when its commit is an ancestor of the documented release
   tag, and it is labelled as a development build with its commits; builds after
   the tag never qualify. A rank in a field may be stated without naming any other
   client, and only when the public source shows it for that exact window.
4. **Banned wording:** "fastest", "blazing", "beats", "superinstructions",
   "JIT" (the only allowed statement is that Nethermind has no EVM JIT), "EVM2",
   "Paradigm".
5. **Facts are checked against the code** at the release tag (config keys,
   defaults, metrics, RPC methods, CLI options), not against older docs.
6. **No AI attribution** in pages, commits or pull requests.

### How the claims lint enforces it

`npm run claims-lint` scans `docs/`, `versioned_docs/version-2.3.0/`,
`src/pages/` and `blog/` (`.md`, `.mdx`, `.tsx`) and prints one
`file:line:col: rule: message` per violation.

| Rule                              | Fails on                                                                                                                                                                                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `forbidden-term/*`                | banned wording from rule 4, anywhere in the file                                                                                                                                                                                             |
| `competitor-in-page`              | any competitor name in `performance/`, `features`, `why-nethermind`, `whats-new`, `blog/` or `src/pages/`                                                                                                                                    |
| `competitor-performance-sentence` | a competitor name in the same sentence, list item or table row as a performance word (faster, slower, speed, throughput, MGas, latency, p99, benchmark, …). Pages named `migrating-from-geth`, `consensus-clients` or `kurtosis` are exempt. |
| `number-without-source`           | in `performance/` and `blog/`, a number with a unit (ms, MGas/s, GiB/s, TPS, %, x) outside a `<Bench>` component and with no link and no `facts:` id in the same paragraph or table                                                          |
| `ai-attribution`                  | AI attribution lines such as "Generated with" followed by a tool name                                                                                                                                                                        |

Fix a `number-without-source` violation by rendering the value from the data
file with `<Bench id="..." />`, or by linking the public source in the same
paragraph. Code blocks are not checked for numbers.

The terms, competitor list, allowed phrases and paths live in
`scripts/claims-lint.config.json`. After changing the linter or its config, run
`node scripts/claims-lint.mjs --self-test`; it checks the rules against the
fixtures in `scripts/claims-lint.fixtures/` and their expected results in
`expected.json`. To lint only some files:
`node scripts/claims-lint.mjs docs/fundamentals/sync.md`.

## Checks

CI (`.github/workflows/build.yml`) runs these on every pull request. Run them
before you push:

```bash
npm run format:check   # oxfmt; `npm run format` fixes
npm run lint           # oxlint
npm run claims-lint    # self-test, then the claims lint
npm run build          # fails on broken links and anchors
```

The publish workflow also checks the links of the built site with
[lychee](https://lychee.cli.rs): internal links (including the `.md` files
listed in `llms.txt`) must resolve; external links are reported but do not
block a publish. To run the internal check locally after a build:

```bash
lychee --offline --root-dir "$PWD/build" --index-files index.html \
  --exclude-path 'build/404\.html' \
  --remap "https://docs\.nethermind\.io/(.*) file://$PWD/build/\$1" \
  'build/**/*.html' build/llms.txt
```

## Regenerating references

The configuration options, metrics and JSON-RPC namespaces are generated from
the client source by DocGen
([`tools/DocGen`](https://github.com/NethermindEth/nethermind/tree/master/tools/DocGen)
in the client repository). Do not edit the generated files by hand:

- `fundamentals/configuration.md`
- `monitoring/metrics/metrics.md`
- `interacting/json-rpc-ns/*.md`
- the database size tables in `fundamentals/database.md`

Generate from the release tag the docs describe, so the output matches that
release:

```bash
git clone https://github.com/NethermindEth/nethermind.git
cd nethermind
git checkout 2.3.0
# If DocGen fixes newer than the tag are needed, bring in tools/DocGen only:
#   git checkout <commit> -- tools/DocGen
cd tools/DocGen/DocGen
dotnet run -c Release -- /path/to/docs --config --metrics --jsonrpc
```

DocGen writes into `docs/`. Copy the generated files to
`versioned_docs/version-2.3.0/` at the same paths, then run the checks above.
`--dbsize --dbsize-src <dir>` regenerates the database sizes from a directory
of size reports and writes both `docs/` and the latest version.

## Performance data

Performance pages render numbers from `static/data/performance/results.json`
(schema: `results.schema.json`) with the `<Bench>` component. A scheduled
workflow (`.github/workflows/perf-refresh.yml`) refreshes the data from public
sources and opens a pull request. To validate the data file after editing it:

```bash
node scripts/validate-perf-data.mjs
```

## Search and AI-readable files

- `llms.txt`, `llms-full.txt`, `llms-*.txt` and one `.md` file per page are
  generated at build time from `versioned_docs/version-2.3.0/` by
  `docusaurus-plugin-llms` (configured in `docusaurus.config.js`). The agent
  preamble at the top of `llms.txt` is `llmsRootContent` in the same file;
  update it when a release changes a fact it states.
- Algolia DocSearch indexes the latest version and 2.2.0. The crawler
  configuration is `algolia/crawler-config.js`; paste changes into the Algolia
  crawler editor.
- `context7.json` configures [Context7](https://context7.com).

## Releasing a new docs version

When a new Nethermind release ships (for example 2.4.0):

1. Update the content in `docs/`, then run `npm run docusaurus docs:version 2.4.0`.
2. In `docusaurus.config.js`, set `latestVersion` to the new version and move
   the version that drops out of support into `archivedVersions`.
3. Point the llms plugin, `context7.json` (`folders`) and the claims lint
   (`roots` in `scripts/claims-lint.config.json`) at the new versioned folder,
   and update `algolia/crawler-config.js` so it indexes the new latest and the
   previous version.
