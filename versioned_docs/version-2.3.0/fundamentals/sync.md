---
title: Sync
description: Choose snap sync, archive sync, or a snapshot restore, understand retained history, and safely start a resync.
sidebar_position: 2
---

Choose how to obtain state separately from how much history to keep. A node using snap sync does not acquire historical state below its sync pivot; downloading old block bodies and receipts is a separate choice.

| Starting point             | State and history                                                       | Next step                                                                          |
| -------------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Snap sync                  | Obtain state at a pivot; flat history, if enabled, starts at that pivot | [Snap sync](#snap-sync)                                                            |
| Archive sync from genesis  | Execute the chain and capture historical state                          | [Archive nodes](./archive-nodes.md)                                                |
| Published archive database | Restore the database, then continue syncing                             | [Archive snapshots](./archive-snapshots.md)                                        |
| Local history files        | Import blocks and receipts using Era/EraE options                       | [History import](./history-pruning.md#import-and-export-history-with-era-and-erae) |

## Snap sync

For a fresh flat node using fast sync, enable both `Sync.FastSync` and `Sync.SnapSync`. A fresh flat configuration with fast sync enabled but snap sync disabled is refused at startup.

For example:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind \
  --Sync.FastSync true \
  --Sync.SnapSync true
```

Connect an [external consensus client](../get-started/running-node/consensus-clients.md), or opt into the [built-in beacon node](../get-started/running-node/built-in-beacon-node.md) on a supported network. Do not run a validator against the built-in beacon node; it is non-attesting.

The flat database is the default for fresh nodes since 2.0.0. Existing trie-backed nodes retain their backend; see [Flat state](./flat-state.md).

## Fast sync

The fast-sync configuration controls old-data downloads as well as state synchronization:

| Setting                                   | Configuration-level default |
| ----------------------------------------- | --------------------------- |
| `Sync.FastSync`                           | `false`                     |
| `Sync.SnapSync`                           | `false`                     |
| `Sync.DownloadHeadersInFastSync`          | `true`                      |
| `Sync.DownloadBodiesInFastSync`           | `true`                      |
| `Sync.DownloadReceiptsInFastSync`         | `true`                      |
| `Sync.DownloadBlockAccessListsInFastSync` | `true`                      |

The `mainnet`, `sepolia`, `hoodi`, `gnosis`, and `chiado` presets already set both `Sync.FastSync` and `Sync.SnapSync` to `true`. You do not need the explicit flags above to enable snap sync with these presets. Check custom configurations rather than assuming they enable either option.

### Ancient barriers

The standard network presets configure the following download boundaries:

| Preset    | `Sync.AncientBodiesBarrier` | `Sync.AncientReceiptsBarrier` |
| --------- | --------------------------: | ----------------------------: |
| `mainnet` |                    24600000 |                      24600000 |
| `sepolia` |                     1450409 |                       1450409 |
| `gnosis`  |                    25349537 |                      25349537 |

Set both barriers to `0` if you need to download bodies and receipts from genesis. Keep their download options enabled. Changing a download barrier alone does not remove existing history. With `History.Pruning=UseAncientBarriers`, the bodies barrier also determines the cutoff for deleting stored bodies and receipts; see [History pruning](./history-pruning.md).

For pivot configuration, see `Sync.PivotNumber` and `Sync.PivotHash` in the [configuration reference](./configuration.md#sync-pivotnumber). Do not copy a pivot from an unrelated network.

## Archive sync

Select the network's `_archive` preset, such as `mainnet_archive`, to capture historical state. The Mainnet archive preset enables flat history, sets `Pruning.Mode=None`, and keeps transaction-hash lookups with `Receipt.TxLookupLimit=0`.

See [Archive nodes](./archive-nodes.md#archive-presets) for the preset settings and the distinction between state history and block history. A snap-synced archive starts its captured history at the pivot, not at genesis.

## Sync time

Use the dated results in [Performance](../performance/index.mdx) as reference points for sync time on the listed hardware, not as hardware recommendations. They do not guarantee sync time for a different release, history boundary, or storage device.

## Resync from scratch {#resync}

:::danger
Resync deletes database contents. Confirm the network and data directory, stop the existing process, and preserve anything you need before proceeding.
:::

To retain peer and discovery data while removing the rest of the database:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind --force-resync
```

`--force-resync` preserves `peers`, `discoveryNodes`, and `discoveryV5Nodes`. To delete the entire database directory, including those stores, use `--purge-db` instead:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind --purge-db
```

Do not combine these options. Remove the deletion option from the next startup command or service configuration after starting the resync.

_Last verified: Nethermind 2.3.0_
<!-- facts: FLAT-0097, FLAT-0102, FLAT-0113, OPS-0115, OPS-0116, OPS-0100, OPS-0101, OPS-0102, OPS-0130, OPS-0131, OPS-0132, OPS-0142, OPS-0143, OPS-0144, CFG-0451, CFG-0452, CFG-0453, CFG-0454, CLI-0001, CLI-0003, CLI-0005, CLI-0010, CLI-0704, CLI-0731, BCN-0086, BCN-0104, BCN-0105, NEW-W1Fundamentals-0008, NEW-W1Fundamentals-0027, NEW-W1Fundamentals-0028, NEW-W1Fundamentals-0036, exec:s1-help.txt -->
