---
title: Introduction and overview
sidebar_label: Introduction
sidebar_position: 0
description: What Nethermind is, the platforms it ships for, and where to start for a full node, the built-in beacon node, the light client, or AI agents.
---

Nethermind is an Ethereum execution client written in C# on .NET 11. This documentation covers Nethermind 2.3.0. The source code is on [GitHub](https://github.com/NethermindEth/nethermind) under the LGPL-3.0-only license.

Release packages are built for Linux, macOS, and Windows on x64 and arm64. Docker images are published for linux/amd64 and linux/arm64.

## Choose your path

| You want to                                         | Start here                                                   |
| --------------------------------------------------- | ------------------------------------------------------------ |
| Install Nethermind                                  | [Installing Nethermind](installing-nethermind.md)            |
| Run a full node with a consensus client you choose  | [Consensus clients](running-node/consensus-clients.md)       |
| Run a full node without a separate consensus client | [Built-in beacon node](running-node/built-in-beacon-node.md) |
| Run an L2 node                                      | [Layer 2 networks](running-node/l2-networks.md)              |
| Query Ethereum without running a full node          | [Light client](../light-client/index.md)                     |
| Give an AI agent access to your node                | [Node MCP server](../ai/node-mcp.md)                         |
| Move an existing Geth setup to Nethermind           | [Migrating from Geth](migrating-from-geth.md)                |

## Full node

A full node needs consensus-layer input to follow the chain. You have two options:

- **External consensus client.** Pair Nethermind with a consensus client of your choice over the Engine API. Validators need this setup. See [Consensus clients](running-node/consensus-clients.md).
- **Built-in beacon node.** Nethermind can follow the beacon chain itself when you set `--BeaconChain.Enabled true`. It is off by default, it performs no validator duties, and it supports Mainnet, Sepolia, Hoodi, Gnosis, and Chiado. See [Built-in beacon node](running-node/built-in-beacon-node.md).

Nethermind 2.3.0 ships 92 configuration presets (configuration files, not distinct networks), 74 of them non-archive. They cover Ethereum, Gnosis, and L2 networks such as OP Stack chains and Taiko. See [Supported networks](running-node/supported-networks.md).

## Light client

The Nethermind light client (version 1.0.2) is a separate program, `Nethermind.LightClient`. It serves 56 JSON-RPC methods and supports Mainnet, Hoodi, Sepolia, and Gnosis.

The light client trusts a starting checkpoint: a finalized beacon block root that you pass with `--checkpoint`, that it fetches from a checkpoint provider, or that it saved from that provider on an earlier run. From there, it follows the chain using sync committee signatures, checking each aggregate BLS signature:

- `latest` is the optimistic head. It can be reorganized.
- `finalized` needs signatures from at least two thirds of the sync committee and a verified finality proof. It is stable.

The light client gets execution data from peers on the Ethereum P2P network, never from an upstream JSON-RPC provider. It checks that data against the authenticated headers with proofs and root checks. Peers can withhold data, but forged results fail verification. See [Trust model](../light-client/trust-model.md) and [Light client](../light-client/index.md).

## AI agents

Nethermind includes a Model Context Protocol (MCP) server with 27 tools. It is off by default; set `--Mcp.Enabled true` to turn it on. See [Node MCP server](../ai/node-mcp.md) and [Send policy](../ai/send-policy.md).

## Next steps

- [System requirements](system-requirements.md)
- [Nethermind at a glance](nethermind-at-a-glance.md)
- [What's new in 2.3](whats-new-2.3.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: GLANCE-0001, GLANCE-0011, GLANCE-0019, GLANCE-0008, OPS-0025, OPS-0020, BCN-0105, GLANCE-0015, BCN-0001, GLANCE-0016, NET-0378, NET-0379, NET-0380, PLG-0014, NET-0299, NET-0303, GLANCE-0017, LC-0010, LC-0067, LC-0068, LC-0211, LC-0023, NEW-W2LightClient-0026, NEW-W2LightClient-0001, NEW-W2LightClient-0036, NEW-W2LightClient-0002, NEW-W2LightClient-0024, NEW-W2LightClient-0003, GLANCE-0018, CFG-0295 -->
