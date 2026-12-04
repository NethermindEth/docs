---
title: FAQ
description: Short answers to common questions about Nethermind 2.3.0 - consensus, light client, networks, hardware, archive, pruning, migration, ports, MCP.
sidebar_position: 99
---

Short answers to common questions about Nethermind 2.3.0. The first sentence of each answer stands on its own; the link after it goes to the full explanation.

## What is Nethermind?

Nethermind is an Ethereum execution client written in C# on .NET 11 and licensed under LGPL-3.0-only. See [Nethermind at a glance](get-started/nethermind-at-a-glance.md).

## What is the latest version of Nethermind?

The latest Nethermind release is 2.3.0, published on 2026-12-02, and the latest Nethermind light client release is 1.0.2. See [What's new in 2.3](get-started/whats-new-2.3.md).

## Is Nethermind fast?

Nethermind publishes its performance results on the Performance pages, each with the hardware, date and method behind the number. See [Performance](performance/index.mdx) for the results and [Inside block processing](performance/how-nethermind-is-fast.md) for the design behind them, such as the flat state database and block and mempool prewarming. Parallel execution with block-level access lists needs the Amsterdam fork, which mainnet does not activate in 2.3.0, so the mainnet numbers do not include it.

## Does Nethermind need a consensus client?

To follow the chain on Mainnet, Sepolia, Hoodi, Gnosis or Chiado, Nethermind 2.3.0 does not need a separate consensus client, because its built-in beacon node can drive the node. The built-in beacon node is off by default; turn it on with `--BeaconChain.Enabled true`. Validators on proof-of-stake networks that use the Engine API, and nodes on other such networks, still need an external consensus client, connected on port 8551 in the shipped presets. Other networks have their own requirements; AuRa presets such as `energyweb` run without a separate consensus client. See [Built-in beacon node](get-started/running-node/built-in-beacon-node.md) and [Consensus clients](get-started/running-node/consensus-clients.md).

## Can I run a validator with the built-in beacon node?

No, the built-in beacon node does not attest or propose, and every `/eth/v1/validator/*` route returns HTTP 501. Run a consensus client and a validator client alongside Nethermind instead. See [Consensus clients](get-started/running-node/consensus-clients.md).

## Does Nethermind have a light client?

Yes, the Nethermind light client is a separate product, currently at release 1.0.2, published as the `nethermindeth/nethermind:light-client-1.0.2` image. It serves 56 JSON-RPC methods with data from execution peers, authenticated against headers verified through the sync committee. It starts from a checkpoint, which you must supply on mainnet. `latest` is an optimistic head (more than half of the highest recent sync-committee participation); `finalized` needs two thirds of the 512 members and a finality proof. See [Light client](light-client/index.md) and [Trust model](light-client/trust-model.md).

## Is the built-in beacon node a light client?

No, the built-in beacon node runs inside the full Nethermind node and drives it through the Engine API, while the Nethermind light client is a separate binary that does not run a full node. See [Built-in beacon node](get-started/running-node/built-in-beacon-node.md) and [Light client](light-client/index.md).

## Which networks does Nethermind support?

Nethermind 2.3.0 ships 92 built-in configurations, including Ethereum mainnet, Sepolia, Hoodi, Gnosis, Chiado, 50 non-archive OP Stack presets, Taiko and Linea. Select one with `--config <name>`, for example `--config hoodi`. See [Supported networks](get-started/running-node/supported-networks.md) and [L2 networks](get-started/running-node/l2-networks.md).

## Does Nethermind support Base?

Nethermind 2.3.0 has no built-in Base preset; the Base presets were removed in 1.39.0. See [L2 networks](get-started/running-node/l2-networks.md).

## What hardware do I need to run Nethermind?

Nethermind does not publish its own minimum hardware requirements for 2.3.0; the [Hardware section of System requirements](get-started/system-requirements.md#hardware) points to the community recommendation in EIP-7870, whose figures cover an execution client and a consensus client on the same machine. [Performance results](performance/results.mdx) shows measured disk usage at the end of sync, each record with the hardware it ran on.

## Does Nethermind run on ARM, Windows or macOS?

Yes, Nethermind 2.3.0 ships zip packages for Linux, macOS and Windows on both x64 and arm64, and Docker images for `linux/amd64` and `linux/arm64`. See [Installing Nethermind](get-started/installing-nethermind.md).

## How do I install Nethermind?

Nethermind is available as Docker images, zip packages, the `ppa:nethermindeth/nethermind` PPA, winget (`Nethermind.Nethermind`), a Homebrew tap and a Nix flake. See [Installing Nethermind](get-started/installing-nethermind.md).

## How do I run an archive node?

Use an archive preset such as `--config mainnet_archive`, which turns on flat historical state (`FlatDb.HistoryEnabled=true`) and disables pruning (`Pruning.Mode=None`). Nethermind 2.3.0 ships 18 archive presets. See [Archive nodes](fundamentals/archive-nodes.md) and [Archive snapshots](fundamentals/archive-snapshots.md).

## Does Nethermind prune state?

Yes, the default `Pruning.Mode` is `Hybrid`, and on the flat state backend, the default for fresh nodes, copy-style full pruning is ignored and `admin_prune` returns `disabled`. See [State pruning](fundamentals/state-pruning.md).

## Does Nethermind prune history?

History pruning is off by default (`History.Pruning` is `Disabled`); set it to `Rolling` to keep a recent window, which on mainnet defaults to the chainspec minimum of 33024 epochs. See [History pruning](fundamentals/history-pruning.md).

## How do I migrate from Geth to Nethermind?

The migration guide covers replacing Geth with Nethermind; your consensus client then connects to Nethermind's Engine API on port 8551. See [Migrating from Geth](get-started/migrating-from-geth.md).

## Can I move an existing Nethermind node to flat state?

Yes, Nethermind 2.3.0 can migrate existing trie state to the flat database while the node runs (`--FlatDb.MigrateFromPruningTrieState true`, on a node without flat history), or copy it into the flat database with `nethermind import-flat-db`. See [Flat state](fundamentals/flat-state.md).

## Which ports does Nethermind use?

By default Nethermind uses 8545 for JSON-RPC (bound to `127.0.0.1`), 8551 for the Engine API and 30303 TCP/UDP for P2P and discovery. Optional services add 9060 TCP/UDP for the built-in beacon node's P2P, 5052 for the Beacon API and 8555 for the MCP server; metrics use the port set by `--Metrics.ExposePort`. The light client uses 8545 for RPC and 9050 and 9051 for beacon P2P; its execution P2P port defaults to 30307, but the light client Docker image sets it to 30303, the same as a full node's P2P port. When it shares a host with a full node, change its RPC address with `--urls` and its execution P2P port with `--execution-port` (for example `-e execution-port=30307` in Docker). See [JSON-RPC server](interacting/json-rpc-server.md) and [Security](fundamentals/security.md).

## Does Nethermind compile EVM bytecode to native code at runtime?

No, Nethermind does not use a JIT: Nethermind has no EVM JIT and no bytecode-to-IL compiler in 2.3.0. Its interpreter dispatches opcodes with indirect tail calls through a function-pointer table, first released in 2.1.0. See [EVM](fundamentals/evm.md).

## Does Nethermind have an MCP server for AI agents?

Yes, Nethermind 2.3.0 includes an MCP server with 27 read-only tools, 3 resources and 6 prompts, served over Streamable HTTP at `http://127.0.0.1:8555/mcp` when you start the node with `--Mcp.Enabled true`. See [Node MCP server](ai/node-mcp.md).

## Can an AI agent send transactions through the Nethermind MCP server?

No, every MCP tool is read-only, and nothing the MCP server exposes can sign, submit or broadcast transactions. To limit what transactions the node's JSON-RPC accepts, use [SendPolicy](ai/send-policy.md). See [Node MCP server](ai/node-mcp.md).

## Can I use these docs with an AI assistant?

The [Use Nethermind with AI](ai/use-with-ai.md) page explains how to give these docs and a Nethermind node to an AI assistant.

## How do I configure Nethermind?

Nethermind reads settings from a built-in preset or JSON config file chosen with `--config`, then environment variables (`NETHERMIND_<CATEGORY>CONFIG_<KEY>`), then flags (`--<Category>.<Key> <value>`), with flags taking precedence. See [Configuration](fundamentals/configuration.md).

## Why does `--config configs/mainnet.json` fail in 2.3.0?

Nethermind 2.3.0 no longer ships the `configs/` directory, so `--config` takes a built-in name such as `mainnet` or a path to a complete config file. See [What's new in 2.3](get-started/whats-new-2.3.md).

## Can I downgrade from 2.3.0?

Not below 2.3.0 once the receipts migration has run, because 2.3.0 stores receipts in a new format. To keep the old format, set `--Receipt.StoreTxHashes false` before the first 2.3.0 start. See [What's new in 2.3](get-started/whats-new-2.3.md).

## Does Nethermind support Otterscan-style `ots_` methods?

Yes, the TraceStore plugin provides `ots_` methods such as `ots_searchTransactionsBefore` and `ots_traceTransaction`. They need two settings: the plugin is off by default (`--TraceStore.Enabled true`), and `Ots` is not in the default `JsonRpc.EnabledModules` list, so add it there too (for example `--JsonRpc.EnabledModules "[Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,Ots]"`). See [JSON-RPC server](interacting/json-rpc-server.md).

## How do I monitor Nethermind?

Turn on a local Prometheus endpoint at `http://127.0.0.1:9091/metrics` with `--Metrics.Enabled true --Metrics.ExposePort 9091 --Metrics.ExposeHost 127.0.0.1`, and health checks with `--HealthChecks.Enabled true` (served at `/health`). See [Metrics](monitoring/metrics/metrics.md) and [Health checks](monitoring/health-check.md).

## Can I extend Nethermind?

Yes, plugins implement `INethermindPlugin`, target `net11.0` and load from the `plugins` directory at startup. See [Plugins](developers/plugins/plugins.md).

## Is Nethermind open source?

Yes, Nethermind is licensed under LGPL-3.0-only and its source is on [GitHub](https://github.com/NethermindEth/nethermind). See [Nethermind at a glance](get-started/nethermind-at-a-glance.md).

## Where can I get help?

Ask in the Nethermind [Discord](https://discord.gg/GXJFaYk) or open an issue on [GitHub](https://github.com/NethermindEth/nethermind). See [Troubleshooting](troubleshooting/index.md).

_Last verified: Nethermind 2.3.0_

<!-- facts: GLANCE-0001, GLANCE-0005, GLANCE-0008, GLANCE-0011, GLANCE-0017, GLANCE-0019, GLANCE-0021, GLANCE-0016, BCN-0001, BCN-0086, OPS-0048, BCN-0104, BCN-0105, LC-0001, LC-0002, LC-0211, LC-0065, LC-0067, LC-0068, LC-0041, LC-0026, LC-0027, LC-0028, LC-0030, NET-0378, NET-0380, NET-0303, NET-0386, NET-0385, NET-0381, NET-0382, NET-0383, OPS-0020, OPS-0025, OPS-0027, OPS-0030, OPS-0032, OPS-0034, FLAT-0119, FLAT-0120, GLANCE-0014, OPS-0081, OPS-0090, FLAT-0116, FLAT-0097, OPS-0091, OPS-0097, OPS-0098, FLAT-0101, FLAT-0103, FLAT-0108, OPS-0012, OPS-0036, OPS-0037, OPS-0044, OPS-0045, BCN-0006, BCN-0007, BCN-0023, MCP-0105, OPS-0075, EVM-0045, EVM-0052, EVM-0053, EVM-0049, MCP-0028, MCP-0102, MCP-0104, MCP-0128, MCP-0069, MCP-0106, SP-0030, CFG-0523, CFG-0525, CLI-0001, NEW-W2Overview-0006, NEW-W2Overview-0003, MISC-0013, MISC-0111, MISC-0113, OPS-0056, OPS-0071, OPS-0064, OPS-0065, PLG-0001, PLG-0009, PLG-0026, BLK-0001, BLK-0021, BLK-0058, NET-0047, NEW-W1OpsValidators-0021, MET-0002, MET-0017, CLI-0533, CLI-0534, BLK-0064, NEW-W1GetStarted-0016, LC-0016, LC-0030, LC-0203, CFG-0211, CLI-0403, MISC-0082 -->
