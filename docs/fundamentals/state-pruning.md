---
title: State pruning
description: Distinguish flat-state history retention from legacy Patricia-trie full pruning, including the disabled admin_prune behavior.
sidebar_position: 6
---

Fresh Nethermind nodes use flat state by default since 2.0.0. Copy-style full pruning belongs to the legacy Patricia backend; it is not the maintenance procedure for a flat node.

## Flat backend

On flat state, `admin_prune` returns `"disabled"`. If you set a non-manual `Pruning.FullPruningTrigger`, startup logs this exact warning:

```text
Copy-style full pruning is patricia-only and is ignored on the Flat backend. admin_prune returns disabled. Use FlatDb.HistoryRetention / history pruning instead of Pruning.FullPruningTrigger.
```

Choose the retention control for the data you want to remove:

| Data                                        | Control                                | Guide                                              |
| ------------------------------------------- | -------------------------------------- | -------------------------------------------------- |
| Flat historical account and storage changes | `FlatDb.HistoryRetention`              | [Archive nodes](./archive-nodes.md#archive-shapes) |
| Historical block bodies and receipts        | `History.Pruning`                      | [History pruning](./history-pruning.md)            |
| State backend and migration                 | `FlatDb.Enabled` and migration options | [Flat state](./flat-state.md)                      |

`FlatDb.HistoryEnabled` defaults to `false`. When you enable it, `HistoryRetention=None` keeps captured history without pruning; `Rolling` keeps a block window and `SinceBlock` keeps history from a fixed starting block.

## Legacy Patricia backend

An existing Patricia-trie database keeps using that backend unless you migrate it. The rest of this page applies only to such a node.

### Pruning modes

| `Pruning.Mode` | Purpose                             |
| -------------- | ----------------------------------- |
| `None`         | No trie pruning                     |
| `Memory`       | In-memory trie pruning              |
| `Full`         | Copy-style full pruning             |
| `Hybrid`       | In-memory and full pruning; default |

Do not enable full pruning when you intend to retain a trie archive's historical state. Use the network's [archive preset](./archive-nodes.md#archive-presets) instead.

## Configuring full pruning

For a trie-backed node, select `Pruning.Mode=Hybrid` or `Full`, then choose a trigger. The default trigger is `Manual`.

### Manual

Use [`admin_prune`](../interacting/json-rpc-ns/admin.md#admin_prune) only on the Patricia backend with full pruning enabled. Keep the `admin` namespace on a restricted endpoint; see [Security](./security.md). Exposing the namespace does not enable pruning on flat state.

### State database size threshold {#state-db-threshold}

Set `Pruning.FullPruningTrigger` to `StateDbSize`. `Pruning.FullPruningThresholdMb` controls the database-size threshold and defaults to `256000` MB.

### Remaining storage space threshold {#storage-left-threshold}

Set `Pruning.FullPruningTrigger` to `VolumeFreeSpace` to trigger on remaining free space instead. The same `Pruning.FullPruningThresholdMb` value controls the threshold.

Do not interpret that threshold as a guarantee that pruning will fit. Plan disk headroom for the operation and avoid scheduling it during a validator's critical maintenance window.

## Additional settings

### In-memory cache size

These caches belong to trie pruning:

| Setting                                                           | Default |
| ----------------------------------------------------------------- | ------: |
| [`Pruning.CacheMb`](./configuration.md#pruning-cachemb)           | 1792 MB |
| [`Pruning.DirtyCacheMb`](./configuration.md#pruning-dirtycachemb) | 1536 MB |

### Memory budget

`Pruning.FullPruningMemoryBudgetMb` controls the trie-visit memory budget during full pruning. Its default is `4000` MB. Leave room for the rest of Nethermind and any other processes before increasing it.

For all trigger, concurrency, and completion options, use the [pruning configuration reference](./configuration.md#pruning-mode).

_Last verified: Nethermind 2.3.0_
<!-- facts: FLAT-0097, FLAT-0102, FLAT-0006, FLAT-0115, FLAT-0116, OPS-0081, OPS-0082, OPS-0083, OPS-0084, OPS-0085, OPS-0087, OPS-0089, CLI-0607, NEW-W1Fundamentals-0008, NEW-W1Fundamentals-0026 -->
