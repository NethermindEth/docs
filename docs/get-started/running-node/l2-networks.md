---
title: Layer 2 networks
sidebar_position: 2
description: Run Nethermind 2.3.0 as the execution client of an OP Stack or Taiko network, and find the L2 presets it ships.
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Nethermind 2.3.0 ships presets for several Layer 2 (L2) networks. This page shows how to run the OP Stack and Taiko presets. For the full preset list, see [Supported networks](supported-networks.md).

:::info Before you begin

- An L2 node needs access to a node of its Layer 1 (L1) network, either your own or an RPC provider. If you run the L1 node with Nethermind too, use a separate Nethermind instance for it.
- If the L1 and L2 instances run on the same machine, give them different ports and data directories.

:::

## L2 presets in 2.3.0

| Family   | Presets                                                                                                                   | Notes                                         |
| -------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| OP Stack | 50 non-archive presets, including `op-mainnet`, `op-sepolia`, `worldchain-mainnet`, `unichain-mainnet`, and `ink-mainnet` | Use the Optimism plugin                       |
| Taiko    | `taiko-alethia`, `taiko-hoodi`, `surge-hoodi`                                                                             | Use the Taiko plugin                          |
| Linea    | `linea-mainnet`, `linea-sepolia`                                                                                          | Clique chainspec; no Engine API in the preset |

Nethermind enables the Optimism plugin when the preset's chainspec uses the Optimism seal engine, and the Taiko plugin when it uses the Taiko seal engine.

:::note Base
Nethermind has shipped no Base presets since version 1.39.0. Version 1.38.0 was the last to include them.
:::

## OP Stack

An OP Stack node has two parts: a rollup node, which plays the role of a consensus client, and an execution client such as Nethermind. You can pair Nethermind with `op-node` or, experimentally, use the rollup node built into Nethermind.

The OP Stack presets serve the Engine API on port 8551. For example, the `op-mainnet` preset sets `JsonRpc.EnginePort` to `8551` and `Optimism.SequencerUrl` to `https://mainnet-sequencer.optimism.io`.

### Run Nethermind with op-node

<Tabs groupId="network">
<TabItem value="op-mainnet" label="OP Mainnet">

```bash
nethermind \
  -c op-mainnet \
  --data-dir /path/to/data \
  --JsonRpc.JwtSecretFile /path/to/jwt.hex
```

The `op-mainnet` preset uses chain ID 10.

</TabItem>
<TabItem value="op-sepolia" label="OP Sepolia">

```bash
nethermind \
  -c op-sepolia \
  --data-dir /path/to/data \
  --JsonRpc.JwtSecretFile /path/to/jwt.hex
```

The `op-sepolia` preset uses chain ID 11155420.

</TabItem>
</Tabs>

Then start `op-node` with:

- the L2 Engine API endpoint `http://localhost:8551`,
- the same JWT secret file,
- your L1 execution RPC and L1 Beacon API endpoints.

For `op-node` options, see the [Optimism node operator documentation](https://docs.optimism.io/builders/node-operators/rollup-node).

### Built-in rollup node (experimental)

Nethermind 2.3.0 also contains a built-in OP Stack rollup node. It is off by default (`Optimism.ClEnabled` is `false`), and its options are hidden from the generated configuration reference. Treat it as experimental.

```bash
nethermind \
  -c op-mainnet \
  --data-dir /path/to/data \
  --Optimism.ClEnabled true \
  --Optimism.L1EthApiEndpoint <L1 execution RPC URL> \
  --Optimism.L1BeaconApiEndpoint <L1 Beacon API URL>
```

The built-in rollup node uses `Optimism.ClP2PPort` for its P2P traffic.

## Taiko

A Taiko node pairs [taiko-client](https://github.com/taikoxyz/taiko-mono/tree/main/packages/taiko-client#readme), which drives the chain, with an execution client such as Nethermind. The Taiko presets serve the Engine API on port 8551.

<Tabs groupId="network">
<TabItem value="taiko-alethia" label="Taiko Alethia">

```bash
nethermind \
  -c taiko-alethia \
  --data-dir /path/to/data \
  --JsonRpc.JwtSecretFile /path/to/jwt.hex
```

Taiko Alethia uses chain ID 167000. For taiko-client settings, see [Run a node for Taiko Alethia](https://docs.taiko.xyz/guides/node-operators/run-a-node-for-taiko-alethia/).

</TabItem>
<TabItem value="taiko-hoodi" label="Taiko Hoodi">

```bash
nethermind \
  -c taiko-hoodi \
  --data-dir /path/to/data \
  --JsonRpc.JwtSecretFile /path/to/jwt.hex
```

Taiko Hoodi uses chain ID 167013. For taiko-client settings, see [Run a node for Taiko Hoodi](https://docs.taiko.xyz/guides/node-operators/run-a-node-for-taiko-hoodi/).

</TabItem>
</Tabs>

Point taiko-client at the Nethermind Engine API (`http://localhost:8551`) and JSON-RPC port (8545), and give it the same JWT secret file.

## See also

- [Supported networks](supported-networks.md)
- [Consensus clients](consensus-clients.md#engine-api-and-jwt-secret)
- [Configuration](../../fundamentals/configuration.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: NET-0380, NET-0379, NET-0183, NET-0191, NET-0331, NET-0315, NET-0095, NET-0299, NET-0303, NET-0291, NET-0119, NET-0127, NEW-W1GetStarted-0007, PLG-0014, RPC-0640, RPC-0644, NET-0381, NET-0382, NET-0383, NEW-W1GetStarted-0012, CLI-0592, CLI-0420, NET-0181, NET-0189, RPC-0643, NEW-W1GetStarted-0008, CLI-0587, CLI-0590, CLI-0591, CLI-0589, NET-0297, NET-0301, OPS-0037 -->
