---
title: Flat state
description: How the flat state database stores accounts and storage, how its layouts, long finality and history work, and how to move a trie node to it.
sidebar_position: 12
---

Flat state is the database backend Nethermind uses for the world state on fresh nodes.
It stores every account and storage slot as its own key-value entry, next to the trie nodes that the state root needs.
This page explains how it is laid out, how it handles reorgs and history, and how a node that still runs the older patricia-trie backend can move to it.

## What flat state is

The flat database is a set of columns: `Metadata`, `Account`, `Storage`, `StateNodes`, `StateTopNodes`, `StorageNodes` and `FallbackNodes`.
In the default layout, an account lives under a 20-byte key cut from its address hash.
A storage slot lives under a 52-byte key: a 4-byte prefix of the address hash, the slot hash, and the remaining 16 bytes of the address hash.
Reading an account or a slot is therefore a direct key lookup, not a walk down the state trie.
The trie node columns stay, because Nethermind still computes and checks the state root of every block.

Flat state arrived in 1.37.0 (PR #9854).
In 1.39.0 `FlatDb.Enabled` still defaulted to `false`.
Since 2.0.0 it defaults to `true`, so fresh nodes use the flat backend unless you turn it off.

`FlatDb.Enabled` decides which backend a fresh state sync uses.
A node that already has a patricia-trie state database keeps using it, whatever the setting says, until you migrate it as shown in [Moving a trie node to flat state](#moving-a-trie-node-to-flat-state).

## How state moves through the backend

```mermaid
flowchart LR
  exec["Block execution"] --> mem["In-memory snapshots<br/>(recent blocks)"]
  mem -->|"persist"| db[("flat DB<br/>Account, Storage,<br/>trie node columns")]
  mem -->|"long finality"| ps[("persistedSnapshot<br/>directory")]
  db -->|"FlatDb.HistoryEnabled"| hist[("flatHistory DB<br/>per-block changesets")]
```

Each block's writes first become an in-memory snapshot.
Snapshots are persisted to the flat database in batches.
With long finality on, older snapshots convert to a persisted-snapshot tier on disk, which serves deep reorgs.
With history on, finalized per-block changes are also written to the history columns for archive queries.

## Layouts

`FlatDb.Layout` picks how the flat database arranges its keys.

| Layout                           | How state is stored                                                                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Flat`                           | Accounts and slots in their own `Account` and `Storage` columns, keyed by hashes as described above.                                                                  |
| `FlatInTrie`                     | Account and slot values in the trie node columns (`StateNodes`, `StorageNodes`) instead of separate columns.                                                          |
| `PreimageFlat`, `PreimageFlatV1` | Keyed by the raw address and slot instead of their hashes. These layouts cannot snap sync, and neither the import nor the migration from patricia state accepts them. |
| `Auto` (default)                 | Picks `Flat` or `FlatInTrie` as described below.                                                                                                                      |

`Auto` resolves the layout once, in this order:

1. If the flat database records its layout in its `layout.marker` file, that layout is kept.
2. An existing flat database with data but no marker gets `Flat`.
3. A new database with `FlatDb.HistoryEnabled=true` gets `Flat`, because flat history needs it.
4. A new database with less than 16 GiB of memory available to .NET gets `FlatInTrie`. Inside a container, the available memory is 75% of the container's memory limit.
5. Anything else gets `Flat`.

The resolved layout is then written to `layout.marker`, so later starts keep it.

## Reorgs and long finality

Recent blocks stay in memory as snapshots, above the last persisted base.
`FlatDb.MinReorgDepth` (default `128`) is the number of blocks always kept above the persisted base.

Long finality covers the case where the chain stops finalizing for a long time.
`FlatDb.EnableLongFinality` is `true` by default and was added in 2.0.0 (PR #12142).
When the number of in-memory base snapshots passes `FlatDb.MaxInMemoryBaseSnapshotCount` (default `160`), they convert to the persisted-snapshot tier, stored in the `persistedSnapshot` directory under the database path.
That tier serves deep reorgs.
With long finality on, the depth backstop is `FlatDb.LongFinalityMaxReorgDepth` (default `90000`).
With long finality off, that backstop is `FlatDb.MaxReorgDepth` (default `256`): once the in-memory depth passes it while finality is stalled, persistence is forced to bound memory.
Either backstop is raised to at least `FlatDb.MinReorgDepth` plus `FlatDb.CompactSize` (default `32`).
`FlatDb.MaxInMemorySnapshotBytes` (default `0`, off) adds a memory budget: when it is positive, the in-memory snapshots exceed it, and no snapshot can be converted to the persisted-snapshot tier instead, the next in-memory snapshot is persisted if that leaves at least `FlatDb.MinReorgDepth` blocks above the new base.
Both are skipped while a flat history pivot capture holds persistence.

## History and archive nodes

By default the flat backend keeps only the state at the head.
`FlatDb.HistoryEnabled=true` captures the finalized per-block account and storage changes into the `flatHistory` database for archive queries.
Flat archive history was added in 2.0.0 (PR #12125).

`FlatDb.HistoryRetention` controls how much history stays:

- `None` (default) keeps history unbounded from genesis or the sync pivot and never prunes it.
- `Rolling` keeps the most recent `FlatDb.HistoryRetentionBlocks` blocks and reclaims older rows. A window of `0` is refused at startup.
- `SinceBlock` keeps everything from `FlatDb.HistoryRetentionSinceBlock` onward. A value of `0` is refused at startup, because it means the same as `None`.

Without `FlatDb.HistoryEnabled`, the node stops at startup with a configuration error if any of these is set: `HistoryRetention` other than `None`, a non-blank `HistorySliceAddresses`, `HistoryVerifyEveryBlock=true`, `ArchiveProofBuildEnabled=true`, `ArchiveProofServeEnabled=true`, `HistoryTransactionIndexEnabled=true`, or a nonzero `HistoryTransactionIndexRetrofitFromBlock`.

`Pruning.Mode=None` on the flat backend means "run an archive".
Nethermind then turns `FlatDb.HistoryEnabled` on unless you set it yourself.
If you set it to `false`, the node logs a warning that only the state at the head is kept.
On a snap-synced archive with `HistoryRetention=None`, it also turns on `FlatDb.ArchiveProofBuildEnabled` and `FlatDb.ArchiveProofServeEnabled` unless you set them, so `eth_getProof` works at historical heights.

The bundled `mainnet_archive` configuration sets `Pruning.Mode=None`, `FlatDb.Enabled=true`, `FlatDb.HistoryEnabled=true` and `FlatDb.PersistenceWriteBufferFloor=67108864`.
See [Archive nodes](archive-nodes.md) for running one.

## Pruning and sync on flat state

Copy-style full pruning only applies to the patricia-trie backend.
On the flat backend Nethermind logs this at startup when `Pruning.FullPruningTrigger` is not `Manual`:

```text
Copy-style full pruning is patricia-only and is ignored on the Flat backend. admin_prune returns disabled. Use FlatDb.HistoryRetention / history pruning instead of Pruning.FullPruningTrigger.
```

`admin_prune` returns `disabled` on the flat backend.
Flat history is bounded with `FlatDb.HistoryRetention`; block bodies and receipts are bounded with [history pruning](history-pruning.md).
[State pruning](state-pruning.md) describes the patricia-trie options.

A fresh flat node needs snap sync when fast sync is on.
`Sync.FastSync=true` with `Sync.SnapSync=false` is refused at startup, because legacy tree sync on flat state leaves permanent holes.
Set `Sync.SnapSync=true`, or, on a fresh data directory only, `FlatDb.Enabled=false`.
On the flat backend, `Sync.SnapServingEnabled` defaults to `true` when you leave it unset.
See [Sync](sync.md) for the sync modes.

When RocksDB repairs the flat database of a node that uses flat state, `FlatDb.OnRepair` decides what happens.
`Resync` (default) clears all flat columns, keeps headers, bodies and receipts, acknowledges the repair, and refills state through snap sync.
With `Sync.FastSync=true` and `Sync.SnapSync=false`, the node refuses to start before wiping.
A node that cannot state-sync, such as an archive synced from genesis, is left without state for its head: set `Ignore` there, or plan a resync from scratch.
The `flatHistory` database is not wiped. With `FlatDb.HistoryEnabled`, the node warns you to stop it and wipe that database too.
`Ignore` keeps the repaired data, which may diverge, and acknowledges the repair, so switching to `Resync` later has no effect.
On a node whose patricia state is in use, a repaired flat database is only acknowledged.

## Moving a trie node to flat state

A node with existing patricia-trie state stays on the patricia backend.
There are two ways to move it.

### Online migration

Online migration was added in 2.3.0 (PR #15638).
With `FlatDb.MigrateFromPruningTrieState=true`, the node switches to flat state at once.
It serves state that is not copied yet from the trie database, and keeps that database until the copy finishes.
The copy runs in chunks of `FlatDb.MigrationChunkNodes` trie nodes (default `1000`) per write, and block processing runs between chunks.
Once started, the migration continues after a restart.

The migration starts only when all of these hold:

- `FlatDb.Enabled=true` and `FlatDb.ImportFromPruningTrieState=false`.
- The patricia state database holds data.
- The flat database holds no state and has no pending wipe or resync.

It supports the `Flat` and `FlatInTrie` layouts.
Startup refuses it with `FlatDb.Layout=PreimageFlat` or `PreimageFlatV1`, or with `FlatDb.HistoryEnabled=true`.

```bash
nethermind -c mainnet --data-dir /data/nethermind --FlatDb.MigrateFromPruningTrieState true
```

### Offline import

`nethermind import-flat-db` copies the pruning-trie state database into the flat state database, then exits.
It runs instead of the node.
It checks that the block tree has a head, that the flat database has no state yet, and that the trie holds the head's state root.
It refuses the `PreimageFlat` and `PreimageFlatV1` layouts.
Each failed check exits with code `107`.

```bash
nethermind import-flat-db -c mainnet --data-dir /data/nethermind
```

`FlatDb.ImportFromPruningTrieState=true` does the same from configuration: the node runs the import and exits, and fails if there is nothing to import.
Remove the setting once the import has finished.

### Dropping the old trie database

`FlatDb.DropPruningTrieState=true` deletes the patricia-trie state database at startup once the flat database owns the state.
This cannot be undone: switching back to the patricia backend afterwards needs a resync.

### Going back to patricia

Setting `FlatDb.Enabled=false` on a data directory that already has flat state is refused at startup.
Keep `FlatDb.Enabled=true`, or delete the `flat`, `flatHistory` and `persistedSnapshot` directories to start over on patricia.

## Database directories

| Directory           | Holds                                                                                                                                                      |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flat`              | Flat state: account, storage and trie node columns.                                                                                                        |
| `flatHistory`       | Flat history: `AccountHistory`, `StorageHistory`, `AvailableBlocks`, `StorageClears`, `AccountCommitments`, `StorageCommitments`, `TransactionChangesets`. |
| `persistedSnapshot` | Persisted snapshots used by long finality.                                                                                                                 |

See [Database](database.md) for the other databases.

## Configuration

These are the main `FlatDb` keys.
The [configuration reference](configuration.md) lists all of them.

| Key                                   | Default  | What it does                                                                                                             |
| ------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------ |
| `FlatDb.Enabled`                      | `true`   | Use the flat backend for a fresh state sync.                                                                             |
| `FlatDb.Layout`                       | `Auto`   | Key layout: `Flat`, `FlatInTrie`, `PreimageFlatV1`, `PreimageFlat` or `Auto`.                                            |
| `FlatDb.EnableLongFinality`           | `true`   | Keep long non-finality in persisted snapshots.                                                                           |
| `FlatDb.LongFinalityMaxReorgDepth`    | `90000`  | Force-persist backstop with long finality on.                                                                            |
| `FlatDb.MaxReorgDepth`                | `256`    | Force-persist backstop with long finality off.                                                                           |
| `FlatDb.MaxInMemoryBaseSnapshotCount` | `160`    | In-memory base snapshots before conversion to persisted snapshots.                                                       |
| `FlatDb.EnableCarryForwardCache`      | `true`   | Cache account and slot reads across heads so a new head does not re-read them from the database.                         |
| `FlatDb.HistoryEnabled`               | `false`  | Capture per-block changes for archive queries.                                                                           |
| `FlatDb.HistoryRetention`             | `None`   | `None`, `Rolling` or `SinceBlock`.                                                                                       |
| `FlatDb.HistoryRetentionBlocks`       | `0`      | Window size for `Rolling`.                                                                                               |
| `FlatDb.HistoryRetentionSinceBlock`   | `0`      | First block kept for `SinceBlock`.                                                                                       |
| `FlatDb.MigrateFromPruningTrieState`  | `false`  | Migrate trie state to flat while the node runs.                                                                          |
| `FlatDb.MigrationChunkNodes`          | `1000`   | Trie nodes copied per write during migration.                                                                            |
| `FlatDb.ImportFromPruningTrieState`   | `false`  | Run the offline import and exit.                                                                                         |
| `FlatDb.DropPruningTrieState`         | `false`  | Delete the patricia state database once flat owns the state.                                                             |
| `FlatDb.OnRepair`                     | `Resync` | After a RocksDB repair: `Resync` wipes flat columns and refills them by snap sync, `Ignore` keeps the repaired database. |

Set them as `--FlatDb.<Key> <value>` on the command line or as `NETHERMIND_FLATDBCONFIG_<KEY>` environment variables.

## Related pages

- [How Nethermind processes a block](block-processing.md)
- [Parallel execution with block access lists](parallel-execution.md)
- [Performance tuning](performance-tuning.md)

_Last verified: Nethermind 2.3.0_
<!-- facts: FLAT-0003, FLAT-0004, FLAT-0005, FLAT-0006, FLAT-0007, FLAT-0008, FLAT-0009, FLAT-0022, FLAT-0023, FLAT-0031, FLAT-0032, FLAT-0033, FLAT-0034, FLAT-0036, FLAT-0038, FLAT-0039, FLAT-0040, FLAT-0045, FLAT-0049, FLAT-0050, FLAT-0051, FLAT-0073, FLAT-0074, FLAT-0090, FLAT-0091, FLAT-0092, FLAT-0093, FLAT-0094, FLAT-0095, FLAT-0096, FLAT-0097, FLAT-0098, FLAT-0099, FLAT-0100, FLAT-0101, FLAT-0102, FLAT-0103, FLAT-0104, FLAT-0105, FLAT-0106, FLAT-0107, FLAT-0108, FLAT-0109, FLAT-0110, FLAT-0111, FLAT-0112, FLAT-0113, FLAT-0114, FLAT-0115, FLAT-0116, FLAT-0117, FLAT-0118, FLAT-0119, FLAT-0120, FLAT-0121, FLAT-0122, FLAT-0123, CLI-0001, CLI-0003, CLI-0303, CLI-0795, CLI-0796, CLI-0824, CLI-0826, CLI-0827, BLK-0055, BLK-0056, NEW-W2Engine-0001, NEW-W2Engine-0002, NEW-W2Engine-0003, NEW-W2Engine-0004, NEW-W2Engine-0005, NEW-W2Engine-0022, NEW-W2Engine-0023, exec:s1-help.txt -->
