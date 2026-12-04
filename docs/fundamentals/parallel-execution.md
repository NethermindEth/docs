---
title: Parallel execution with block access lists
description: How Nethermind runs transactions in parallel with EIP-7928 block-level access lists, when it falls back to sequential execution, and failure handling.
sidebar_position: 15
---

From the Amsterdam fork, a block carries a block-level access list (BAL, EIP-7928).
Nethermind 2.3.0 uses that list to execute a block's transactions in parallel instead of one after another.
This page explains when parallel execution applies, how it works, when Nethermind falls back to sequential execution, and what happens when the list and the execution disagree.

:::note
`Blocks.ParallelExecution` and `Blocks.ParallelExecutionBatchRead` are described in the 2.3.0 release as the experimental Amsterdam/BAL path.
:::

## Where it applies

Parallel execution needs blocks with a BAL, and Amsterdam is the fork that enables EIP-7928.
In the chain specs bundled with 2.3.0:

| Network          | Amsterdam                                                       |
| ---------------- | --------------------------------------------------------------- |
| Sepolia          | Active since 2026-10-06 13:53:36 UTC (timestamp `1791294816`).  |
| Hoodi            | Scheduled for 2026-12-15 19:12:24 UTC (timestamp `1797361944`). |
| Ethereum mainnet | Not scheduled.                                                  |

On a network without Amsterdam, every block runs sequentially and the settings on this page have no effect.
Amsterdam blocks arrive through `engine_newPayloadV5`.

## How it works

```mermaid
flowchart TD
  block["Amsterdam block<br/>with BAL body"] --> cond{"All conditions<br/>hold?"}
  cond -->|"no"| seq["Sequential execution"]
  cond -->|"yes"| warm["Warm the BAL read set<br/>(ParallelExecutionBatchRead)"]
  warm --> prefix["First transactions<br/>in canonical order"]
  prefix --> heavy["Remaining transactions,<br/>heaviest gas first"]
  heavy --> val["Validate each transaction<br/>against the BAL"]
  val --> ok{"BAL error?"}
  ok -->|"no"| apply["Apply state,<br/>compute state root"]
  ok -->|"yes"| fail["Count and log rejection"]
  fail --> frame{"Block has frame<br/>transactions?"}
  frame -->|"yes"| retry["Retry sequentially<br/>in a fresh scope"]
  frame -->|"no"| invalid["Block is invalid"]
```

With the BAL in hand, Nethermind runs the block's transactions on a pool of parallel workers.
Each worker reads from a snapshot of the parent block's state for any slot the BAL does not cover.
Each transaction's result is validated against the BAL as it completes, and then applied to state.

Scheduling starts with a prefix of transactions in canonical order.
Its size is the smaller of the transaction count and `max(8, 2 × logical processors)`.
The remaining transactions are scheduled heaviest gas first.

With `Blocks.ParallelExecutionBatchRead=true` (default), dedicated reader threads first resolve the state the BAL names into the pre-block cache.
`FlatDb.WarmReadConcurrency` sets how many reader threads do this; the default `-1` means 4 per logical processor, capped at 64.
This read warming runs only for blocks that use the parallel executor.

## When Nethermind runs a block sequentially

A block runs in parallel only when every one of these holds:

- The build is not a zkEVM build.
- The fork enables BALs, and the block is not the genesis block.
- `Blocks.ParallelExecution` is `true`.
- The processing options do not force sequential BAL execution. Tracing sets that option.
- The node is not producing the block itself.
- The block carries a BAL body.
- A state scope is open, and a pool of parent-state readers is available.

If any condition fails, the block runs sequentially.

The prewarm handoff described in [How Nethermind processes a block](block-processing.md#prewarming) is not applied to blocks with a BAL.

## When the BAL and execution disagree

If parallel execution fails with a BAL error, Nethermind does this:

1. It counts the rejection in `nethermind_parallel_block_access_list_rejections` and logs it.
2. If the block contains frame transactions, it retries the block sequentially in a fresh state scope.
3. Any other block keeps the access list generated during execution and fails as invalid.

Watch the rejection counter when you run on an Amsterdam network.

## Configuration

| Key                                  | Default | What it does                                                                                                                               |
| ------------------------------------ | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `Blocks.ParallelExecution`           | `true`  | Run transactions in parallel when a block carries a BAL. `false` runs every block sequentially. Ignored for blocks without a BAL.          |
| `Blocks.ParallelExecutionBatchRead`  | `true`  | Read BAL state in parallel ahead of execution. `false` turns off BAL read warming. Ignored for blocks without a BAL.                       |
| `FlatDb.WarmReadConcurrency`         | `-1`    | Reader threads for BAL read warming. `-1` means 4 per logical processor, capped at 64. Values below 1 are clamped to 1.                    |
| `Blocks.PrefetchBlockAccessListCode` | `false` | Read the code of the contracts a BAL names on background threads ahead of execution. Needs prewarming. Not in the configuration reference. |

For example, to run every block sequentially:

```bash
nethermind -c sepolia --data-dir /data/nethermind --Blocks.ParallelExecution false
```

The same setting as an environment variable is `NETHERMIND_BLOCKSCONFIG_PARALLELEXECUTION=false`.

Block access lists are stored in the `blockAccessLists` database.

## Related pages

- [How Nethermind processes a block](block-processing.md)
- [EVM](evm.md)
- [Flat state](flat-state.md)
- [Metrics](../monitoring/metrics/metrics.md)

_Last verified: Nethermind 2.3.0_
<!-- facts: BLK-0013, BLK-0014, BLK-0021, BLK-0022, BLK-0023, BLK-0024, BLK-0038, BLK-0058, BLK-0059, BLK-0060, BLK-0061, BLK-0062, BLK-0063, BLK-0064, EVM-0042, FLAT-0060, FLAT-0079, MET-0145, CLI-0001, CLI-0003, CLI-0060, CLI-0061, NEW-W2Engine-0019, NEW-W2Engine-0020, NEW-W2Engine-0021, exec:s1-help.txt -->
