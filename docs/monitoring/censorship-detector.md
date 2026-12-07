---
title: Censorship detector
description: Enable Nethermind's transaction-censorship detector and interpret its block flags, configuration, and metrics.
sidebar_position: 4
---

The censorship detector checks processed blocks for potential transaction censorship. It compares transactions in the local pool with transactions in a block and can track specific destination addresses. Detection is off by default.

## Enable detection

Add `--CensorshipDetector.Enabled true` to your normal node launch options. To expose its metrics through Prometheus as well:

```bash
nethermind \
  --CensorshipDetector.Enabled true \
  --Metrics.Enabled true \
  --Metrics.ExposePort 8008
```

The Prometheus endpoint is `/metrics` on the configured metrics port. See [Grafana and Prometheus](./metrics/grafana-and-prometheus.md) for collection setup.

## Configuration

| Key                                                  | Default | Purpose                                                                          |
| ---------------------------------------------------- | ------- | -------------------------------------------------------------------------------- |
| `CensorshipDetector.Enabled`                         | `false` | Enable the detector.                                                             |
| `CensorshipDetector.BlockCensorshipThreshold`        | `2`     | Number of consecutive potentially censored blocks required to report censorship. |
| `CensorshipDetector.AddressesForCensorshipDetection` | `null`  | Optional list of destination addresses to track.                                 |

See the [configuration reference](../fundamentals/configuration.md) for configuration formats.

## Detection rule

The detector skips blocks while the block tree reports that the node is syncing. Once the node is synced, it flags a nonempty block for potential censorship if either condition holds:

- The best transaction in the local pool outranks the detector's best block comparison candidate.
- `2 * included < candidates`, using the address counts below.

Both the best and worst block comparison candidates start as the block's first transaction, which can carry blobs. Only non-blob transactions can subsequently replace them when they rank better or worse, respectively; the detector tracks the worst candidate only when observed addresses are configured. The comparison candidates are therefore not necessarily non-blob transactions.

To build the address-specific pool candidates, the detector considers each sender's best pool transaction, requires a non-null `To` and `GasBottleneck` greater than the block base fee, and keeps the best transaction per tracked destination.

| Count        | Meaning                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `included`   | Number of distinct tracked destination addresses receiving non-blob transactions in the block.                                                                |
| `candidates` | Number of tracked addresses whose pool candidate outranks the detector's worst block comparison candidate, **plus tracked addresses with no pool candidate**. |

The second condition does not count only addresses with includable transactions: an address with no pool candidate also contributes to `candidates`.

When the latest block is potentially censored, the detector checks its parent-hash ancestry. It reports censorship only if the block number is at least `BlockCensorshipThreshold` and all preceding `BlockCensorshipThreshold - 1` ancestors also have potential-censorship flags in the cache. A missing cache entry breaks the sequence. With the default threshold, the latest block and its parent must both be flagged.

## Metrics and RPC

| Prometheus metric                                   | Meaning                                                            |
| --------------------------------------------------- | ------------------------------------------------------------------ |
| `nethermind_number_of_potentially_censored_blocks`  | Total number of blocks flagged for potential censorship.           |
| `nethermind_last_potentially_censored_block_number` | Number of the last potentially censored block.                     |
| `nethermind_number_of_censored_blocks`              | Total number of blocks reported after the consecutive-block check. |
| `nethermind_last_censored_block_number`             | Number of the last block reported after that check.                |

The plugin does not register a JSON-RPC module. Use the metrics to monitor its results.

## Limits and interpretation

Empty blocks count as **not potentially censored**, so they do not trigger detection and break a consecutive flagged sequence. Comparisons use this node's transaction pool; treat a flag as a reason to investigate, not proof of a block producer's intent.

_Last verified: Nethermind 2.3.0_
<!-- facts: NEW-W2Overview-0016, CFG-0053, CFG-0054, CFG-0055, MISC-0001, MISC-0002, MISC-0003, NEW-W5Features-0001, NEW-W5Features-0002, MISC-0066, MISC-0067, MISC-0068, CLI-0079, CLI-0532, CLI-0534, MET-0017, MET-0153, MET-0154, MET-0155, MET-0156, OPS-0071, exec:s1-help.txt -->
