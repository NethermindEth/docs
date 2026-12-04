---
title: Running a node
sidebar_position: 0
description: Start Nethermind on a network preset with either the built-in beacon node or an external consensus client.
---

This guide shows how to start Nethermind 2.3.0 on a network.

:::info Before you begin

- [Install Nethermind](../installing-nethermind.md).
- Read the [security considerations](../../fundamentals/security.md) before you run Nethermind for critical operations.

:::

## Choose a network preset

Nethermind selects a network with a configuration preset. Pass the preset name with `-c` or `--config`:

```bash
nethermind -c mainnet
```

Nethermind 2.3.0 ships 92 configuration presets (configuration files, not distinct networks). Presets that end in `_archive`, such as `mainnet_archive`, run an archive node. For the full list, see [Supported networks](supported-networks.md).

If you don't pass `-c`, Nethermind reads the `NETHERMIND_CONFIG` environment variable. If that is unset too, it uses `mainnet`.

:::tip
Set `--data-dir` to an absolute path outside the Nethermind installation directory. Nethermind then places its relative database, log, and keystore paths there. See [Data directory](../installing-nethermind.md#data-directory).
:::

## Choose a consensus source

On Ethereum and Gnosis networks, Nethermind needs consensus-layer input. Pick one option:

- **Built-in beacon node.** Opt-in with `--BeaconChain.Enabled true`. It supports Mainnet, Sepolia, Hoodi, Gnosis, and Chiado. It performs no validator duties.
- **External consensus client.** Required for validators, and on proof-of-stake networks that the built-in beacon node doesn't support. It connects to Nethermind over the Engine API with a shared JWT secret.

For a side-by-side comparison, see [Consensus clients](consensus-clients.md#choose-a-consensus-source).

### Option 1: Built-in beacon node

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --BeaconChain.Enabled true
```

When the driver starts, Nethermind logs `Embedded beacon chain driver has been enabled and started`.

The built-in beacon node starts from a checkpoint. It trusts the checkpoint source you configure with `BeaconChain.CheckpointStateFile` or `BeaconChain.CheckpointSyncUrl`. If you set neither, it trusts the network's default checkpoint sync provider, for example `https://mainnet.checkpoint.sigp.io` on Mainnet. No independent root is checked unless you also set a weak subjectivity checkpoint. For these settings, see [Built-in beacon node](built-in-beacon-node.md).

### Option 2: External consensus client

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --JsonRpc.JwtSecretFile /path/to/jwt.hex
```

Then start your consensus client with the execution endpoint `http://localhost:8551` and the same JWT secret file. For the Engine API port, the JWT secret behaviour, and the client list, see [Consensus clients](consensus-clients.md).

## Run an archive node

To keep historical state, use the `_archive` variant of the preset:

```bash
nethermind \
  -c mainnet_archive \
  --data-dir /path/to/data \
  --JsonRpc.JwtSecretFile /path/to/jwt.hex
```

The `mainnet_archive` preset sets `Pruning.Mode` to `None` and `FlatDb.HistoryEnabled` to `true`. An archive node keeps historical state from where its sync starts: from genesis when it syncs from genesis, or from the sync pivot when it snap syncs. See [Archive nodes](../../fundamentals/archive-nodes.md).

## Other networks

- **Gnosis and Chiado** use the `gnosis` and `chiado` presets. Both serve the Engine API on port 8551, and the built-in beacon node supports both networks.
- **Energy Web and Volta** use the `energyweb` and `volta` presets. These AuRa presets configure no Engine API, so they run without a consensus client.
- **L2 networks** such as OP Stack chains and Taiko need an L2 consensus component. See [Layer 2 networks](l2-networks.md).

For every preset, see [Supported networks](supported-networks.md).

_Last verified: Nethermind 2.3.0_

<!-- facts: NET-0385, NET-0378, OPS-0135, CFG-0526, NEW-W1GetStarted-0009, OPS-0136, BCN-0001, GLANCE-0015, GLANCE-0016, BCN-0086, BCN-0104, BCN-0105, CLI-0035, BCN-0068, BCN-0081, BCN-0099, CLI-0420, OPS-0048, OPS-0130, OPS-0132, NEW-W2Engine-0005, OPS-0177, NET-0031, NET-0075, NEW-W1GetStarted-0007, NET-0047, NET-0323, PLG-0014, RPC-0640, RPC-0644 -->
