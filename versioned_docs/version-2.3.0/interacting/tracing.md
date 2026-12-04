---
title: Tracing
description: Trace transactions and blocks in Nethermind with debug_trace* and trace_* methods, store traces with TraceStore, and count opcodes with OpcodeTracing.
sidebar_position: 3
---

Nethermind gives you four ways to see what the EVM did:

| Tool                                          | Output                                             | Runs                        | Needs                                                  |
| --------------------------------------------- | -------------------------------------------------- | --------------------------- | ------------------------------------------------------ |
| [`debug_trace*` methods](#debug_trace)        | Struct logs or a named tracer's result, per call   | On request, by re-executing | `Debug` namespace, state for the block                 |
| [`trace_*` methods](#trace_)                  | Call traces, state diffs, VM traces, rewards       | On request, by re-executing | `Trace` namespace (on by default), state for the block |
| [TraceStore plugin](#tracestore-plugin)       | Stored call traces served by `trace_*` and `ots_*` | While blocks are processed  | `TraceStore.Enabled`                                   |
| [OpcodeTracing plugin](#opcodetracing-plugin) | Opcode counts written to JSON files                | Live, or over a block range | `OpcodeTracing.Enabled`                                |

Both plugins ship with Nethermind and load at startup; they stay inactive until you enable them.

## `debug_trace*`

The `debug` namespace is off by default. Add `Debug` to [`JsonRpc.EnabledModules`](./json-rpc-server.md#namespaces).

| Method                                                                               | Traces                                              |
| ------------------------------------------------------------------------------------ | --------------------------------------------------- |
| `debug_traceTransaction`                                                             | One mined transaction by hash.                      |
| `debug_traceCall`                                                                    | A call on a given block's state, without mining it. |
| `debug_traceCallMany`                                                                | Bundles of calls on one block's state.              |
| `debug_traceBlockByNumber`, `debug_traceBlockByHash`                                 | Every transaction of a block.                       |
| `debug_traceBlock`                                                                   | A block given as RLP.                               |
| `debug_traceTransactionByBlockAndIndex`, `debug_traceTransactionByBlockhashAndIndex` | One transaction by its position.                    |
| `debug_traceTransactionInBlockByHash`, `debug_traceTransactionInBlockByIndex`        | One transaction in a block given as RLP.            |
| `debug_traceBadBlock`                                                                | A block that failed validation.                     |
| `debug_standardTraceBlockToFile`, `debug_standardTraceBadBlockToFile`                | A block, written to files on the node.              |
| `debug_intermediateRoots`                                                            | State roots after each transaction of a block.      |
| `debug_simulateV1`                                                                   | Simulated blocks, with traces.                      |

See the [debug namespace reference](./json-rpc-ns/debug.md) for parameters.

### Tracers

Pick a tracer with the `tracer` option.

**No tracer.** You get struct logs: one entry per executed opcode. The output uses the Geth-compatible field names, so tools written for that format can read it:

- Top level: `gas`, `failed`, `returnValue`, `structLogs`.
- Each entry always has `pc`, `op`, `gas`, `gasCost` and `depth`. `error`, `refund`, `stack`, `memory` (only when non-empty), `storage` and `returnData` appear only when present or turned on by the trace options.

**Native tracers.** Built into Nethermind:

| Name                      | Returns                                                                                                                                                                                                                      |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `callTracer`              | The call tree.                                                                                                                                                                                                               |
| `prestateTracer`          | The state the transaction touched, before it ran.                                                                                                                                                                            |
| `4byteTracer`             | Counts keyed `0x<selector>-<N>`, where `N` is the call data length minus 4, for the transaction and every call frame with at least 4 input bytes. Contract creations and precompile calls are left out.                      |
| `keccak256PreimageTracer` | A map from `KECCAK256` hash to preimage, including reverted calls.                                                                                                                                                           |
| `stateGasTracer`          | `gasUsed`, `regularGasUsed`, `stateGasUsed` and `gasRefund` as hex quantities. `gasUsed` is the receipt value; `regularGasUsed` and `stateGasUsed` are before the refund. `stateGasUsed` is `0` when EIP-8037 is not active. |
| `noopTracer`              | An empty result.                                                                                                                                                                                                             |

`muxTracer` is also built in. It runs several tracers at once, native or JavaScript, named as the keys of `tracerConfig`.

**JavaScript tracers.** Any other `tracer` value is JavaScript. If the trimmed value names a tracer shipped in `Data/JSTracers`, with or without `.js` (`4byteTracer_legacy`, `bigramTracer`, `callTracer_legacy`, `evmdisTracer`, `noopTracer_legacy`, `opcountTracer`, `prestateTracer_legacy`, `trigramTracer`, `unigramTracer`), Nethermind loads that file. Otherwise it compiles the value as inline JavaScript. It is not a file path.

```bash
cast rpc --rpc-url http://localhost:8545 debug_traceTransaction \
  0x<transaction-hash> '{"tracer":"callTracer","tracerConfig":{"onlyTopCall":false}}'
```

### Options

| Option                             | Effect                                                                                                                                                                                                                                                   |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `disableStorage`, `disableStack`   | Leave storage or stack out of struct logs.                                                                                                                                                                                                               |
| `enableMemory`, `enableReturnData` | Add memory or return data to struct logs.                                                                                                                                                                                                                |
| `disableMemory`                    | Obsolete inverse of `enableMemory`.                                                                                                                                                                                                                      |
| `limit`                            | For `debug_traceTransaction`, `debug_traceBlock`, `debug_traceBlockByNumber` and `debug_traceBlockByHash`, the most opcode entries to log. For other methods, a byte budget for struct logs. `0` adds no limit; a negative value suppresses struct logs. |
| `timeout`                          | Duration string, for example `"10s"`. A JavaScript tracer without one stops after 5 seconds per transaction.                                                                                                                                             |
| `tracer`, `tracerConfig`           | The tracer and its settings.                                                                                                                                                                                                                             |
| `stateOverrides`, `blockOverrides` | Change state or block fields before tracing a call.                                                                                                                                                                                                      |
| `txHash`                           | In a block trace, trace only this transaction.                                                                                                                                                                                                           |
| `txIndex`                          | For `debug_traceCall`, use the state before this transaction of the block.                                                                                                                                                                               |
| `streamMode`                       | Override `JsonRpc.EnableTracingStreamMode` for this call.                                                                                                                                                                                                |

## `trace_*`

The `trace` namespace is on by default and returns Parity-style traces.

| Method                          | Traces                                                          |
| ------------------------------- | --------------------------------------------------------------- |
| `trace_transaction`             | The call traces of a mined transaction.                         |
| `trace_get`                     | One call trace of a transaction, by its trace address.          |
| `trace_block`                   | The call traces and rewards of a block.                         |
| `trace_filter`                  | Call traces that match addresses over a block range.            |
| `trace_replayTransaction`       | A mined transaction, with the trace types you ask for.          |
| `trace_replayBlockTransactions` | Every transaction of a block, with the trace types you ask for. |
| `trace_call`, `trace_callMany`  | Calls on a block's state, without mining them.                  |
| `trace_rawTransaction`          | A signed raw transaction, without mining it.                    |
| `trace_simulateV1`              | Simulated blocks, with traces.                                  |

Methods that take `traceTypes` accept `trace`, `vmTrace`, `stateDiff`, `rewards`, `all` and `none`, case-insensitive. Nethermind combines the entries, and an empty list means none. A `null` list or an unknown name returns `-32602` `Invalid trace types`.

```bash
cast rpc --rpc-url http://localhost:8545 trace_replayTransaction 0x<transaction-hash> '["trace","stateDiff"]'
```

See the [trace namespace reference](./json-rpc-ns/trace.md) for parameters.

## Limits

`debug_trace*` and live `trace_*` calls re-execute the block, so they need its state. To trace old blocks, run an [archive node](../fundamentals/archive-nodes.md) or store traces with [TraceStore](#tracestore-plugin).

| Setting                                  | Default                   | Effect                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `JsonRpc.Timeout`                        | `20000` ms                | Time budget for each `debug_` and `trace_` trace call, on every URL, authenticated Engine URLs and IPC included. A call it cancels fails with `-32016`.                                                                                                                                                                                                                                                                        |
| `JsonRpc.EnableTracingStreamMode`        | `true`                    | Streams `debug_trace*` and `trace_*` responses as the EVM runs. See [Streaming responses](./json-rpc-server.md#streaming-responses).                                                                                                                                                                                                                                                                                           |
| `JsonRpc.MaxBufferedTraceLogSize`        | `268435456` bytes         | Struct-log byte cap per transaction of a buffered `debug_trace*` or `debug_simulateV1` trace. Where `limit` is a byte budget, a larger or unlimited one is lowered to it; where `limit` counts opcode entries, this cap applies as well. For `trace_*`, caps the trace data kept across a buffered request, or per transaction when streamed; a larger trace fails. `trace_simulateV1` gets a third. `0` or negative lifts it. |
| `JsonRpc.DebugModuleConcurrentInstances` | Logical cores, at most 16 | Concurrent non-sharable `debug_` calls. See below.                                                                                                                                                                                                                                                                                                                                                                             |
| `JsonRpc.TraceModuleConcurrentInstances` | `2`                       | Concurrent non-sharable `trace_` calls. See below. Each instance keeps block-processing environments for the life of the process.                                                                                                                                                                                                                                                                                              |
| `JsonRpc.TraceBlockParallelism`          | `4`                       | One node-wide budget of workers tracing a block's transactions in parallel. See below.                                                                                                                                                                                                                                                                                                                                         |
| `JsonRpc.MaxSimulateCallsCap`            | `10000`                   | Calls across all blocks of `eth_simulateV1`, `debug_simulateV1` and `trace_simulateV1`, and of `debug_traceCallMany` when any bundle has block or state overrides. `JsonRpc.MaxSimulateCallsPerBlockCap` (default `5000`) caps the calls in one block or bundle.                                                                                                                                                               |

A non-sharable `debug_` or `trace_` call that finds no free instance waits up to `JsonRpc.Timeout`, then fails with `-32017`. Waiting calls count toward `JsonRpc.RequestQueueLimit` (default `500`), and a call that would exceed it fails at once with `-32005`. Sharable methods use a shared instance that these counts do not bound.

`JsonRpc.TraceBlockParallelism` is shared by `debug_traceBlock*` (except with JavaScript tracers or `stateOverrides`) and by `trace_block`, `trace_replayBlockTransactions` and `trace_filter`. It applies to blocks with block-level access lists, and to blocks covered by the FlatDb transaction index (`FlatDb.Enabled`, `FlatDb.HistoryEnabled` and `FlatDb.HistoryTransactionIndexEnabled`). `0` or `1` traces sequentially; larger values are capped at the logical core count and at 16. A nonzero value of the deprecated `FlatDb.HistoryTransactionIndexTraceParallelism` replaces it, clamped to 1-16.

## TraceStore plugin

TraceStore saves Parity-style traces to its own database while Nethermind processes blocks. `trace_*` methods then read them instead of re-executing, so you can serve traces without keeping the state of old blocks. TraceStore also provides the `ots_` namespace; see [Otterscan API](./otterscan.md).

```bash
nethermind --config mainnet --data-dir /data/nethermind \
  --TraceStore.Enabled true \
  --TraceStore.BlocksToKeep 0
```

| Setting                                     | Default          | Effect                                                                                          |
| ------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------- |
| `TraceStore.Enabled`                        | `false`          | Turns the plugin on.                                                                            |
| `TraceStore.BlocksToKeep`                   | `10000`          | Blocks of traces to keep, counted from the head. `0` keeps all and turns off pruning.           |
| `TraceStore.TraceTypes`                     | `Trace, Rewards` | Trace types to store.                                                                           |
| `TraceStore.DeserializationParallelization` | `0`              | Parallelism when `trace_filter` reads stored traces. `0` uses the number of logical cores.      |
| `TraceStore.OtsModuleConcurrentInstances`   | `2`              | Concurrent `ots_` calls. Values below 1 become 1.                                               |
| `TraceStore.AddressIndexEnabled`            | `false`          | Builds an address index for `ots_` searches. See [Otterscan API](./otterscan.md#address-index). |

How requests use the store:

- `trace_block` and `trace_filter` use it only when `TraceTypes` includes both `Trace` and `Rewards`.
- A request for a type you do not store falls back to live tracing, which needs the block's state.
- Transaction replays that ask for `rewards` always trace live, because stored transaction traces have no block rewards.
- TraceStore stores traces for blocks it processes after you enable it. It does not backfill older blocks.

## OpcodeTracing plugin

OpcodeTracing counts the opcodes the EVM runs and writes the counts to JSON files. It has no JSON-RPC methods.

| Mode                     | What it counts                                                             | Needs                  |
| ------------------------ | -------------------------------------------------------------------------- | ---------------------- |
| `RealTime` (default)     | Opcodes executed in each block the node processes.                         | Nothing extra          |
| `Retrospective`          | Opcodes found by static analysis of transaction bytecode in stored blocks. | Stored blocks          |
| `RetrospectiveExecution` | Opcodes executed when the stored blocks are replayed in the EVM.           | State for those blocks |

```bash
nethermind --config mainnet --data-dir /data/nethermind \
  --OpcodeTracing.Enabled true \
  --OpcodeTracing.Mode RetrospectiveExecution \
  --OpcodeTracing.StartBlock 21000000 \
  --OpcodeTracing.EndBlock 21001000
```

| Setting                                              | Default          | Effect                                                                                                             |
| ---------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------ |
| `OpcodeTracing.Enabled`                              | `false`          | Turns the plugin on.                                                                                               |
| `OpcodeTracing.Mode`                                 | `RealTime`       | `RealTime`, `Retrospective` or `RetrospectiveExecution`, case-insensitive. Unknown values fall back to `RealTime`. |
| `OpcodeTracing.StartBlock`, `OpcodeTracing.EndBlock` | `null`           | First and last block, inclusive.                                                                                   |
| `OpcodeTracing.RecentBlocks`                         | `null`           | In `RealTime`, trace the next N blocks from the head when tracing starts.                                          |
| `OpcodeTracing.OutputDirectory`                      | `traces/opcodes` | Where the JSON files go.                                                                                           |
| `OpcodeTracing.MaxDegreeOfParallelism`               | `0`              | Workers for the retrospective modes. `0` uses the number of logical cores.                                         |

An invalid configuration or an output directory Nethermind cannot write to stops the node at startup.

Output files:

- `Retrospective` and `RetrospectiveExecution` write `opcode-trace-<startBlock>-<endBlock>.json`. `RetrospectiveExecution` lists blocks it skipped because their state was missing.
- `RealTime` writes `opcode-trace-block-<blockNumber>.json` for each block and a running total in `opcode-trace-all-<sessionId>.json`. When it reaches `EndBlock`, it marks the total `complete` and keeps tracing new blocks until the node stops.

Every file has `metadata` and `opcodeCounts`, a map from opcode name to count. Range files carry `startBlock`, `endBlock`, `mode`, `timestamp`, `duration`, `completionStatus`, `warnings` and `skippedBlocks`. `RealTime` per-block files carry `blockNumber`, `parentHash`, `timestamp`, `transactionCount` and `tracedAt`. The `RealTime` total carries `firstBlock`, `lastBlock`, `totalBlocksProcessed`, `sessionId`, `mode`, `startedAt`, `lastUpdatedAt`, `duration`, `completionStatus`, `configuredStartBlock`, `configuredEndBlock` and `warnings`. Empty optional fields are left out, and durations are in milliseconds.

## Related

- [JSON-RPC server](./json-rpc-server.md)
- [Otterscan API](./otterscan.md)
- [Configuration reference](../fundamentals/configuration.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: RPC-0026, RPC-0095, RPC-0123, RPC-0124, RPC-0131, RPC-0132, RPC-0133, RPC-0134, RPC-0135, RPC-0136, RPC-0139, RPC-0140, RPC-0141, RPC-0142, RPC-0143, RPC-0144, RPC-0145, RPC-0146, RPC-0147, RPC-0148, RPC-0149, RPC-0150, RPC-0151, RPC-0152, RPC-0153, RPC-0154, RPC-0155, RPC-0156, RPC-0157, RPC-0158, RPC-0159, RPC-0160, RPC-0497, RPC-0498, RPC-0499, RPC-0500, RPC-0501, RPC-0502, RPC-0503, RPC-0504, RPC-0505, RPC-0506, RPC-0507, RPC-0508, RPC-0509, RPC-0510, RPC-0511, RPC-0512, RPC-0513, RPC-0514, RPC-0515, RPC-0516, RPC-0608, RPC-0652, RPC-0663, RPC-0664, RPC-0665, RPC-0671, CFG-0205, CFG-0263, MISC-0006, MISC-0007, MISC-0008, MISC-0009, MISC-0010, MISC-0011, MISC-0012, MISC-0013, MISC-0016, MISC-0017, MISC-0018, MISC-0024, MISC-0025, MISC-0077, MISC-0078, MISC-0079, MISC-0080, MISC-0081, MISC-0082, MISC-0083, MISC-0084, MISC-0117, NEW-W3Interacting-0018, NEW-W3Interacting-0023, NEW-W3Interacting-0024, NEW-W3Interacting-0025, NEW-W3Interacting-0026, NEW-W3Interacting-0027, NEW-W3Interacting-0028, NEW-W3Interacting-0030, NEW-W3Interacting-0034, NEW-W3Interacting-0037, NEW-W3Interacting-0040, NEW-W3Interacting-0041, NEW-W3Interacting-0042, NEW-W3Interacting-0043, NEW-W3Interacting-0044, NEW-W3Interacting-0045, exec:s1-deprecated-baseDbPath.txt, NEW-W3Interacting-0068, NEW-W3Interacting-0069, RPC-0734 -->
