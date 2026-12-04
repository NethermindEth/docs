---
title: Architecture
description: The main components of a Nethermind 2.3.0 node, how they start and connect, from the runner and plugins to the Engine API, sync, and databases.
sidebar_position: 0
---

Nethermind is an Ethereum execution client written in C# on .NET 11.
This page gives a map of the components inside one Nethermind process and how they fit together.
Each section links to the page that covers the component in depth.

## Component overview

```mermaid
flowchart TB
  cl["Consensus client<br/>(external)"] -->|"Engine API, port 8551"| engine
  users["Wallets, dapps, tools"] -->|"JSON-RPC, port 8545"| rpc
  peers["Execution-layer peers"] <-->|"P2P and discovery, port 30303"| net

  subgraph node["Nethermind process"]
    runner["Runner: config, plugins,<br/>startup steps"]
    engine["Engine API<br/>(Merge plugin)"]
    rpc["JSON-RPC server"]
    net["Networking and discovery"]
    sync["Synchronization"]
    txpool["Transaction pool"]
    proc["Block processing<br/>and EVM"]
    state["World state<br/>(flat state)"]
    beacon["Built-in beacon node<br/>(optional)"]
    db[("RocksDB databases")]
  end

  beacon -.->|"replaces the external<br/>consensus client"| engine
  engine --> proc
  rpc --> proc
  rpc --> txpool
  net --> sync
  net --> txpool
  sync --> proc
  txpool --> proc
  proc --> state
  state --> db
  sync --> db
```

## Runner and startup

The `nethermind` executable reads its configuration from command-line options, environment variables and a JSON configuration file, in that order of precedence, over built-in defaults.
See [Configuration](configuration.md).

It then loads plugins from the `plugins` directory, or from the directory given with `--plugins-dir`.
The node's services are composed in an Autofac dependency-injection container.
The core module registers the network, discovery, database, world state, flat state, prewarmer, JSON-RPC, block processing, block tree and key store modules.

Startup is a graph of steps.
Each step implements `IStep` with an `Execute(CancellationToken)` method and names the steps it depends on with a `[RunnerStepDependencies]` attribute.
Every step starts as soon as its dependencies finish, so independent steps run concurrently.
If a step that must initialize fails, startup stops; any other failing step logs a warning.

The executable can also run a single standalone command instead of the node, for example `nethermind import-flat-db`.
A command runs only its own step and the steps it depends on, then exits.

## Plugins

Consensus engines, the Engine API and several optional features ship as plugins.
The default `Plugin.PluginOrder` is `HealthChecks`, `Clique`, `Aura`, `Ethash`, `Optimism`, `Shutter`, `Taiko`, `AuRaMerge`, `Merge`, `Flashbots`, `MEV`, `Hive`.
At most one consensus plugin can be enabled at a time.
The MCP plugin registers 27 tools for AI agents.
See [Plugins](../developers/plugins/plugins.md) to write your own.

## Engine API

The consensus layer drives the node through the Engine API, which the `Merge` plugin implements.
The bundled mainnet configuration serves it at `http://localhost:8551`, with the `net`, `eth`, `subscribe`, `engine`, `web3` and `client` modules.
When terminal total difficulty is configured, startup exits with code `100` if no URL or IPC endpoint serves the `engine` module. The error begins `Engine module wasn't configured on any port or on the IPC socket.`
See [JSON-RPC server](../interacting/json-rpc-server.md) for the endpoint settings and [How Nethermind processes a block](block-processing.md) for what `engine_newPayload` does.

## Built-in beacon node

Nethermind 2.3.0 can run a built-in beacon node in the same process, so the node follows the chain without an external consensus client.
It is off by default (`BeaconChain.Enabled=false`) and supports Mainnet, Sepolia, Hoodi, Gnosis and Chiado.
It uses port `9060` for beacon P2P, and can serve the Beacon API on port `5052`.
It performs no validator duties: every `/eth/v1/validator/*` route returns HTTP 501.
With `BeaconChain.DisableOnExternalCl=true` (default), the first accepted standard `engine_newPayload*` or `engine_forkchoiceUpdated*` call from an external consensus client stops the built-in beacon node until the process restarts. Other Engine API calls and the witness-only extensions do not trigger this detection.
See [Built-in beacon node](../get-started/running-node/built-in-beacon-node.md).

The Nethermind light client is a different program (`Nethermind.LightClient`, version 1.0.2) and is not part of this process.
See [Light client](../light-client/index.md).

## JSON-RPC

The JSON-RPC server listens on `127.0.0.1:8545` by default.
Its default modules are `Eth`, `Subscribe`, `Trace`, `TxPool`, `Web3`, `Proof`, `Net`, `Parity`, `Health` and `Rpc`.
The 2.3.0 source declares 265 JSON-RPC methods across all modules.
See [JSON-RPC server](../interacting/json-rpc-server.md).

## Networking, sync and the transaction pool

The networking layer talks to other execution clients over P2P and discovery on port `30303`, with up to 50 active peers by default.
The synchronizer uses those peers to bring the node up to the chain head; see [Sync](sync.md).
A fresh node on the flat state backend needs snap sync when fast sync is on.

The transaction pool holds pending transactions received from peers and from JSON-RPC, up to 2,048 by default.
With the default prewarming mode, block processing also uses the pool between blocks to warm the state the next block is likely to read.

## Block processing and the EVM

Block processing executes each new block, checks its roots, and answers the consensus client.
It recovers senders in parallel, prewarms state, and runs transactions sequentially or, for Amsterdam blocks with a block access list, in parallel.
The EVM is an interpreter with tail-call dispatch.

- [How Nethermind processes a block](block-processing.md)
- [Parallel execution with block access lists](parallel-execution.md)
- [EVM](evm.md)

## State and databases

Since 2.0.0, fresh nodes keep the world state in the flat state backend by default.
State, blocks, headers, receipts, block access lists and other data live in separate RocksDB databases under the database path set by `Init.BaseDbPath`.

- [Flat state](flat-state.md)
- [Database](database.md)
- [State pruning](state-pruning.md) and [History pruning](history-pruning.md)

## Monitoring

Nethermind exports Prometheus metrics at `/metrics` and serves health checks through the `HealthChecks` plugin.
See [Metrics](../monitoring/metrics/metrics.md) and [Health check](../monitoring/health-check.md).

_Last verified: Nethermind 2.3.0_
<!-- facts: GLANCE-0011, GLANCE-0015, GLANCE-0016, GLANCE-0017, GLANCE-0018, CFG-0525, CFG-0520, PLG-0009, PLG-0010, PLG-0014, PLG-0017, PLG-0018, PLG-0019, PLG-0027, CLI-0795, CLI-0796, CLI-0824, BLK-0036, BLK-0039, BLK-0059, BLK-0065, BLK-0037, EVM-0052, FLAT-0097, FLAT-0113, FLAT-0073, FLAT-0076, FLAT-0077, FLAT-0079, FLAT-0080, OPS-0036, OPS-0037, OPS-0042, OPS-0044, OPS-0045, OPS-0046, OPS-0048, OPS-0055, OPS-0071, OPS-0113, OPS-0147, BCN-0001, BCN-0006, BCN-0020, BCN-0023, BCN-0088, BCN-0105, BCN-0111, BCN-0112, BCN-0114, RPC-0001, LC-0012, NEW-W2Engine-0006, NEW-W2Engine-0007, NEW-W2Engine-0024, exec:s1-help.txt -->
