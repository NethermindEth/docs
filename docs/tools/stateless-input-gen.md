---
title: StatelessInputGen
description: Generate SSZ or trusted zkVM inputs from RPC data or fixtures and convert existing SSZ inputs.
sidebar_position: 6
---

StatelessInputGen creates SSZ stateless inputs (`.ssz`) or trusted inputs (`.nti`) for [zkVM guests](../zk/zkvm-guests.md). It accepts RPC data or test fixtures and can convert existing SSZ inputs.

## Build and inspect the command

Run from the root of the `2.3.0` source checkout, using the repository SDK. See [building from source](../developers/building-from-source.md).

```bash
dotnet build tools/StatelessInputGen/StatelessInputGen.csproj -c Release
dotnet run --project tools/StatelessInputGen/StatelessInputGen.csproj -c Release -- --help
```

## Commands

| Command   | Input                                          | Output selection                       |
| --------- | ---------------------------------------------- | -------------------------------------- |
| `rpc`     | `--url` and `--block`; optional `--beacon-url` | SSZ, or trusted input with `--trusted` |
| `fixture` | `--source` fixture file or directory           | SSZ, or trusted input with `--trusted` |
| `convert` | `--source` SSZ file or directory               | Trusted input                          |

RPC acquisition calls `debug_getRawBlock`, `debug_executionWitness`, and `eth_chainId`. With `--beacon-url`, it fetches missing execution requests only when the header's `requestsHash` is non-empty, and never for Amsterdam blocks. The beacon response must match the execution block hash and contain requests matching `requestsHash`. An unusable or unreachable response falls back to local replay unless the caller cancels.

Encoding replays the block locally only if execution requests are still needed or the fork uses block access lists and the block's access list is missing. Amsterdam skips the beacon fetch because replay also recovers its access list.

The node at `--url` must serve the `Debug` namespace, which is not enabled by default. Add `Debug` to its `JsonRpc.EnabledModules` list, keeping the other namespaces you need; see [JSON-RPC namespaces](../interacting/json-rpc-server.md#namespaces). The node must also retain the requested block and its parent's state so it can generate the execution witness.

SSZ encoding accepts the fork names `Cancun`, `Prague`, `Osaka`, `BPO1`, `BPO2`, and `Amsterdam`; it rejects unsupported fork names.

## Options

| Option           | Commands             | Meaning                                                  |
| ---------------- | -------------------- | -------------------------------------------------------- |
| `--url`          | `rpc`                | JSON-RPC endpoint; default `http://localhost:8545`       |
| `--beacon-url`   | `rpc`                | Optional beacon REST endpoint                            |
| `--block`, `-b`  | `rpc`                | Block number or tag; default `latest`                    |
| `--source`, `-s` | `fixture`, `convert` | Source file or directory; default current directory      |
| `--output`, `-o` | All                  | Output directory; default current directory              |
| `--trusted`      | `rpc`, `fixture`     | Write `.nti` for a guest built with `GuestInput=Trusted` |
| `--no-zisk`      | All                  | Omit the ZisK input frame                                |

Inspect the subcommand you intend to use:

```bash
dotnet run --project tools/StatelessInputGen/StatelessInputGen.csproj -c Release -- rpc --help
dotnet run --project tools/StatelessInputGen/StatelessInputGen.csproj -c Release -- fixture --help
dotnet run --project tools/StatelessInputGen/StatelessInputGen.csproj -c Release -- convert --help
```

Match the input format to the guest build. See [stateless execution](../zk/stateless-execution.md) for the trusted-input validation boundary and [zkVM guests](../zk/zkvm-guests.md) for fixture framing.

See the [developer tools index](index.md) for related tools.

_Last verified: Nethermind 2.3.0_

<!-- facts: TOOL-0173, TOOL-0174, TOOL-0175, TOOL-0176, TOOL-0177, TOOL-0178, TOOL-0179, TOOL-0180, TOOL-0181, TOOL-0182, ZK-0045, ZK-0046, ZK-0047, ZK-0048, ZK-0049, ZK-0050, ZK-0051, ZK-0052, ZK-0053, ZK-0054, TOOL-0191, NEW-W3ZkTools-0001, RPC-0608, PLG-0028, NEW-W3ZkTools-0005 -->
