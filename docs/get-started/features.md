---
title: Features
description: Nethermind 2.3.0 features in one list, each with a one-sentence fact and a link to the page that covers it.
sidebar_position: 6
---

Each entry below states one fact about a feature at Nethermind 2.3.0 and links to the page that explains it. Features marked "off by default" need the config option shown to turn them on.

## Nethermind products

| Product                 | What it is                                                                                                                                           | Release                    | Start here                                     |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ---------------------------------------------- |
| Nethermind client       | Ethereum execution client with 92 built-in network presets and an optional built-in beacon node                                                      | 2.3.0                      | [Running a node](running-node/running-node.md) |
| Nethermind light client | Separate binary and image that serves JSON-RPC verified through the sync committee from a checkpoint; `latest` is optimistic, `finalized` is final   | 1.0.2                      | [Light client](../light-client/index.md)       |
| zkVM guests             | Stateless guest programs built from the client source for the Airbender (using libairbender from bflat-airbender v1.0.5), OpenVM, SP1 and ZisK zkVMs | Pinned in the 2.3.0 source | [zkVM guests](../zk/zkvm-guests.md)            |

## State and execution

### Flat state

Fresh nodes store state in the flat database by default since 2.0.0 (`FlatDb.Enabled` is `true`), and 2.3.0 adds online migration of existing trie state to flat. See [Flat state](../fundamentals/flat-state.md).

### EVM dispatch

Each opcode handler passes control to the next handler with an indirect tail call through a function-pointer table, first released in 2.1.0; Nethermind has no EVM JIT. See [EVM](../fundamentals/evm.md).

### Block processing

For a newly executed valid payload on the normal new-block path, `engine_newPayload` returns the execution verdict once the block is executed and validated, without waiting for the block's own state commit (since 2.1.0), so it can return `VALID` while the commit still runs. Other responses differ: a payload can be rejected as `INVALID` before execution or answered `SYNCING`, a repeated payload can be answered from a cached verdict, and a request can wait for its parent or an earlier copy of the same block to commit. See [Block processing](../fundamentals/block-processing.md).

### Prewarming

Block and mempool prewarming is on by default (`Blocks.PreWarming` is `BlockAndMempool`): between blocks, Nethermind speculatively executes the mempool transactions most likely to be included next to warm state caches. See [Block processing](../fundamentals/block-processing.md).

### Parallel execution with block-level access lists

During ordinary block import after Amsterdam, which enables EIP-7928 block-level access lists, Nethermind executes a block's transactions in parallel by default (`Blocks.ParallelExecution` is `true`) when the block carries an access list. Block production and traced block processing do not use this executor. Whole-block RPC traces (`debug_traceBlock*`, `trace_block`) can instead replay transactions in parallel on a separate path when the block carries an access list (or is covered by flat history changesets) and has at least 2 transactions, within the node-wide `JsonRpc.TraceBlockParallelism` budget (default 4), which must allow at least 2 workers. See [Parallel execution](../fundamentals/parallel-execution.md).

### Hardware-accelerated Keccak

On CPUs that support AVX-512VL, Nethermind selects a vectorized Keccak-f[1600] permutation at runtime, shipped since 2.0.0. See [EVM](../fundamentals/evm.md).

## Consensus

### Built-in beacon node

The built-in beacon node lets a full node follow Mainnet, Sepolia, Hoodi, Gnosis or Chiado without a separate consensus client; it is off by default (`--BeaconChain.Enabled true`), does not attest, and returns HTTP 501 on validator endpoints. See [Built-in beacon node](running-node/built-in-beacon-node.md).

### External consensus clients

Validators on proof-of-stake networks that use the Engine API, and nodes on those networks outside the 5 above, connect to an external consensus client, on port 8551 in the shipped presets. Other networks have their own consensus: AuRa presets such as `energyweb` disable the Merge plugin and need no separate consensus client. See [Consensus clients](running-node/consensus-clients.md).

## Light client

### Nethermind light client

The Nethermind light client 1.0.2 is a separate product that answers 56 JSON-RPC methods with data from execution peers, authenticated against headers verified through the sync committee. It starts from a checkpoint (required on mainnet), treats `latest` as optimistic (more than half of the highest recent sync-committee participation) and `finalized` as final (two thirds of the 512 members plus a finality proof). See [Light client](../light-client/index.md) and [Trust model](../light-client/trust-model.md).

## AI and agents

### Node MCP server

The MCP server exposes 27 read-only tools, 3 resources and 6 prompts over Streamable HTTP at `http://127.0.0.1:8555/mcp`; it is off by default (`--Mcp.Enabled true`) and nothing it exposes can sign or submit transactions. See [Node MCP server](../ai/node-mcp.md).

### SendPolicy

SendPolicy is an opt-in plugin (`--SendPolicy.Enabled true`) that refuses transactions submitted through the node's JSON-RPC when they break the owner's rule file. See [SendPolicy](../ai/send-policy.md).

## RPC and tracing

### Trace store and `ots_` methods

The TraceStore plugin saves historical traces to a database so they can be served without the block state, and also provides `ots_` methods such as `ots_searchTransactionsBefore`; it is off by default (`--TraceStore.Enabled true`) and keeps 10000 blocks by default. See [JSON-RPC server](../interacting/json-rpc-server.md).

### Overlay re-execution

The `overlay` module, added in 2.3.0, re-runs history with modified code. See [overlay namespace](../interacting/json-rpc-ns/overlay.md).

### Opcode tracing

The OpcodeTracing plugin traces EVM opcode usage across block ranges and writes to `traces/opcodes` by default; it is off by default (`--OpcodeTracing.Enabled true`). See [Tracing](../interacting/tracing.md).

## Monitoring

### Censorship detector

The censorship detector plugin detects transaction censorship in processed blocks, with a default `CensorshipDetector.BlockCensorshipThreshold` of 2 blocks; it is off by default (`--CensorshipDetector.Enabled true`). See [Censorship detector](../monitoring/censorship-detector.md).

### Portfolio viewer

The portfolio viewer serves a balances and NFTs page at the `/portfolio` path of the JSON-RPC HTTP endpoint; it is off by default (`--PortfolioViewer.Enabled true`). See [Portfolio viewer](../monitoring/portfolio-viewer.md).

### Health checks

Health checks serve node status at `/health` when enabled (`--HealthChecks.Enabled true`); by default Nethermind warns below 5% free disk space and shuts down below 1%. See [Health checks](../monitoring/health-check.md).

### Metrics

Nethermind exposes Prometheus metrics at `/metrics` when both `--Metrics.Enabled true` and `--Metrics.ExposePort <port>` are set (`Metrics.ExposePort` is unset by default, so no endpoint starts); the metrics-infrastructure stack scrapes them with Grafana Alloy and collects logs with Loki. See [Metrics](../monitoring/metrics/metrics.md) and [Grafana and Prometheus](../monitoring/metrics/grafana-and-prometheus.md).

## Extensibility

### Plugins

Plugins implement `INethermindPlugin`, target `net11.0`, and load from the `plugins` directory by default (`--plugins-dir`); the `Nethermind.ReferenceAssemblies` NuGet package provides the APIs to compile against. See [Plugins](../developers/plugins/plugins.md).

## ZK and stateless execution

### Stateless input generation and trusted input

`StatelessInputGen` builds guest inputs from a node with `debug_executionWitness`, and the TrustedInput plugin (off by default, `--TrustedInput.Enabled true`) captures trusted zkVM guest inputs while processing blocks. See [Stateless execution](../zk/stateless-execution.md).

## Networks

### Built-in presets

Nethermind 2.3.0 ships 92 built-in configurations selected with `--config <name>`, including Ethereum mainnet, Sepolia, Hoodi, Gnosis, Chiado, 50 non-archive OP Stack presets, Taiko and Linea. See [Supported networks](running-node/supported-networks.md) and [L2 networks](running-node/l2-networks.md).

## Related pages

- [Nethermind at a glance](nethermind-at-a-glance.md)
- [What's new in 2.3](whats-new-2.3.md)
- [Performance](../performance/index.mdx)

_Last verified: Nethermind 2.3.0_

<!-- facts: NET-0378, NET-0380, NET-0303, NET-0386, NET-0385, LC-0001, LC-0211, LC-0065, LC-0142, LC-0041, LC-0067, LC-0068, ZK-0004, ZK-0007, ZK-0009, ZK-0011, FLAT-0004, FLAT-0097, FLAT-0101, EVM-0052, EVM-0053, EVM-0049, EVM-0045, BLK-0046, BLK-0048, BLK-0001, BLK-0036, BLK-0058, BLK-0021, BLK-0066, BLK-0069, GLANCE-0016, BCN-0001, BCN-0086, BCN-0104, OPS-0048, MCP-0102, MCP-0128, MCP-0069, MCP-0074, MCP-0104, MCP-0105, MCP-0028, MCP-0106, SP-0001, SP-0030, MISC-0013, MISC-0016, MISC-0110, MISC-0111, MISC-0006, MISC-0007, MISC-0001, MISC-0002, MISC-0004, OPS-0064, OPS-0065, OPS-0068, OPS-0069, OPS-0056, OPS-0071, OPS-0076, OPS-0077, PLG-0009, PLG-0010, PLG-0025, PLG-0026, ZK-0045, ZK-0053, ZK-0030, NEW-W2Overview-0014, NEW-W2Overview-0016, NEW-W2Overview-0017, NEW-W2Overview-0018, NEW-W2Overview-0019, NEW-W2Overview-0020, NEW-W4Perf-0012, NEW-W6Blog-0001, NEW-W2Overview-0022, NEW-W2Overview-0023, BLK-0059, CFG-0262, NET-0047, NEW-W1OpsValidators-0021, MET-0002, MET-0017 -->
