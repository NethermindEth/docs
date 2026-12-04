---
title: Why Nethermind
description: Facts about Nethermind 2.3.0 grouped by audience - operators, stakers, RPC providers, dApp and agent builders, and researchers.
sidebar_position: 0.1
---

Nethermind is an Ethereum execution client written in C# on .NET 11 and licensed under LGPL-3.0-only. The current release is 2.3.0, published on 2026-12-02. The facts below are grouped by what each audience asks first, and each links to the page with details. For measured results, see [Performance](../performance/index.mdx).

## For node operators

- Nethermind 2.3.0 ships 92 built-in network configurations, selected with `--config <name>`, including Ethereum mainnet, Sepolia, Hoodi, Gnosis and Chiado. See [Supported networks](running-node/supported-networks.md).
- On Mainnet, Sepolia, Hoodi, Gnosis and Chiado, the built-in beacon node lets a full node follow the chain without a separate consensus client. It is off by default (`--BeaconChain.Enabled true`). See [Built-in beacon node](running-node/built-in-beacon-node.md).
- Fresh nodes store state in a flat database by default since 2.0.0, and 2.3.0 can migrate existing trie state to flat while the node runs. See [Flat state](../fundamentals/flat-state.md).
- Release packages cover Docker images for `linux/amd64` and `linux/arm64`, and zip packages for Linux, macOS and Windows on x64 and arm64, with a signed `SHA256SUMS` file. See [Installing Nethermind](installing-nethermind.md).
- Nethermind is also available through the `ppa:nethermindeth/nethermind` PPA, winget (`Nethermind.Nethermind`), a Homebrew tap and a Nix flake. See [Installing Nethermind](installing-nethermind.md).
- Settings come from a JSON config file, environment variables (`NETHERMIND_<CATEGORY>CONFIG_<KEY>`) and flags (`--<Category>.<Key> <value>`); flags override environment variables, which override the file. See [Configuration](../fundamentals/configuration.md).
- Prometheus metrics, health checks with low-disk protection, and a Grafana Alloy and Loki monitoring stack are available. See [Metrics](../monitoring/metrics/metrics.md) and [Health checks](../monitoring/health-check.md).

## For stakers

- Validators pair Nethermind with a consensus client over the Engine API on port 8551. See [Consensus clients](running-node/consensus-clients.md).
- The built-in beacon node does not attest or propose, and every `/eth/v1/validator/*` route returns HTTP 501, so it cannot back a validator client. See [Built-in beacon node](running-node/built-in-beacon-node.md).
- Nethermind includes Shutter support, off by default (`--Shutter.Enabled true`). See [Shutter](../validators/shutter.md).
- Nethermind can delegate signing to an external signer that uses the `account_*` JSON-RPC methods. See [External signer](../validators/external-signer.md).

## For RPC providers

- The built-in TraceStore plugin keeps historical traces in a database (10000 blocks by default) and serves `ots_` methods. See [JSON-RPC server](../interacting/json-rpc-server.md).
- For networks listed in `JsonRpc.TrustedProxyNetworks`, per-client response limits use the right-most `X-Forwarded-For` address that is not a trusted proxy, so the limits work behind a reverse proxy that appends its caller's address. See [What's new in 2.3](whats-new-2.3.md).
- The `mainnet_archive` preset runs an archive node with flat historical state (`FlatDb.HistoryEnabled=true`, `Pruning.Mode=None`). See [Archive nodes](../fundamentals/archive-nodes.md).
- History pruning can keep a rolling window; the mainnet minimum retention is 33024 epochs. See [History pruning](../fundamentals/history-pruning.md).

## For dApp and agent builders

- The node MCP server exposes 27 read-only tools, 3 resources and 6 prompts at `http://127.0.0.1:8555/mcp`; none of them can sign or submit transactions. See [Node MCP server](../ai/node-mcp.md).
- SendPolicy refuses transactions submitted through the node's JSON-RPC when they break the owner's rule file. See [SendPolicy](../ai/send-policy.md).
- The Nethermind light client 1.0.2 is a separate product that serves 56 JSON-RPC methods from execution peers, authenticated through the sync committee instead of a trusted RPC provider. It starts from a checkpoint (required on mainnet); `latest` is optimistic and `finalized` is final. See [Light client](../light-client/index.md) and [Trust model](../light-client/trust-model.md).
- To give these docs and a node to an AI assistant, see [Use Nethermind with AI](../ai/use-with-ai.md).

## For researchers

- 2.3.0 includes the Amsterdam fork with EIP-7928 block-level access lists, scheduled on Hoodi at 2026-12-15 19:12:24 UTC and on Sepolia at 2026-10-06 13:53:36 UTC; mainnet is not scheduled. See [What's new in 2.3](whats-new-2.3.md).
- During ordinary block import, Nethermind executes the transactions of a block that carries a block-level access list in parallel by default. Block production does not use that executor; whole-block RPC traces can replay transactions in parallel on a separate path, within the `JsonRpc.TraceBlockParallelism` budget (default 4). See [Parallel execution](../fundamentals/parallel-execution.md).
- The EVM dispatches opcodes with indirect tail calls through a function-pointer table, first released in 2.1.0. Nethermind has no EVM JIT. See [EVM](../fundamentals/evm.md).
- The `overlay` module re-runs history with modified code, and the OpcodeTracing plugin records opcode usage across block ranges. See [JSON-RPC server](../interacting/json-rpc-server.md) and [Tracing](../interacting/tracing.md).
- Stateless guest programs for the Airbender, OpenVM, SP1 and ZisK zkVMs are built from the client source. See [Stateless execution](../zk/stateless-execution.md).
- The source is on [GitHub](https://github.com/NethermindEth/nethermind), and plugins extend the client without forking it. See [Plugins](../developers/plugins/plugins.md).

## Related pages

- [Nethermind at a glance](nethermind-at-a-glance.md)
- [Features](features.md)
- [FAQ](../faq.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: GLANCE-0001, GLANCE-0005, GLANCE-0008, GLANCE-0011, GLANCE-0012, NET-0385, GLANCE-0016, GLANCE-0015, FLAT-0097, FLAT-0101, OPS-0020, OPS-0025, OPS-0026, OPS-0027, OPS-0030, OPS-0032, OPS-0034, CFG-0523, CFG-0525, OPS-0056, OPS-0064, OPS-0068, OPS-0069, OPS-0076, OPS-0077, OPS-0048, BCN-0104, BCN-0105, MISC-0026, MISC-0094, MISC-0095, MISC-0096, MISC-0013, MISC-0016, MISC-0110, NEW-W2Overview-0019, NEW-W2Overview-0008, FLAT-0119, FLAT-0120, OPS-0097, OPS-0098, MCP-0102, MCP-0128, MCP-0069, MCP-0105, MCP-0106, SP-0030, LC-0001, LC-0211, LC-0065, LC-0067, LC-0068, LC-0041, LC-0058, LC-0059, BLK-0058, BLK-0063, BLK-0062, BLK-0064, BLK-0021, BLK-0059, EVM-0052, EVM-0053, EVM-0049, EVM-0045, NEW-W2Overview-0014, NEW-W2Overview-0018, ZK-0004, ZK-0007, ZK-0009, ZK-0011, GLANCE-0019, PLG-0025, CFG-0262, NEW-W2Overview-0022 -->
