---
title: Stateless execution
description: How StatelessExecutor validates witness-backed blocks and how trusted inputs differ from SSZ inputs.
sidebar_position: 2
---

`StatelessExecutor` executes a block using its witness rather than a local state database. It checks the execution result and receipts against the block being validated.

## Witness requirements

| Requirement                                                                           | Failure behavior                                   |
| ------------------------------------------------------------------------------------- | -------------------------------------------------- |
| The witness contains headers                                                          | Missing headers cause validation to return `false` |
| The final witness header is the parent, with a hash equal to the block's `ParentHash` | A mismatch returns `false`                         |
| The witness makes the parent state root available                                     | An unavailable root returns `false`                |
| The execution result and receipts match the block being validated                     | Failed validation returns `false`                  |

See the [executor implementation at 2.3.0](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Stateless.Executor/StatelessExecutor.cs).

## Select an input format

| Format                        | Producer and guest selection                                                                                    | Validation boundary                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| SSZ `StatelessInput` (`.ssz`) | The default guest build uses `GUEST_INPUT=Ssz`                                                                  | Includes the new-payload request envelope; trusted input omits this envelope           |
| Trusted input (`.nti`)        | Generate with `StatelessInputGen --trusted` on its `rpc` or `fixture` command; build with `GUEST_INPUT=Trusted` | Validates the block; the result root is the block hash, not a new-payload request root |

“Trusted” names the producer, Nethermind's own host, rather than permission to accept unvalidated data. The guest checks the transaction senders supplied with the input against their signatures and recovers them from signatures if that check fails. Block validation and execution also check hashes.

Trusted input has no Engine API envelope, so it does not check a separate list of blob versioned hashes against the block's transactions. Do not interpret its successful block-validation result as validation of that missing envelope.

Use [StatelessInputGen](../tools/stateless-input-gen.md) for input acquisition and conversion. See [zkVM guests](zkvm-guests.md) for the matching build selection.

## Capture trusted inputs in a node

The `TrustedInput` plugin exposes `trustedinput_getInput(block)`. Its JSON-RPC `result` is the input bytes encoded as a `0x`-prefixed hex string.

Enable both the plugin and its RPC namespace. `TrustedInput` is not in the default `JsonRpc.EnabledModules` list. This example adds it while retaining the default namespaces:

```bash
nethermind --config mainnet --JsonRpc.Enabled true \
  --TrustedInput.Enabled true \
  --JsonRpc.EnabledModules '[Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,TrustedInput]'
```

Once the node has a block to capture, request the latest block's input over its local RPC endpoint:

```bash
curl -sS -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"trustedinput_getInput","params":["latest"]}' \
  http://127.0.0.1:8545
```

On a cache miss, the node re-executes the requested block from its parent, generates the witness, encodes the input, and stores it. The node must still retain that parent's state to generate an uncached input. Concurrent requests for the same block hash share generation.

| Configuration key              | Default | Meaning                            |
| ------------------------------ | ------- | ---------------------------------- |
| `TrustedInput.Enabled`         | `false` | Enable the plugin                  |
| `TrustedInput.CacheSize`       | `64`    | Cache size; must be at least `1`   |
| `TrustedInput.OutputDirectory` | `null`  | Optional directory for input files |

When file output is configured, names follow `<blockNumber>-<blockHash without 0x>.nti`. Background capture allows at most one capture at a time; it skips capture while busy or stopping rather than blocking block processing. RPC requests can generate the skipped input on demand.

An unknown block or missing parent returns `ResourceNotFound`. Uncached genesis input cannot be generated and returns `InvalidInput`.

See the [configuration reference](../fundamentals/configuration.md) for configuration syntax.

_Last verified: Nethermind 2.3.0_

<!-- facts: ZK-0014, ZK-0015, ZK-0027, ZK-0028, ZK-0029, ZK-0030, ZK-0031, ZK-0032, ZK-0033, ZK-0034, ZK-0035, ZK-0036, ZK-0037, ZK-0038, ZK-0039, ZK-0041, ZK-0042, ZK-0043, ZK-0044, ZK-0050, CLI-0001, CLI-0402, CLI-0403, CLI-0758, RPC-0608, RPC-0655, PLG-0028, NEW-W3ZkTools-0003, NEW-W3ZkTools-0004, NEW-W3ZkTools-0005 -->
