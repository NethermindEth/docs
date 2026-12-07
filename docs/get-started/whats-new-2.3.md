---
title: What's new in Nethermind 2.3
description: Changes in Nethermind 2.3.0, published 2026-12-02 - Hoodi Amsterdam schedule, built-in beacon node, MCP server, .NET 11 and behavior changes.
sidebar_position: 5
---

Nethermind 2.3.0 was published on 2026-12-02. This page lists the changes in 2.3.0 that affect operators and integrators, each with a link to the page that covers it. The full list is in the [2.3.0 release notes](https://github.com/NethermindEth/nethermind/releases/tag/2.3.0).

:::warning Hoodi operators
Upgrade Hoodi nodes to 2.3.0 before 15 December 2026 at 19:12:24 UTC (epoch 143,616). Hoodi activates Glamsterdam at that time: Amsterdam on the execution layer and Gloas on the consensus layer. If you run a separate consensus client, it must support the fork too. This schedule does not apply to Ethereum mainnet.
:::

## Network upgrades

### Hoodi Amsterdam schedule

The Hoodi chainspec shipped in 2.3.0 sets `amsterdamTime` to `1797361944` (2026-12-15 19:12:24 UTC). Sepolia's chainspec schedules Amsterdam at 2026-10-06 13:53:36 UTC, and Ethereum mainnet has no Amsterdam time in 2.3.0. Amsterdam enables EIP-7928 block-level access lists, which Nethermind uses for [parallel execution](../fundamentals/parallel-execution.md).

## New features

### Built-in beacon node

A full node can now follow Mainnet, Sepolia, Hoodi, Gnosis or Chiado without a separate consensus client. The built-in beacon node runs inside the Nethermind process, checkpoint-syncs, and does not attest. The release notes label it experimental. It is off by default; turn it on with `--BeaconChain.Enabled true`, and add `--BeaconApi.Enabled true` for the Beacon API on port 5052. When an external consensus client connects, it stands down until restart (`BeaconChain.DisableOnExternalCl` is `true`). Validator endpoints return HTTP 501, so validators still need a consensus client. See [Built-in beacon node](running-node/built-in-beacon-node.md).

The built-in beacon node is not the [Nethermind light client](../light-client/index.md), which is a separate product.

### Read-only MCP server

`--Mcp.Enabled true` starts a Model Context Protocol server with 27 read-only tools at `http://127.0.0.1:8555/mcp`. None of its tools can sign or submit transactions. See [Node MCP server](../ai/node-mcp.md).

### New RPC modules

The `overlay` module re-runs history with modified code, and the `ots` module serves block-explorer account history. See the [overlay namespace](../interacting/json-rpc-ns/overlay.md) and the [JSON-RPC server](../interacting/json-rpc-server.md).

### Online migration to flat state

A node with existing trie state can migrate to the flat database while it runs (`--FlatDb.MigrateFromPruningTrieState true`, with `FlatDb.ImportFromPruningTrieState` left at `false`). The migration starts only when the flat database holds no state, and startup refuses it together with `FlatDb.HistoryEnabled`, a `PreimageFlat` or `PreimageFlatV1` layout, or leftover flat data. See [Flat state](../fundamentals/flat-state.md).

### Windows on ARM64

Release packages now include `windows-arm64`, alongside Linux and macOS on x64 and arm64. See [Installing Nethermind](installing-nethermind.md).

### zkVM guests

2.3.0 adds a ZKsync Airbender guest and trusted-input guests. See [zkVM guests](../zk/zkvm-guests.md) and [Stateless execution](../zk/stateless-execution.md).

## Breaking changes

### .NET 11

Nethermind now targets `net11.0`. Docker images use `aspnet:11.0.0-resolute`, building from source needs the .NET 11 SDK, and plugins must be retargeted to `net11.0` and rebuilt. See [Plugins](../developers/plugins/plugins.md).

### New receipts format

After sync, a one-time background migration adds transaction hashes to stored receipts. You cannot downgrade below 2.3.0 after it runs. To keep the old format, set `--Receipt.StoreTxHashes false` before the first 2.3.0 start.

### Configuration files are built in

The `configs/` directory is no longer shipped; the built-in configurations are embedded in the binary. `--config` takes a built-in name such as `hoodi` or a path to a complete config file, which is not layered on a built-in. A file at the given path is checked first, so `--config /nethermind/configs/hoodi.json`, `--config configs/hoodi.json` and `--config hoodi.cfg` exit with code 1 and suggest the built-in name only when no file exists there. Editing or mounting the old `configs/mainnet.json` beside the binary does not change `--config mainnet`; Nethermind logs a warning and ignores it, so select a custom file with `--config /path/to/file.json`. See [Configuration](../fundamentals/configuration.md).

### SIGTERM exit code

A node stopped with SIGTERM now exits with code 143. 2.2.2 exited with 130, the SIGINT code. Update service managers or scripts that check the exit code.

### JSON-RPC limits behind a proxy

Per-client JSON-RPC response limits key clients by address. Behind a reverse proxy or a Docker bridge, set `JsonRpc.TrustedProxyNetworks` (an IPv4 CIDR list, default `[]`) to the proxy network. For connections from those networks, and always from loopback, Nethermind uses the right-most `X-Forwarded-For` address that is not a trusted proxy, so the proxy must append its caller's address. Otherwise the proxy address is used and all clients behind it count as one. Aborted responses are counted by the `nethermind_json_rpc_http_unsent_limit_aborts` metric (label `limit`). See [JSON-RPC server](../interacting/json-rpc-server.md).

## RPC behavior changes

### Struct-log tracing

For tools that expect Geth-compatible tracer output, a failing step in `debug_trace*` struct logs now reports the Geth-compatible error string with `gasCost` 0 (`REVERT` keeps its cost), and no extra step follows `INVALID`. For example, a stack overflow now reports `stack limit reached 1024 (1023)` instead of `StackOverflow`. See the [debug namespace](../interacting/json-rpc-ns/debug.md).

### `debug_getConfigValue`

`debug_getConfigValue(category, name)` resolves both short and full category names. See the [debug namespace](../interacting/json-rpc-ns/debug.md).

### Log index

`logIndex_blockNumbers` returns an error when the log index is disabled, when it has no usable range (nothing indexed yet, or stopped at an unrevertable reorg), when the filter has no address or topic, when `fromBlock` or `toBlock` is not found, and when the result would exceed `JsonRpc.MaxLogsPerResponse` block numbers (default 20000; `0` lifts the limit). See the [logIndex namespace](../interacting/json-rpc-ns/logindex.md).

## Networking

An incoming peer is accepted only after its Hello message.

## Performance

Per-version public measurements are on the [Performance](../performance/index.mdx) pages, each with its hardware, date and method. No 2.3.0 mainnet sync cohort or 2.3.0 release-build Lab record exists yet.

## Related pages

- [Nethermind at a glance](nethermind-at-a-glance.md)
- [Features](features.md)
- [FAQ](../faq.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: GLANCE-0005, NEW-W2Overview-0001, NET-0375, BLK-0063, BLK-0062, BLK-0064, BLK-0058, NEW-W2Overview-0004, GLANCE-0016, BCN-0001, BCN-0021, BCN-0023, BCN-0020, BCN-0114, BCN-0104, BCN-0105, NEW-W2Overview-0005, MCP-0028, MCP-0102, MCP-0105, MCP-0106, NEW-W2Overview-0014, FLAT-0101, FLAT-0103, NEW-W2Overview-0007, OPS-0025, NEW-W2Overview-0015, NEW-W2Overview-0002, OPS-0003, OPS-0005, NEW-W2Overview-0003, NEW-W2Overview-0006, CLI-0001, OPS-0161, NEW-W2Overview-0009, NEW-W2Overview-0008, CFG-0264, MET-0283, MET-0284, NEW-W2Overview-0010, NEW-W2Overview-0011, RPC-0105, RPC-0106, NEW-W2Overview-0012, RPC-0379, NEW-W2Overview-0013, NEW-W2Overview-0021, CFG-0527 -->
