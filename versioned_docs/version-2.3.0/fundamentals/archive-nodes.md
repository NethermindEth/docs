---
title: Archive nodes
description: Run a flat archive with a bundled preset, choose state-history retention, and enable historical proofs when needed.
sidebar_position: 8
---

Nethermind captures finalized per-block account and storage changes for historical queries through `FlatDb.HistoryEnabled`. Flat state is the default for fresh nodes since 2.0.0; ordinary nodes leave historical capture disabled unless configured otherwise.

Keep two retention policies separate: `FlatDb.History*` controls historical state, while `History.*` controls block bodies and receipts. See [Flat state](./flat-state.md) for the storage design and [History pruning](./history-pruning.md) for block-history retention.

## Archive presets

Start with the archive preset for your network:

```bash
nethermind --config mainnet_archive --data-dir /var/lib/nethermind
```

Connect your [consensus client](../get-started/running-node/consensus-clients.md), or use the [built-in beacon node](../get-started/running-node/built-in-beacon-node.md) where supported if you do not need attestation.

| Setting                                | `mainnet_archive`               | `sepolia_archive`               | `gnosis_archive`               |
| -------------------------------------- | ------------------------------- | ------------------------------- | ------------------------------ |
| `FlatDb.Enabled`                       | `true`                          | `true`                          | `true`                         |
| `FlatDb.HistoryEnabled`                | `true`                          | `true`                          | `true`                         |
| `Pruning.Mode`                         | `None`                          | `None`                          | `None`                         |
| `Receipt.TxLookupLimit`                | `0`                             | `0`                             | `0`                            |
| `FlatDb.PersistenceWriteBufferFloor`   | `67108864` bytes                | `67108864` bytes                | `67108864` bytes               |
| Database path under the data directory | `nethermind_db/mainnet_archive` | `nethermind_db/sepolia_archive` | `nethermind_db/gnosis_archive` |

The Mainnet archive preset also sets `Sync.DownloadBodiesInFastSync` and `Sync.DownloadReceiptsInFastSync` to `false`. These fast-sync download switches do not mean an archive synced by executing from genesis discards its processed blocks.

More networks ship archive presets; see [Supported networks](../get-started/running-node/supported-networks.md). Do not assume every network has an `_archive` variant.

## Archive shapes

With `FlatDb.HistoryEnabled=true`, choose the state-history boundary:

| Shape               | `FlatDb.HistoryRetention` | Additional setting                                    | Retained state history                                                        |
| ------------------- | ------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------- |
| Unbounded archive   | `None`                    | None                                                  | Captured history from genesis or the sync pivot                               |
| Windowed archive    | `Rolling`                 | `FlatDb.HistoryRetentionBlocks` greater than zero     | The most recent configured block window                                       |
| Since-block archive | `SinceBlock`              | `FlatDb.HistoryRetentionSinceBlock` greater than zero | History from that first block onward, kept forever; nothing captured below it |

An address slice uses `FlatDb.HistorySliceAddresses` with `Rolling` or `SinceBlock`. Under `Rolling`, it retains selected contracts' flat history beyond the general window. Under either mode, it also retains receipts and whole block bodies for blocks containing those contracts, forever or for a per-entry retention period. Under `SinceBlock`, only this body-and-receipt retention applies. The allow-list is static: edit the configuration and restart to change it. Consult the [configuration reference](./configuration.md#flatdb-historysliceaddresses) before choosing a slice policy.

:::warning
`Rolling` and `SinceBlock` use a windowed row format. They require a database that has never captured unwindowed history; changing the setting does not convert an existing unbounded archive.
:::

## How the sync shapes history

`HistoryRetention=None` retains captured history from genesis or the pivot. Snap sync does not backfill historical state below that pivot merely because historical block bodies are available.

For a database that starts with history from genesis, use archive sync from genesis or restore an [archive snapshot](./archive-snapshots.md). For the backend, layout, and migration details, see [Flat state](./flat-state.md).

### `Pruning.Mode=None` on the flat backend

Use the explicit archive presets above rather than treating `Pruning.Mode` alone as a complete retention policy. Copy-style full pruning is ignored on flat state and `admin_prune` returns `"disabled"`.

Review `History.Pruning` independently. Its default is `Disabled`; enabling it changes block-and-receipt retention, not the flat historical state policy.

## Historical proofs

Historical state access and historical `eth_getProof` have separate requirements:

| Setting                           | Role                                                                                             | Default |
| --------------------------------- | ------------------------------------------------------------------------------------------------ | ------- |
| `FlatDb.ArchiveProofBuildEnabled` | Write archive commitments as history is captured                                                 | `false` |
| `FlatDb.ArchiveProofServeEnabled` | Serve historical proofs where commitments cover the requested height                             | `false` |
| `FlatDb.HistoryVerifyEveryBlock`  | Run the history walk; with proof building enabled, retrofit commitments into an existing archive | `false` |
| `FlatDb.ArchiveProofRecentEpochs` | Limit retained commitment epochs; `0` keeps every epoch                                          | `0`     |

Historical proof serving requires unwindowed history. Enabling serving alone does not create commitments for old heights. Use an [archive snapshot with proofs](./archive-snapshots.md#choosing-a-snapshot) if you need a prebuilt commitment layer.

## Per-transaction changeset index

`FlatDb.HistoryTransactionIndexEnabled` defaults to `false`. It records each transaction's writes so a historical trace can resolve the state before a transaction without replaying its predecessors. This index applies before Amsterdam; BAL-enabled blocks are not indexed or seeded through this path.

For an existing archive, `FlatDb.HistoryTransactionIndexRetrofitFromBlock` selects how far back to index; `0` follows new history only and `1` starts with the first transaction-bearing block range. Review the [configuration reference](./configuration.md#flatdb-historytransactionindexenabled) before allocating retrofit workers.

## Receiptless archive

`Receipt.DeriveFromState` is an optional, default-off receipt policy. Read its [configuration reference](./configuration.md#receipt-derivefromstate) before changing receipt storage on a node that serves historical queries.

_Last verified: Nethermind 2.3.0_
<!-- facts: FLAT-0097, FLAT-0006, FLAT-0007, FLAT-0008, FLAT-0009, FLAT-0012, FLAT-0013, FLAT-0016, FLAT-0018, FLAT-0022, FLAT-0023, FLAT-0029, FLAT-0119, FLAT-0120, FLAT-0122, FLAT-0123, FLAT-0116, OPS-0091, OPS-0131, OPS-0133, OPS-0134, OPS-0135, CFG-0395, CLI-0001, CLI-0003, BCN-0086, BCN-0104, BCN-0105, NEW-W1Fundamentals-0008, NEW-W1Fundamentals-0009, NEW-W1Fundamentals-0010, NEW-W1Fundamentals-0029, exec:s1-help.txt -->
