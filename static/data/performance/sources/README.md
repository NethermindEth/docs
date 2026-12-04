# Public performance evidence

Add a measurement to `results.json` only when its public source supplies a date window, exact reported Nethermind version, hardware and metric boundary. A missing record makes `<Bench>` and `<StatTile>` throw during rendering; don't put an unpublished ID on a page.

## Refresh and validate

Run from the repository root with Node.js 22:

```sh
node scripts/perf-refresh.mjs --dry-run
node scripts/perf-refresh.mjs
node scripts/validate-perf-data.mjs
```

To inspect a smaller or historical window, use `--days 1 --to 2026-12-03`. The default covers the previous seven complete UTC days. `--source engine` or `--source syncoor` selects one adapter; without it, the script refreshes both.

Dry runs fetch and validate the same data but write no performance files. They print each proposed archive path and the record count. If the requested window has no eligible data or an index is stale, the refresh exits successfully with a notice and leaves all performance files unchanged. When `GITHUB_STEP_SUMMARY` is set, it also appends the reason to the job summary. HTTP failures, invalid source shapes and schema errors still fail the job. The weekly workflow opens a data PR only when measurements change. Reviewers must verify claims and populate `fact_ids` before citing a new measurement in prose.

The validator implements only the JSON Schema keywords that `results.schema.json` uses and rejects unsupported keywords. It also checks unique IDs, ordered windows and archive files, including optional rank evidence; it rejects paths that escape this directory through symlinks.

## What the archives preserve

Archives contain Nethermind-only source extracts, not complete multi-client API responses. Filenames include the SHA-256 of their contents; refreshes preserve existing archives and older measurement windows. Repeating a refresh against unchanged responses leaves `results.json` and its `generated` timestamp unchanged. That timestamp tracks a data update, not when an experiment ran.

**Engine response measurements:** the public ethPandaOps CBT API supplies VALID `engine_newPayload` observations from the utility reference-node cluster. Each cohort keeps one node and one exact reported version. The refresh accepts only the release in its `DOCUMENTED_VERSION` constant or that release's preview builds whose commits GitHub proves are ancestors of the release tag. Humans update the constant when documentation moves to a new release. Preview records explicitly identify development builds and list their commits in notes; archives preserve the reported version and comparison evidence. The refresh skips all other versions without archiving them and reports when a window has no eligible data. Archives retain every eligible observation, including repeated slots, and the pinned Lab hardware source. The script does not compute common-client slot intersections, ranks or throughput. Hardware comes from [Lab's pinned cluster specification](https://github.com/ethpandaops/lab/blob/8e57f02c742b7c917de70a63c71477a1aef677ab/src/constants/eip7870.ts), whose hash the refresh checks.

**Sync duration measurements:** public syncoor network indexes identify runs, and each run's `main_file` supplies CPU and RAM metadata. The same version-eligibility policy applies. The refresh rejects an index whose `generated` timestamp predates the end of the requested UTC window. Cohorts separate reported versions, image tags and CPU/memory configurations. Archives retain failed-run statuses alongside successful durations; records state the completion count. Hardware descriptions do not claim a storage model that the source doesn't provide. Consensus pairings and storage configuration remain uncontrolled, so these cohorts aren't matched-hardware experiments.

Both adapters publish median, mean, p95, p99, minimum and maximum absolute measurements. Median, p95 and p99 use linear interpolation between closest ranks, the default of `numpy.quantile` (`method='linear'`): for `n` sorted values the p-quantile sits at position `(n - 1) × p` and interpolates between its two neighbours, so the median of an even count averages the middle pair. Missing metadata, unexpected source shapes, pagination loops and HTTP errors stop the refresh without replacing results with guessed values. The script sends public HTTPS GETs and refuses redirects. Only GitHub API requests optionally use `GITHUB_TOKEN` for authenticated rate limits; the workflow supplies its repository token. Requests to measurement APIs never receive it.

Optional rank records need their own archived evidence and computation text. The refresh never creates them. Never add another execution client's name or value to a record or source extract.

## Rendering in MDX

```jsx
import Bench, { BenchTable } from '@site/src/components/Bench';
import StatTile from '@site/src/components/StatTile';

<Bench id="an-existing-record-id" />
<BenchTable filter={{ network: 'mainnet', statistic: 'p99' }} />
<StatTile id="an-existing-record-id" label="engine_newPayload response time" />
```

Replace the example IDs with IDs already in `results.json`. Tables accept exact-match filters on `id`, `metric`, `network`, `statistic`, `class` and `nethermind_version`; an empty selection renders an explicit empty-state message. Cards, tiles and tables show measurement dates and evidence links, including archived source extracts.
