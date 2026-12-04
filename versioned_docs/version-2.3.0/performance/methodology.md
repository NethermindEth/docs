---
title: Methodology
description: Sources, populations, percentile method, eligibility and refresh workflow behind Nethermind's public performance records, and how to reproduce them.
sidebar_position: 4
---

This page describes how every record on the [results](results.mdx) page is built, so that you can recompute it from the archived files.

## Sources

| Source                                                                                 | What it publishes                                                                  | Endpoint                                                                                                                               | Hardware source                                                                                                                                   |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ethPandaOps Lab](https://lab.ethpandaops.io/ethereum/execution/timings)               | `engine_newPayload` response time, status and gas per slot for each reference node | [CBT API `int_engine_new_payload`](https://cbt-api-mainnet.analytics.production.platform.ethpandaops.io/api/v1/int_engine_new_payload) | [Lab cluster specs at commit 8e57f02c](https://github.com/ethpandaops/lab/blob/8e57f02c742b7c917de70a63c71477a1aef677ab/src/constants/eip7870.ts) |
| [ethPandaOps syncoor](https://syncoor-data.ethpandaops.io/networks/mainnet/index.json) | One entry per sync run: client versions, status, duration, disk usage              | `https://syncoor-data.ethpandaops.io/networks/<network>/index.json`                                                                    | `system_info` in each run's `main_file`                                                                                                           |
| Nethermind [GitHub releases](https://github.com/NethermindEth/nethermind/releases)     | Release notes with figures measured by the Nethermind team                         | Release pages                                                                                                                          | Not published                                                                                                                                     |

All records are labelled `independent` because ethPandaOps runs both data sets.
Release-note figures are not records and are not repeated, because the notes publish no hardware or measurement dates.

## Populations

### Lab payload response time

- **Rows:** `status = VALID`, node class `eip7870-block-builder`, node name containing `utility`, on Ethereum mainnet.
- **Node:** `ethpandaops/mainnet/utility-mainnet-prysm-nethermind-tysm-7870-001`, paired with Prysm.
- **Hardware:** AMD Ryzen 7 7700 (8 cores/16 threads, up to 5.4 GHz), 64 GB DDR5 5200 MT/s, 2× 954 GB Samsung MZVL21T0HCLR-00B00 NVMe in RAID, as listed in the [Lab cluster specs](https://github.com/ethpandaops/lab/blob/8e57f02c742b7c917de70a63c71477a1aef677ab/src/constants/eip7870.ts).
- **Common slots:** only slots that every execution client in the utility cluster observed in the window. On those slots, every VALID Nethermind observation counts, including repeated `engine_newPayload` calls for the same slot.
- **Windows:** whole UTC days, inclusive. 2026-10-26 to 2026-11-01 holds 50128 common slots and 50128 Nethermind observations. 2026-11-11 to 2026-11-17 holds 50253 common slots and 50316 observations, 63 of them repeat calls for a slot already observed.
- **Boundary:** The number is the end-to-end response time the consensus client sees. Since 2.1.0, on the normal new-block path, the response does not wait for the block's own state commit. The commit and the chain update can overlap sending the response, and the measurement does not isolate or subtract that work. A block this node has already executed, or a repeated call, can be answered without executing the block again. A request can also wait for its parent to commit, or for an earlier copy of the same block to leave the processing queue.
- **Throughput:** total gas used divided by total response time over the same observations, in MGas/s (millions of gas per second of response time). It is not the network's throughput or capacity.

### Syncoor sync duration and disk usage

- **Runs:** Nethermind entries whose reported version is exactly the cohort's version (for example `v2.2.2`). The image is `nethermind/nethermind:latest`, so the reported version, not the tag, defines the cohort.
- **Window:** the first and last run start time in the cohort (UTC).
- **Statistics:** successful runs only. Each record states successful and attempted runs.
- **Disk usage:** `last_entry.de` of each successful run, divided by 2^30 to give GiB.
- **Hardware:** the CPU model and memory from `system_info` of every run in the cohort. Every run reports an AMD Ryzen 7 7700 with 62 GiB of memory. All mainnet runs are on Hetzner machines. The 2.3.0 cohorts mix machines: Sepolia has 9 Hetzner runs and 1 ASUS run, Hoodi has 10 Hetzner runs and 2 ASUS runs. Syncoor does not report storage, and the consensus client varies from run to run.

## Version eligibility

A record must name the exact Nethermind version that produced it.

- A release tag qualifies as reported: `2.3.0` is 2.3.0.
- A Lab preview build (`2.3.0-preview+<commit>`) qualifies only if its commit is an ancestor of the 2.3.0 tag (`8b187c8ce0`). Such records are labelled "Nethermind 2.3.0-preview development builds (ancestors of the 2.3.0 tag)" and list every build commit in their notes.
- All other builds are skipped.

## Percentile method

Median, p90, p95 and p99 use linear interpolation between closest ranks, the default of `numpy.quantile` (`method='linear'`).
For `n` sorted values, the p-quantile sits at position `(n - 1) × p` (counting from 0) and takes the weighted average of its two neighbours.
The median of an even count is therefore the mean of the two middle values.
Mean, minimum and maximum are computed over the same population.

## Refresh workflow

The refresh scripts live in the [docs repository](https://github.com/NethermindEth/docs); run them from a clone of it.
`scripts/perf-refresh.mjs` fetches the public APIs, applies the eligibility rule and the percentile method above, writes Nethermind-only archives under `static/data/performance/sources/` and adds records to `results.json`.
A weekly workflow runs it and opens a data pull request only when measurements change.
It also rewrites the plain Markdown data tables on the performance pages, and `node scripts/validate-perf-data.mjs` fails when a table no longer matches `results.json`.
A reviewer adds the facts behind each new record before any page cites it.

```bash
node scripts/perf-refresh.mjs --dry-run --days 1 --to 2026-11-17 --source engine
node scripts/validate-perf-data.mjs
```

`--days` and `--to` select whole UTC days; `--source` picks `engine` or `syncoor`.
The script refuses a syncoor index whose `generated` timestamp is older than the end of the requested window, and leaves all files unchanged when a window has no eligible data.

The refresh script keeps every eligible Nethermind observation in the window and does not apply the common-slot filter, because it fetches Nethermind rows only.
The two Lab windows on the results page were computed with the common-slot filter from the full multi-client rows; their archives keep only the Nethermind rows on those slots.

## Reproduce the numbers

The archives are published with this site under `/data/performance/sources/`, and each record's **Archived data** link points to its own. In the docs repository they sit in `static/data/performance/sources/`. Each filename ends with the SHA-256 of the file's contents.

| Archive                              | Contents                                                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `engine-<from>-<to>-<sha256>.csv.gz` | Nethermind rows on common slots: slot, block number, response time (ms), gas used, gas limit, reported build       |
| `engine-hardware-<sha256>.ts`        | The utility cluster entry of the Lab hardware specs                                                                |
| `syncoor-<network>-<sha256>.json`    | Every Nethermind run of the cohorts: version, image, consensus client, status, duration, disk usage, `system_info` |

Download the archives you need into the current directory, for example:

```bash
curl -O https://docs.nethermind.io/data/performance/sources/engine-2026-11-11-2026-11-17-058874b832e2a0304f98e0dc14e81747312ed0a4d3e97e2b6881666594d6f3d7.csv.gz
curl -O https://docs.nethermind.io/data/performance/sources/syncoor-mainnet-306985b8aff958227a3ca7a112d4964088bc0309d4b3616c478e6c8b15c84c06.json
```

To recompute the Lab median, p95 and p99 for one window:

```python
import csv, gzip
import numpy as np

path = "engine-2026-11-11-2026-11-17-058874b832e2a0304f98e0dc14e81747312ed0a4d3e97e2b6881666594d6f3d7.csv.gz"
with gzip.open(path, "rt") as f:
    rows = list(csv.DictReader(f))
ms = np.array([float(r["duration_ms"]) for r in rows])
gas = sum(int(r["gas_used"]) for r in rows)
print(len(ms), np.quantile(ms, [0.5, 0.95, 0.99]), ms.mean(), ms.max())
print(gas / 1e6 / (ms.sum() / 1000), "MGas/s")
```

To recompute a syncoor cohort:

```python
import json
import numpy as np

runs = json.load(open("syncoor-mainnet-306985b8aff958227a3ca7a112d4964088bc0309d4b3616c478e6c8b15c84c06.json"))["runs"]
cohort = [r for r in runs if r["version"].startswith("Nethermind/v2.2.2+")]
ok = [r for r in cohort if r["status"] == "success"]
print(f"{len(ok)}/{len(cohort)}", np.median([r["duration_s"] for r in ok]), min(r["duration_s"] for r in ok))
print(np.median([r["el_disk_bytes_end"] / 2**30 for r in ok]), "GiB")
```

The common-slot filter cannot be re-derived from the archives alone, because they hold no other client's rows.
To check it, fetch the same window from the CBT API without the Nethermind filter and keep the slots that every execution client reported.

_Last verified: Nethermind 2.3.0_

<!-- facts: PERF-0001, PERF-0009, PERF-0017, PERF-0018, PERF-0020, PERF-0021, PERF-0037, PERF-0040, PERF-0041, BLK-0046, BLK-0048, NEW-W4Perf-0012, NEW-W4Perf-0001, NEW-W4Perf-0002, NEW-W4Perf-0003, NEW-W4Perf-0004, NEW-W4Perf-0005, NEW-W4Perf-0006, NEW-W4Perf-0007, NEW-W4Perf-0008, NEW-W6Blog-0001, exec:perf-refresh-dryrun-linear.log -->
