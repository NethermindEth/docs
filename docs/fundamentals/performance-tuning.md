---
title: Performance tuning
description: Tune Nethermind's flat-state caches and execution settings without applying legacy trie-only advice to a flat node.
sidebar_position: 10
---

Start with the network preset, then change one setting at a time. Record block-processing latency, memory use, disk activity, and the RPC workload before comparing results. See [Performance](../performance/index.mdx) for published measurements rather than treating a tuning example as a speed guarantee.

## Check the state backend first

Fresh nodes use flat state by default since 2.0.0. Existing Patricia-trie databases keep their backend unless you migrate them. The [flat-state guide](./flat-state.md) explains how to identify the layout and migrate.

Do not apply `Db.StateDb*` or trie-pruning cache recipes to the default flat backend. Keep backend-specific changes separate.

## Flat-state settings

| Setting                                                                               | Default            | What to consider                                                                                                                                                                           |
| ------------------------------------------------------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`FlatDb.Layout`](./configuration.md#flatdb-layout)                                   | `Auto`             | Keeps an existing flat database's layout. For a new database with history enabled, selects `Flat`; without history, selects `FlatInTrie` below 16 GiB available to .NET, otherwise `Flat`. |
| [`FlatDb.BlockCacheSizeBudget`](./configuration.md#flatdb-blockcachesizebudget)       | `1073741824` bytes | Budget for the flat database block cache. Account for it alongside the rest of the process, not as a total memory limit.                                                                   |
| [`FlatDb.TrieWarmerWorkerCount`](./configuration.md#flatdb-triewarmerworkercount)     | `-1`               | Automatic worker selection; `0` disables the trie warmer. Any nonzero worker count is raised to at least `2`.                                                                              |
| [`FlatDb.EnableCarryForwardCache`](./configuration.md#flatdb-enablecarryforwardcache) | `true`             | Keeps account and storage-slot reads cached across heads.                                                                                                                                  |
| [`FlatDb.EnableLongFinality`](./configuration.md#flatdb-enablelongfinality)           | `true`             | Enables long-finality support with persisted snapshots. Do not disable it as a generic memory-saving recipe.                                                                               |

Changing RAM does not convert an existing layout. Follow [Flat state](./flat-state.md) before changing layout or migration settings.

## Block processing

[`Blocks.ParallelExecution`](./configuration.md#blocks-parallelexecution) and [`Blocks.ParallelExecutionBatchRead`](./configuration.md#blocks-parallelexecutionbatchread) default to `true`. These are experimental Amsterdam/BAL paths; they apply only when a block has a block access list. Turning them on does not make blocks without BAL bodies execute in parallel.

Use [slow-block diagnostics](./logs.md#slow-block-diagnostics) when investigating individual blocks. For execution and validation boundaries, see [Block processing](./block-processing.md).

## Peers and history downloads

[`Network.MaxActivePeers`](./configuration.md#network-maxactivepeers) has a configuration-level default of `50`; check your chosen preset before overriding it. Keep [P2P ports](./security.md#ports-and-bind-addresses) reachable according to your network policy.

If your application does not need old bodies or receipts, review `Sync.DownloadBodiesInFastSync`, `Sync.DownloadReceiptsInFastSync`, and the ancient barriers in [Sync](./sync.md). Choose the retained history for the RPC requests you must serve, rather than disabling downloads solely to shorten a sync measurement.

## Legacy Patricia backend

Only use the following cache values when tuning a trie-backed node:

| Setting                | Default |
| ---------------------- | ------: |
| `Pruning.CacheMb`      | 1792 MB |
| `Pruning.DirtyCacheMb` | 1536 MB |

These are not flat-state cache settings. See [State pruning](./state-pruning.md#legacy-patricia-backend) for the legacy pruning modes, or migrate using [Flat state](./flat-state.md).

_Last verified: Nethermind 2.3.0_
<!-- facts: FLAT-0097, FLAT-0102, FLAT-0001, FLAT-0036, FLAT-0044, FLAT-0045, FLAT-0049, FLAT-0114, OPS-0046, OPS-0082, OPS-0083, CFG-0452, CFG-0454, NEW-W1Fundamentals-0022, NEW-W1Fundamentals-0023 -->
