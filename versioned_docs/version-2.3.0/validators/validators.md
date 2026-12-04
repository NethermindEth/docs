---
title: Validators
description: Pair Nethermind with an external consensus and validator client, and review execution-layer settings for block production.
sidebar_position: 0
---

Ethereum validators need Nethermind as the execution client, an external consensus client, and a validator client.
Connect the consensus client to Nethermind's authenticated Engine API; connect the validator client to that consensus client's validator API.

:::warning
The built-in beacon node cannot serve validators in Nethermind 2.3.0. It is non-attesting, performs no validator duties, and returns HTTP 501 for `/eth/v1/validator/*`.
Use an external consensus client for staking, not the [built-in beacon node](../get-started/running-node/built-in-beacon-node.md).
:::

## Connect the validator stack

| Component                 | Responsibility                                    | Next step                                                                                 |
| ------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Nethermind                | Execute transactions and build execution payloads | Select the correct network preset                                                         |
| External consensus client | Drive the execution client over the Engine API    | Follow [consensus-client configuration](../get-started/running-node/consensus-clients.md) |
| Validator client          | Perform validator duties                          | Follow your consensus client's validator setup instructions                               |

Use the same JWT secret for the external consensus client and Nethermind. Set Nethermind's path with `JsonRpc.JwtSecretFile`.
The `mainnet` preset exposes an Engine endpoint at `http://localhost:8551`; the ordinary JSON-RPC port defaults to `8545`.
Do not substitute the wallet-facing port for the Engine endpoint.

Choose hardware using the [system requirements](../get-started/system-requirements.md), and review the [security guidance](../fundamentals/security.md) before importing keys.
For the staking workflow, use the [Ethereum validator checklist](https://launchpad.ethereum.org/en/checklist).

## Execution-layer settings

These settings control execution block production, not validator-key management.
Configure the fee recipient in your consensus or validator client: Nethermind uses the `suggestedFeeRecipient` supplied in Engine payload attributes.

| Setting                           | Default             | Purpose                                                                                                             |
| --------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `Mining.Enabled`                  | `false`             | Controls block production; this is the current setting for authority-chain sealing, not the removed `Init.IsMining` |
| `Blocks.MinGasPrice`              | `1` wei             | Minimum priority fee accepted by the block producer, or minimum gas price before London                             |
| `Blocks.ExtraData`                | `Nethermind v2.3.0` | Block-header extra data, up to 32 UTF-8 bytes; longer values fail startup                                           |
| `Blocks.BlockProductionTimeoutMs` | `4000`              | Block-production timeout in milliseconds                                                                            |
| `Blocks.PreWarming`               | `BlockAndMempool`   | State prewarming; alternatives are `None` and `Block`                                                               |
| `Blocks.BlockProductionBlobLimit` | `null`              | Optional cap on the number of blobs included during block production                                                |

The runner sets the versioned extra-data default at startup. The configuration metadata's shorter `Nethermind` value is not the effective runner default.
See the [configuration reference](../fundamentals/configuration.md) before changing production settings.

## Builder relays and Engine latency

| Setting                        | Default | Scope                                                             |
| ------------------------------ | ------- | ----------------------------------------------------------------- |
| `Merge.BuilderRelayUrl`        | `null`  | Sends built blocks to the specified builder relay when configured |
| `Merge.PrioritizeBlockLatency` | `true`  | Disables garbage collection during Engine API calls               |
| `Merge.SweepMemory`            | `Gen1`  | Selects the GC mode between Engine API calls                      |
| `Merge.CompactMemory`          | `No`    | Selects the compaction mode for ordinary post-block collections   |

Treat `Merge.BuilderRelayUrl` as an execution-side builder setting, not as a replacement for your consensus client's relay configuration.
Consult your consensus-client documentation when configuring MEV-Boost.
For Nethermind timing results and measurement boundaries, see [performance](../performance/index.mdx).

## Other validator configurations

For Gnosis staking, follow the [Gnosis node documentation](https://docs.gnosischain.com/node) and use an external consensus and validator client.
Nethermind 2.3.0 also includes opt-in [Shutter block production](shutter.md).

Authority-chain operators should use the [AuRa guide](aura.md).
For execution-side signing through Clef, see [external signers](external-signer.md); that integration does not replace an Ethereum validator client.

_Last verified: Nethermind 2.3.0_
<!-- facts: BCN-0104, BCN-0105, OPS-0037, OPS-0043, OPS-0048, OPS-0054, OPS-0172, OPS-0174, OPS-0175, OPS-0176, CFG-0039, CFG-0041, CFG-0310, CFG-0313, CFG-0317, CFG-0318, BLK-0001, BLK-0035, NEW-W1OpsValidators-0009, NEW-W1OpsValidators-0013, NEW-W1OpsValidators-0014, NEW-W1OpsValidators-0015, NEW-W1OpsValidators-0016 -->
