---
title: Database
description: Find Nethermind's database files, understand the flat-state default, and choose how much state and block history to retain.
sidebar_position: 5
---

Nethermind uses the flat state database by default for fresh nodes, starting with release 2.0.0. An existing Patricia-trie database does not switch backends automatically. See [Flat state](./flat-state.md) for layouts and migration.

## Database location

Use `--data-dir` to choose the data directory:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind
```

The `mainnet` preset sets `Init.BaseDbPath` to `nethermind_db/mainnet`, so this example puts the database under `/var/lib/nethermind/nethermind_db/mainnet`. The configuration-level default without a preset is `db`.

`--db-dir` remains a supported override for the database parent directory and normally takes precedence over `--data-dir` for database placement. If the previous data-dir-based location contains entries and the new target does not, Nethermind keeps the previous location and logs a warning. To use the new location, stop the node and move the database there. Prefer `--data-dir` when you want to set the node's data directory rather than only its database location.

## Database directory structure

The release defines the following 19 database names in [`DbNames`](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Db/DbNames.cs):

| Database name              | Related area               |
| -------------------------- | -------------------------- |
| `storage`                  | State storage              |
| `state`                    | Patricia-trie state        |
| `flat`                     | Flat state                 |
| `flatHistory`              | Flat historical state      |
| `code`                     | Contract code              |
| `blocks`                   | Block bodies               |
| `headers`                  | Block headers              |
| `blockNumbers`             | Block-number lookup        |
| `blockAccessLists`         | Block access lists         |
| `receipts`                 | Transaction receipts       |
| `blockInfos`               | Block-tree information     |
| `badBlocks`                | Invalid blocks             |
| `metadata`                 | Database metadata          |
| `blobTransactions`         | Blob transactions          |
| `discoveryNodes`           | Discovery peers            |
| `discoveryV5Nodes`         | Discovery v5 peers         |
| `peers`                    | Peer information           |
| `logIndex`                 | Log index                  |
| `persistedSnapshotCatalog` | Persisted-snapshot catalog |

The flat backend also uses a `persistedSnapshot` directory for long-finality snapshots. Do not treat this name list as a list of directories you can delete independently; use the [resync procedure](./sync.md#resync) when starting over.

## Database size

Choose a retention policy before estimating storage. Flat state history, block bodies, receipts, and block access lists have separate retention controls.

| Data you want to retain                            | Configuration or guide                                                                         |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Historical account and contract state              | `FlatDb.HistoryEnabled` and `FlatDb.HistoryRetention`; see [Archive nodes](./archive-nodes.md) |
| Existing block bodies and receipts                 | `History.Pruning`; see [History pruning](./history-pruning.md)                                 |
| Bodies and receipts downloaded during initial sync | `Sync.AncientBodiesBarrier` and `Sync.AncientReceiptsBarrier`                                  |
| Block access lists                                 | `History.BalRetentionEpochs`, including on archive nodes once BALs are enabled                 |

The standard presets use these ancient barriers for both bodies and receipts:

| Preset    | Ancient barrier |
| --------- | --------------: |
| `mainnet` |        24600000 |
| `sepolia` |         1450409 |
| `gnosis`  |        25349537 |

Download barriers alone do not remove history already on disk. With `History.Pruning=UseAncientBarriers`, the bodies barrier also determines the cutoff for deleting stored bodies and receipts. See [History pruning](./history-pruning.md).

## Reducing database size

For flat state, choose the history you need rather than scheduling copy-style full pruning. `admin_prune` returns `"disabled"` on the flat backend. See [State pruning](./state-pruning.md) for the distinction.

If you enable `History.CompactBlocksOnPrune`, plan for its disk and I/O requirements. It applies only to `UseAncientBarriers`, not `Rolling`, and may temporarily need free space close to the retained block-body size.

To discard the database and sync again, follow [Resync from scratch](./sync.md#resync). For an archive restored from a published database, use [Archive snapshots](./archive-snapshots.md).

_Last verified: Nethermind 2.3.0_
<!-- facts: FLAT-0097, FLAT-0102, FLAT-0071, FLAT-0072, FLAT-0073, FLAT-0074, FLAT-0075, FLAT-0076, FLAT-0077, FLAT-0078, FLAT-0079, FLAT-0080, FLAT-0081, FLAT-0082, FLAT-0083, FLAT-0084, FLAT-0085, FLAT-0086, FLAT-0087, FLAT-0088, FLAT-0089, FLAT-0118, FLAT-0116, OPS-0113, OPS-0126, OPS-0100, OPS-0101, OPS-0102, CLI-0001, CLI-0003, CLI-0004, NEW-W1Fundamentals-0006, NEW-W1Fundamentals-0007, NEW-W1Fundamentals-0008, NEW-W1Fundamentals-0027, NEW-W1Fundamentals-0033, exec:s1-help.txt -->
