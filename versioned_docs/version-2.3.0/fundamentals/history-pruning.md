---
title: History pruning
description: Configure block, receipt, and BAL retention independently of flat-state history, and import or export Era history.
sidebar_position: 7
---

History pruning controls stored block bodies and receipts. It is separate from [historical state retention](./archive-nodes.md) and from [legacy trie pruning](./state-pruning.md). See [EIP-4444](https://eips.ethereum.org/EIPS/eip-4444) for the history-expiry proposal.

## Download boundaries versus deletion

`Sync.AncientBodiesBarrier` and `Sync.AncientReceiptsBarrier` limit the old bodies and receipts downloaded during initial sync. Setting a barrier alone does not delete history already on disk. With `History.Pruning=UseAncientBarriers`, the bodies barrier also determines the cutoff for deleting stored bodies and receipts.

| Standard preset | Bodies barrier | Receipts barrier |
| --------------- | -------------: | ---------------: |
| `mainnet`       |       24600000 |         24600000 |
| `sepolia`       |        1450409 |          1450409 |
| `gnosis`        |       25349537 |         25349537 |

To request history from genesis during fast sync, set both barriers to `0` and keep the corresponding downloads enabled. To remove stored history, choose `History.Pruning`.

## Pruning modes

| `History.Pruning`    | Behavior                                                                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `Disabled`           | Default; no block-and-receipt history pruning                                                                                                |
| `UseAncientBarriers` | With fast sync, prunes below `max(1, min(sync pivot, Sync.AncientBodiesBarrier))`; without fast sync the cutoff is `1`, so nothing is pruned |
| `Rolling`            | Prunes below `head - (RetentionEpochs + 1) × 32` blocks                                                                                      |

For `Rolling`, [`History.RetentionEpochs`](./configuration.md#history-retentionepochs) defaults to the chainspec's minimum: `33024` on Mainnet and `14299` on Sepolia. An explicit value must meet that network minimum.

| Scheduling option               | Default | Meaning                                        |
| ------------------------------- | ------: | ---------------------------------------------- |
| `History.PruningInterval`       |     `8` | Epochs between passes                          |
| `History.PruningTimeoutSeconds` |     `2` | Time budget per pass; `0` disables the timeout |

Review your applications' historical queries before enabling deletion. Retaining historical state does not by itself retain every block body or receipt.

### Block access lists

[`History.BalRetentionEpochs`](./configuration.md#history-balretentionepochs) defaults to the chainspec's BAL-retention minimum, or `14299` epochs when the chainspec omits it. It applies even on archive nodes with history pruning disabled once BALs are enabled. A value below the minimum fails at startup. Set it to `4294967295` to retain all BALs when `History.Pruning=Disabled`. With block-history pruning enabled, BALs for pruned block ranges are deleted regardless of this setting.

### Reclaiming block database space

[`History.CompactBlocksOnPrune`](./configuration.md#history-compactblocksonprune) defaults to `false`. With `UseAncientBarriers`, it requests a store-wide blocks compaction after pruning reclaims history up to a barrier. It runs once per barrier, then again only after a raised barrier reclaims more history.

The option is ignored under `Rolling`, with a warning. Compaction causes heavy I/O, can take hours, and can temporarily need free space close to the size of the retained bodies. Only history reclaimed by 2.3.0 or later arms this compaction.

## Import and export history with Era and EraE

Choose the archive format and provide local directories:

| Task                                      | Era1                         | EraE                          |
| ----------------------------------------- | ---------------------------- | ----------------------------- |
| Import                                    | `Era.ImportDirectory`        | `EraE.ImportDirectory`        |
| Export                                    | `Era.ExportDirectory`        | `EraE.ExportDirectory`        |
| Select a range                            | `Era.From`, `Era.To`         | `EraE.From`, `EraE.To`        |
| Supply trusted accumulators               | `Era.TrustedAccumulatorFile` | `EraE.TrustedAccumulatorFile` |
| Supply beacon roots for post-Merge export | Not applicable               | `EraE.BeaconNodeUrl`          |

### Import

For example, import locally available Era1 files using a configuration file:

```json
{
  "Era": {
    "ImportDirectory": "/srv/ethereum/era1",
    "TrustedAccumulatorFile": "/srv/ethereum/trusted-accumulators.txt"
  }
}
```

Use the directory containing your archives and an accumulator file from a source you trust. See [`Era.ImportDirectory`](./configuration.md#era-importdirectory).

### Export

For a post-Merge EraE export, configure an output directory, the block range you need, and a beacon API URL:

```json
{
  "EraE": {
    "ExportDirectory": "/srv/ethereum/erae-export",
    "From": 20000000,
    "To": 20001000,
    "BeaconNodeUrl": "http://127.0.0.1:5052"
  }
}
```

Use an endpoint that serves the beacon data your export needs. Nethermind's [built-in Beacon API](../get-started/running-node/built-in-beacon-node.md) requires explicit enablement.

### Remote archives

For EraE imports, `EraE.RemoteBaseUrl` downloads missing local archive files on demand. Still provide `EraE.ImportDirectory`. `EraE.RemoteDownloadDirectory` selects the cache directory; when unset, it uses the import directory.

For runtime operations, see the generated [`admin` reference](../interacting/json-rpc-ns/admin.md) for `admin_importHistory`, `admin_exportHistory`, `admin_importEraHistory`, and `admin_exportEraHistory`.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0091, OPS-0092, OPS-0093, OPS-0094, OPS-0095, OPS-0096, OPS-0097, OPS-0098, OPS-0099, OPS-0100, OPS-0101, OPS-0102, OPS-0118, OPS-0119, CFG-0452, CFG-0454, BCN-0088, RPC-0037, RPC-0039, RPC-0041, RPC-0043, NEW-W1Fundamentals-0006, NEW-W1Fundamentals-0007, NEW-W1Fundamentals-0021, NEW-W1Fundamentals-0027, NEW-W1Fundamentals-0030, NEW-W1Fundamentals-0032 -->
