---
title: 'How Nethermind processes a block'
description: What happens between engine_newPayload and VALID in Nethermind, and what the public p99 response time on mainnet does and does not include.
authors: [nethermind]
tags: [performance, release-2-3-0]
---

On the ethPandaOps Lab mainnet reference node (AMD Ryzen 7 7700, 64 GB DDR5, NVMe RAID), Nethermind 2.3.0-preview development builds (ancestors of the 2.3.0 tag, not the release build) answered `engine_newPayload` in 51 ms at the 99th percentile over 2026-11-11 to 2026-11-17 (UTC), as the consensus client sees it. This post explains what sits inside that number and what does not. The [methodology](/performance/methodology) page shows how it is computed, and the [results](/performance/results) page links the archived data.

<!-- truncate -->

## The number and its boundary

| Field    | Value                                                                                                                                                                                                                      |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Metric   | Response time of `engine_newPayload` as the consensus client on the reference node sees it                                                                                                                                 |
| p99      | 51 ms                                                                                                                                                                                                                      |
| Median   | 14 ms                                                                                                                                                                                                                      |
| Window   | 2026-11-11 to 2026-11-17 (UTC); 50316 VALID observations on 50253 slots                                                                                                                                                    |
| Version  | Nethermind 2.3.0-preview development builds (ancestors of the 2.3.0 tag), not the 2.3.0 release build                                                                                                                      |
| Hardware | ethPandaOps EIP-7870 reference node, cluster "utility": AMD Ryzen 7 7700 (8 cores, 16 threads), 64 GB DDR5, 2× 954 GB NVMe in RAID, Prysm consensus client                                                                 |
| Source   | [ethPandaOps Lab execution timings](https://lab.ethpandaops.io/ethereum/execution/timings), rows from its CBT API table `int_engine_new_payload`, with an archived copy listed on the [results](/performance/results) page |

The table states every condition the number depends on. It is an absolute figure for Nethermind on one public node, not a comparison. See [methodology](/performance/methodology) for the population and the percentile method.

## Answering before the commit

Since 2.1.0 ([PR #13647](https://github.com/NethermindEth/nethermind/pull/13647)), on the normal path for a new block, Nethermind delivers its `VALID` verdict once the block is executed and its roots are validated, without waiting for that block's own state commit. The commit and the chain update run next and can overlap sending the response. `engine_forkchoiceUpdated` then waits for that block's own commit ([PR #13711](https://github.com/NethermindEth/nethermind/pull/13711), also 2.1.0). Other paths differ: a repeated call can be answered from a cached verdict, and a request can wait for its parent or an earlier copy of the block to commit.

```mermaid
sequenceDiagram
  participant CL as Consensus client
  participant NM as Nethermind
  CL->>NM: engine_newPayload
  Note over NM: Decode and validate the block
  Note over NM: Execute transactions
  Note over NM: Validate state, receipts and other roots
  NM-->>CL: VALID
  Note over NM: Commit state, update the chain
  CL->>NM: engine_forkchoiceUpdated
  Note over NM: Waits for the head's own commit
```

On the normal path, the response does not wait for the commit below the `VALID` arrow. The Lab number is the end-to-end response time the consensus client sees: it includes execution and validation, and it does not isolate or subtract commit and disk work that overlaps the response.

## Tail-call EVM dispatch

Nethermind has no EVM JIT. It runs bytecode with an interpreter. [PR #13128](https://github.com/NethermindEth/nethermind/pull/13128), first released in 2.1.0, replaced the interpreter loop with tail-call chain dispatch: each opcode handler ends with an indirect tail call to the next opcode's handler, so no central loop sits between opcodes. [Inside block processing](/performance/how-nethermind-is-fast) and [EVM](/fundamentals/evm) describe the handler table.

## Flat state

Since 2.0.0, fresh nodes keep the world state in the flat database: `FlatDb.Enabled` defaults to `true`. A persisted account or storage slot is read with one keyed lookup, not a walk down the trie. [Flat state](/fundamentals/flat-state) covers the layouts and migration.

## What the number leaves out

- A wait for the block's own state commit: the response does not include one.
- The 2.3.0 release build: the Lab node runs development builds.
- JSON-RPC serving.

All records, including p95 and the maximum, are on the [results](/performance/results) page.

_Last verified: Nethermind 2.3.0_

<!-- facts: PERF-0009, PERF-0011, NEW-W4Perf-0001, NEW-W4Perf-0002, NEW-W4Perf-0004, NEW-W4Perf-0006, BLK-0044, BLK-0046, BLK-0047, BLK-0048, BLK-0049, BLK-0050, EVM-0045, EVM-0047, EVM-0049, EVM-0052, FLAT-0004, FLAT-0096, FLAT-0097, NEW-W4Perf-0010, NEW-W4Perf-0012, NEW-W6Blog-0001 -->
