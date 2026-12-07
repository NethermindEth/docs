---
title: Migrating from Geth
sidebar_position: 4
description: Replace a Geth execution client with Nethermind 2.3.0, either by syncing Nethermind alongside Geth first or by switching directly.
---

This guide shows how to replace Geth with Nethermind as the execution client of an existing node. Your consensus client stays in place.

You can migrate in two ways:

- [Sync Nethermind next to Geth](#option-1), then switch. The node stays online while Nethermind syncs, but the machine needs disk space for both clients.
- [Remove Geth, then sync Nethermind](#option-2). This needs no extra disk space, but the node is offline until Nethermind finishes syncing.

If you run validators or a public JSON-RPC service, use option 1.

## Nethermind options you'll need

| Setting                  | Nethermind option                                     | Default                                |
| ------------------------ | ----------------------------------------------------- | -------------------------------------- |
| Network                  | `-c`, `--config` with a preset name such as `mainnet` | `mainnet`                              |
| Data directory           | `--data-dir`                                          | Not set                                |
| JWT secret file          | `--JsonRpc.JwtSecretFile`                             | `jwt-secret` in the keystore directory |
| JSON-RPC port            | `--JsonRpc.Port`                                      | `8545`                                 |
| WebSocket port           | `--JsonRpc.WebSocketsPort`                            | `8545`                                 |
| Engine API host and port | `--JsonRpc.EngineHost`, `--JsonRpc.EnginePort`        | `127.0.0.1`; port set by preset        |
| P2P port                 | `--Network.P2PPort`                                   | `30303`                                |
| Discovery port           | `--Network.DiscoveryPort`                             | `30303`                                |

The `mainnet` preset serves the Engine API at `http://localhost:8551` through `JsonRpc.AdditionalRpcUrls`. To use another port, set `--JsonRpc.EnginePort`. Nethermind then serves the Engine API on that port and skips the preset's `AdditionalRpcUrls` Engine entry. Keep `EnginePort` different from `JsonRpc.Port`. For how Nethermind finds the default JWT secret, see [Consensus clients](running-node/consensus-clients.md#jwt-secret).

For all options, see [Configuration](../fundamentals/configuration.md).

## Option 1: Sync Nethermind next to Geth {#option-1}

1. [Install Nethermind](installing-nethermind.md).
2. Set up a second consensus client for Nethermind to sync with. You can use the [built-in beacon node](running-node/built-in-beacon-node.md) on Mainnet, Sepolia, Hoodi, Gnosis, and Chiado, or a separate [consensus client](running-node/consensus-clients.md). Give a separate consensus client its own data directory and ports.
3. Start Nethermind with its own data directory and ports that don't clash with Geth. For example:

   ```bash
   nethermind \
     -c mainnet \
     --data-dir /path/to/nethermind-data \
     --JsonRpc.Port 8645 \
     --JsonRpc.WebSocketsPort 8645 \
     --JsonRpc.EnginePort 8651 \
     --Network.P2PPort 30403 \
     --Network.DiscoveryPort 30403 \
     --BeaconChain.Enabled true
   ```

   This example uses the built-in beacon node. To use a separate consensus client instead, drop `--BeaconChain.Enabled true`, add `--JsonRpc.JwtSecretFile`, and point that client at port 8651.

4. Watch the sync with the [`eth_syncing`](../interacting/json-rpc-ns/eth.md#eth_syncing) JSON-RPC method or a [health check](../monitoring/health-check.md).
5. When Nethermind is synced, stop Geth and Nethermind.
6. Start Nethermind again with the ports Geth used and the JWT secret file your consensus client already uses:

   ```bash
   nethermind \
     -c mainnet \
     --data-dir /path/to/nethermind-data \
     --JsonRpc.JwtSecretFile /path/to/existing/jwt.hex
   ```

   Remove `--BeaconChain.Enabled true` here if you used it in step 3. Your existing consensus client now drives Nethermind.

7. Check the logs of Nethermind and the consensus client for errors, and confirm that Nethermind follows the chain.
8. Remove Geth, its data, and the temporary consensus client if you set one up.

## Option 2: Remove Geth, then sync Nethermind {#option-2}

1. Stop Geth and remove it with its data.
2. [Install Nethermind](installing-nethermind.md).
3. Start Nethermind with the ports Geth used and the JWT secret file your consensus client already uses:

   ```bash
   nethermind \
     -c mainnet \
     --data-dir /path/to/nethermind-data \
     --JsonRpc.JwtSecretFile /path/to/existing/jwt.hex
   ```

   If you don't reuse the same ports and JWT secret, reconfigure your consensus client to match Nethermind.

4. Check the logs of Nethermind and the consensus client for errors. Watch the sync with [`eth_syncing`](../interacting/json-rpc-ns/eth.md#eth_syncing) or a [health check](../monitoring/health-check.md).

Sync time depends on the network, the hardware, and the peers available.

_Last verified: Nethermind 2.3.0_

<!-- facts: NET-0385, CFG-0526, OPS-0136, CLI-0420, OPS-0043, OPS-0047, OPS-0051, CLI-0441, OPS-0037, CLI-0458, OPS-0038, CLI-0406, CLI-0407, OPS-0039, OPS-0040, CLI-0573, OPS-0044, CLI-0553, OPS-0045, OPS-0048, NEW-W1GetStarted-0006, GLANCE-0016, BCN-0001, CLI-0035, BCN-0020, BCN-0114, RPC-0367, OPS-0064, NEW-W1GetStarted-0007 -->
