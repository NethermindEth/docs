---
title: How Nethermind processes a block
description: What happens between an engine_newPayload request and its VALID answer, what the answer does not wait for, and the settings and metrics per stage.
sidebar_position: 13
---

After the Merge, the consensus client hands each new block to Nethermind with an `engine_newPayload` request.
Nethermind executes the block, checks it, and answers `VALID`, `INVALID` or `SYNCING`.
This page walks through that pipeline as it works in 2.3.0, and explains which parts run before the answer and which run after it.

## The pipeline

```mermaid
flowchart TD
  req["engine_newPayload"] --> rec["Start sender recovery<br/>(parallel with decoding)"]
  rec --> hash{"Block hash<br/>matches?"}
  hash -->|"no"| invalid["INVALID"]
  hash -->|"yes"| parent["Wait for parent commit<br/>if still in progress"]
  parent --> validate["Validate header and body"]
  validate --> suggest["Add to block tree<br/>and processing queue"]
  suggest --> prewarm["Start prewarming"]
  prewarm --> bal{"BAL body and<br/>ParallelExecution?"}
  bal -->|"yes"| par["Parallel execution"]
  bal -->|"no"| seq["Sequential execution"]
  par --> post["System calls, transactions,<br/>rewards, withdrawals, requests,<br/>state root"]
  seq --> post
  post --> check["Validate processed block"]
  check --> valid["Answer VALID"]
  valid --> commit["Not awaited by the answer:<br/>commit state, update chain"]
```

1. `EngineRpcModule.NewPayload` validates the request parameters and calls `NewPayloadHandler.HandleAsync`.
2. For payloads no more than eight blocks above the local head with at least one decodable transaction, sender recovery starts before the payload is decoded into a block. It overlaps the background transactions-root job when that job is scheduled: at least 32 transactions, no transactions root already set, and more than one processor. Otherwise, or if early recovery fails to start, the processing queue recovers the senders later.
3. The block hash is recomputed from the header. A mismatch answers `INVALID` with `latestValidHash=null` and the error `Invalid block hash <payload hash> does not match calculated hash <computed hash>.`
4. If the parent block was answered a moment ago and is still committing, the handler waits for it to leave the processing queue. The wait uses what is left of the request's `Merge.NewPayloadBlockProcessingTimeout` budget (default 7000 ms). If the parent does not leave in time, or is still not processed afterwards, the handler answers `SYNCING`.
5. `IBlockValidator.ValidateSuggestedBlock` checks the header and body against the parent.
6. `IBlockTree.SuggestBlockAsync` inserts the block without making it the head, and the block joins the processing queue.
7. Prewarming of the block's own transactions starts as soon as the branch processor opens the state scope, before the first block of the branch runs.
8. The processor picks parallel execution when the block carries a block access list and the other conditions in [Parallel execution](parallel-execution.md) hold. Otherwise it runs transactions sequentially.
9. System operations run before any transaction: the EIP-4788 beacon root store, then the EIP-2935 block hash update, then a state commit. On the fork block of EIP-8253, its zero-nonce storage transition runs first.
10. The block's transactions execute.
11. With at least 16 receipts or 64 logs, receipt blooms and the receipts root are computed in parallel background work, overlapping the state work that follows. With EIP-7668 active, no blooms are computed.
12. Miner rewards, withdrawals and execution requests are applied, the state and storage roots are committed, and the state root is computed.
13. `IBlockValidator.ValidateProcessedBlock` compares the result with the header: roots, gas used and bloom.
14. The `BlockExecuted` event delivers the `VALID` answer to the consensus client.
15. The answer does not wait for the rest: the prewarmer is drained, the world state is committed with `CommitTree`, and the chain is updated. This work can overlap sending the answer.

## Answering before the commit

Since 2.1.0 (PR #13647), on the normal new-block path, Nethermind answers `engine_newPayload` once the block is executed and validated.
The response does not wait for the block's own state commit and chain update, which can overlap sending it.
A repeated call for a block already executed can be answered from the cached verdict without executing it again.
In the same release, PR #13711 made `engine_forkchoiceUpdated` wait for the new head's own commit.

This changes what the response time of `engine_newPayload` measures.
It is the end-to-end time the consensus client sees, covering decoding, validation, execution and root checks up to the `VALID` verdict.
The response does not wait for the block's own commit, and the measurement does not isolate or subtract commit or disk work that overlaps it.

The `nethermind_new_payload_execution_time` gauge reports the most recent call in milliseconds, from after the Engine API lock is acquired until the handler returns its answer.
It does not cover waiting for the lock or the parameter validation before it. It does not wait for the block's own commit, and does not subtract commit work that overlaps the call.
A request can also wait before it is answered: for its parent to commit (step 4 above), or for an earlier copy of the same block to finish.

## Sender recovery

Every transaction's sender is recovered from its signature.
For a block with more than 3 transactions, recovery runs in parallel across one worker per logical processor.
Blocks with 3 or fewer transactions are recovered inline, and recovery is skipped when every sender is already known.

`nethermind_recovery_queue_size` reports the number of blocks waiting for sender recovery.
`nethermind_processing_queue_size` reports the number of blocks waiting for processing.

## Prewarming

Prewarming loads the state a block will read before execution needs it.
`Blocks.PreWarming` sets the level:

| Value                       | What is warmed                                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `None`                      | Nothing.                                                                                                        |
| `Block`                     | The block's own transactions.                                                                                   |
| `BlockAndMempool` (default) | The block's own transactions, and between blocks, the mempool transactions most likely to be in the next block. |

The mempool pass runs in the idle gap between blocks.
It speculatively executes the transactions the block producer's transaction source would pick, and resamples across the slot.
Its warmed caches are reused when the next block builds on the same head, and it is cancelled as soon as a real block is queued for processing.

With `Blocks.PreWarmHandoff` (default `true`), block processing can take over a transaction's prewarm run instead of executing it again.
The handoff is not applied when `Blocks.PreWarming=None`, to blocks with a block access list (EIP-7928), on forks with EIP-8037, or on chains whose transaction processor is not the Ethereum one.

| Metric                                 | Description                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------- |
| `nethermind_prewarm_handoffs`          | Transactions block processing took over from their prewarm run.                               |
| `nethermind_prewarm_handoffs_rejected` | Transactions executed again because state their prewarm run read had changed.                 |
| `nethermind_prewarm_refreshes`         | Prewarm runs refreshed because an earlier transaction left a slot they read at another value. |

Prewarming also feeds the precompile result cache described in [EVM](evm.md#precompile-result-cache).

## Keccak hashing

State roots and trie nodes need many Keccak-256 hashes.
On CPUs where `Avx512F.VL.IsSupported` is true, Nethermind uses an AVX-512VL Keccak-f[1600] permutation; other CPUs use the scalar permutation.
Trie node hashing is batched: 8 hashes at a time with AVX-512F, 4 with AVX2, and no batching without AVX2.
This shipped in 2.0.0 (PR #12844).
A global cache holds 524,288 Keccak results.

## Garbage collection around `newPayload`

With `Init.DisableGcOnNewPayload=true` (default), `Merge.PrioritizeBlockLatency=true` (default), and the node waiting for new blocks, Nethermind requests a no-GC region before the handler runs and pauses scheduled garbage collection.
The region ends when the block's executed copy leaves the processing queue after its commit, at most 1 second after the answer.

## Warmup at startup

`Init.PipelineWarmupEnabled` (default `true`) warms the block processing pipeline before the JSON-RPC and Engine API servers start.
Cancellation is requested after 30 seconds, and startup then waits for cleanup.
It is skipped when JSON-RPC is disabled, without the standard Merge plugin, with custom spec providers or processing pipelines, or in database diagnostic modes.
`Init.EvmWarmupEnabled` warms the EVM itself, as described in [EVM](evm.md#startup-warmup).

## Configuration

| Key                                  | Default           | What it does                                                                                                                                                             |
| ------------------------------------ | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Blocks.PreWarming`                  | `BlockAndMempool` | Prewarming level: `None`, `Block` or `BlockAndMempool`.                                                                                                                  |
| `Blocks.PreWarmHandoff`              | `true`            | Let block processing take over prewarm runs. Not in the configuration reference.                                                                                         |
| `Blocks.PrecompileCacheMaxKilobytes` | `32768`           | Budget of the per-block precompile result cache. Not in the configuration reference.                                                                                     |
| `Blocks.ParallelExecution`           | `true`            | Run transactions in parallel when a block carries a block access list.                                                                                                   |
| `Blocks.BlockProcessingTimeoutMs`    | `180000`          | Longest time one block may take. A block that runs out of time is abandoned without being marked invalid, and each retry gets twice the time, up to 16 times this value. |
| `Blocks.SlowBlockThresholdMs`        | `-1`              | Log blocks slower than this with detailed JSON metrics. `0` logs every block, `-1` turns it off.                                                                         |
| `Blocks.SlowBlockPerTxThresholdMs`   | `-1`              | Within a slow block, list transactions slower than this. `0` lists all, `-1` turns it off.                                                                               |
| `Init.DisableGcOnNewPayload`         | `true`            | Hold garbage collection while a payload is processed. Not in the configuration reference.                                                                                |
| `Init.PipelineWarmupEnabled`         | `true`            | Warm the processing pipeline at startup.                                                                                                                                 |
| `Init.EvmWarmupEnabled`              | `true`            | Warm the EVM instruction handlers at startup. Not in the configuration reference.                                                                                        |

Set them as `--Blocks.PreWarming Block` on the command line, or as `NETHERMIND_BLOCKSCONFIG_PREWARMING=Block` in the environment.
See also [Performance tuning](performance-tuning.md).

## Metrics

| Metric                                        | Description                                                                                                      |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `nethermind_new_payload_execution_time`       | Milliseconds of the most recent `engine_newPayload` call, from after the Engine API lock is taken to the answer. |
| `nethermind_last_block_processing_time_in_ms` | Milliseconds spent processing the last processed block.                                                          |
| `nethermind_mgas_per_sec`                     | Million gas processed per second.                                                                                |
| `nethermind_block_processing_time_micros`     | Histogram of block processing time. Needs `Metrics.EnableDetailedMetric=true`.                                   |
| `nethermind_block_mgas_per_sec`               | Histogram of block Mgas per second. Needs `Metrics.EnableDetailedMetric=true`.                                   |
| `nethermind_recovery_queue_size`              | Blocks waiting for sender recovery.                                                                              |
| `nethermind_processing_queue_size`            | Blocks waiting for processing.                                                                                   |

See [Metrics](../monitoring/metrics/metrics.md) for the full list.

## Related pages

- [Parallel execution with block access lists](parallel-execution.md)
- [EVM](evm.md)
- [Flat state](flat-state.md)
- [Architecture](architecture.md)

_Last verified: Nethermind 2.3.0_
<!-- facts: BLK-0001, BLK-0003, BLK-0004, BLK-0015, BLK-0016, BLK-0021, BLK-0025, BLK-0027, BLK-0029, BLK-0030, BLK-0031, BLK-0032, BLK-0033, BLK-0035, BLK-0036, BLK-0037, BLK-0038, BLK-0039, BLK-0040, BLK-0041, BLK-0042, BLK-0043, BLK-0044, BLK-0045, BLK-0046, BLK-0047, BLK-0048, BLK-0049, BLK-0050, BLK-0051, BLK-0052, BLK-0053, BLK-0054, BLK-0055, BLK-0056, BLK-0057, BLK-0059, BLK-0065, BLK-0066, BLK-0067, BLK-0068, BLK-0069, BLK-0070, CFG-0038, CFG-0317, CLI-0518, MET-0108, MET-0114, MET-0115, MET-0118, MET-0120, MET-0123, MET-0140, MET-0147, MET-0148, MET-0149, MET-0150, MET-0151, MET-0152, MET-0292, OPS-0062, NEW-W2Engine-0008, NEW-W2Engine-0009, NEW-W2Engine-0013, NEW-W2Engine-0014, NEW-W2Engine-0015, NEW-W2Engine-0016, NEW-W2Engine-0018, NEW-W2Engine-0025, NEW-W2Engine-0026, NEW-W4Perf-0012, NEW-W6Blog-0001, exec:s1-help.txt -->
