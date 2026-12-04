---
title: Inside block processing
sidebar_label: Inside block processing
description: What happens between an engine_newPayload request and its response, and the design choices on that path aimed at payload latency.
sidebar_position: 2
---

The public Lab numbers time one thing: how long Nethermind takes to answer `engine_newPayload` for a mainnet block, as the consensus client sees it.
This page walks through what happens on that path and the design choices in it that aim at a short response time.
No published measurement isolates the effect of any single design choice, so this page describes the design without attributing any part of the measured time to it.
Each choice links to the fundamentals page that describes it in full.

## The measured boundary

```mermaid
sequenceDiagram
  participant CL as Consensus client
  participant NM as Nethermind
  CL->>NM: engine_newPayload
  Note over NM: Sender recovery starts
  Note over NM: Decode, header-hash check, block validation
  Note over NM: Execute transactions (prewarming runs alongside)
  Note over NM: Validate state, receipts and other roots
  NM-->>CL: VALID
  Note over NM: Commit state, update the chain
  CL->>NM: engine_forkchoiceUpdated
  Note over NM: Waits for the head's own commit
```

The diagram shows the normal path for a new block.
On that path, the response waits for everything above the `VALID` arrow and does not wait for the steps below it.
Those steps can overlap sending the response, and the measured time does not subtract any work that overlaps it.
A block this node has already executed, or a repeated call, can be answered without executing the block again. A request can also wait for its parent to commit, or for an earlier copy of the same block to leave the processing queue.

## Answering without waiting for the commit

Since 2.1.0 (PR #13647) Nethermind raises its `VALID` verdict as soon as the block is executed and its roots are validated.
The state commit and the chain update continue after the verdict and can overlap sending the response.
`engine_forkchoiceUpdated` then waits for that block's own commit (PR #13711, also 2.1.0).

So the Lab response time includes execution and validation and does not wait for the block's own write to disk, but it does not separate out commit work that overlaps the response.
Read [Block processing](../fundamentals/block-processing.md) for the full pipeline.

## EVM interpreter dispatch

Nethermind has no EVM JIT.
It runs EVM bytecode with an interpreter whose opcode handlers chain into each other.
Each handler loads the next opcode's function pointer from a handler table and makes an indirect tail call to it, so there is no central dispatch loop between opcodes.
This tail-call dispatch replaced the interpreter loop in PR #13128 and shipped in 2.1.0.

Fork rules are bound into the handler table when the table for a release spec is built, and the table is selected once per transaction.
Read [EVM](../fundamentals/evm.md) for the handler variants and the precompiles.

## Flat state

Since 2.0.0 `FlatDb.Enabled` defaults to `true`, so fresh nodes keep the world state in the flat database.
`FlatDb.Layout` defaults to `Auto`: a new database with `FlatDb.HistoryEnabled=true` uses `Flat`; otherwise it uses `FlatInTrie` below 16 GiB of memory available to .NET and `Flat` at or above that threshold.
Both layouts read a persisted account or storage slot with one keyed lookup, not a walk down the trie: a 20-byte key for an account and a 52-byte key for a slot, both built from hashes of the address and slot.
Read [Flat state](../fundamentals/flat-state.md) for the layouts, long finality and migration from a trie node.

## Work that overlaps execution

Several steps run in parallel with, or ahead of, the transactions themselves:

- **Sender recovery** starts before the payload is decoded into a block when the payload carries at least one transaction, its transactions decode, and it is no more than eight blocks ahead of the local head. Otherwise the processing queue recovers the senders. Ranges of more than three transactions are recovered in parallel; senders already recovered are skipped.
- **Block prewarming** starts when branch processing begins, before the first block runs, and warms state caches for the block's own transactions. `Blocks.PreWarming` defaults to `BlockAndMempool`.
- **Mempool prewarming** uses the idle gap between blocks. It speculatively executes the mempool transactions most likely to be in the next block and stops as soon as a real block is queued.
- **Receipts roots and blooms** for blocks with at least 16 receipts or 64 logs are computed in background work that overlaps the state commits and state-root work. When EIP-7668 is active, no blooms are computed, only the receipts root.
- **Garbage collection:** when `Init.DisableGcOnNewPayload` and `Merge.PrioritizeBlockLatency` are both enabled (the defaults) and the node is waiting for blocks, Nethermind requests a no-GC region before the `engine_newPayload` handler runs.

## Keccak hashing

Hashing sits on the path of every state-root check.
Since 2.0.0 (PR #12844) Nethermind selects an AVX-512VL Keccak-f[1600] permutation when the CPU supports it and falls back to a scalar permutation otherwise.
Trie nodes are hashed in batches of 8 with AVX-512F and 4 with AVX2.
The Lab reference node's AMD Ryzen 7 7700 is listed in the [Lab cluster specs](https://github.com/ethpandaops/lab/blob/8e57f02c742b7c917de70a63c71477a1aef677ab/src/constants/eip7870.ts).

## Parallel execution on Amsterdam networks

From the Amsterdam fork, blocks carry a block-level access list (EIP-7928).
With `Blocks.ParallelExecution` at its default `true`, Nethermind uses that list to execute a block's transactions in parallel when it validates a block that carries one.
It falls back to sequential execution when it produces a block, when tracing, or when the other conditions on [Parallel execution](../fundamentals/parallel-execution.md) are not met.

The bundled chainspecs activate Amsterdam on Sepolia on 2026-10-06 and on Hoodi on 2026-12-15.
Mainnet has no Amsterdam activation in 2.3.0, so the mainnet Lab numbers do not include parallel execution.

## What the numbers do not show

- A separate time for the state commit, which can overlap the response, or for the `engine_forkchoiceUpdated` wait for it.
- Release builds: the Lab node runs development builds.
- Parallel execution, which mainnet does not use yet.
- JSON-RPC serving, which these records do not cover.

See [Results](results.mdx) for the numbers and [Methodology](methodology.md) for how they are computed.

_Last verified: Nethermind 2.3.0_

<!-- facts: BLK-0001, BLK-0021, BLK-0029, BLK-0036, BLK-0037, BLK-0040, BLK-0041, BLK-0042, BLK-0044, BLK-0045, BLK-0046, BLK-0047, BLK-0048, BLK-0049, BLK-0050, BLK-0051, BLK-0054, BLK-0058, BLK-0059, BLK-0062, BLK-0063, BLK-0064, BLK-0065, BLK-0066, BLK-0067, BLK-0068, BLK-0069, EVM-0045, EVM-0047, EVM-0049, EVM-0052, EVM-0055, FLAT-0004, FLAT-0093, FLAT-0096, FLAT-0097, FLAT-0114, NEW-W4Perf-0001, NEW-W4Perf-0010, NEW-W4Perf-0011, NEW-W4Perf-0012, NEW-W6Blog-0001 -->
