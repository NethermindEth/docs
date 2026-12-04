---
title: SendBlobs
description: Generate blob transactions, send files as blobs, and manage test-account funding with SendBlobs.
sidebar_position: 3
---

SendBlobs submits generated blob transactions over JSON-RPC. Its `send` command sends a file as blobs, while `distribute` and `reclaim` manage funds across accounts. Use disposable test accounts and a test network.

## Build and inspect the command

Run from the root of the `2.3.0` source checkout, using the repository SDK. See [building from source](../developers/building-from-source.md).

```bash
dotnet build tools/SendBlobs/SendBlobs/SendBlobs.csproj -c Release
dotnet run --project tools/SendBlobs/SendBlobs/SendBlobs.csproj -c Release -- --help
```

## Generated-blob options

| Option               | Purpose                                               |
| -------------------- | ----------------------------------------------------- |
| `--rpcurl`           | Required JSON-RPC endpoint                            |
| `--bloboptions`      | Blob-generation specification, such as `10x1-2`       |
| `--privatekey`       | Signing key                                           |
| `--keyfile`          | File of signing keys                                  |
| `--receiveraddress`  | Required recipient address                            |
| `--maxfeeperblobgas` | Maximum blob-gas fee                                  |
| `--maxfeeperdatagas` | Older blob-fee option spelling                        |
| `--feemultiplier`    | Gas-fee multiplier; default `1`                       |
| `--maxpriorityfee`   | Priority fee per gas in wei, before `--feemultiplier` |
| `--wait`             | Wait for transaction inclusion                        |
| `--fork`             | Fork used for blob limits                             |
| `--seed`             | Random seed for generated blob contents               |

When `--maxpriorityfee` is omitted, the tool obtains it from `eth_maxPriorityFeePerGas`. `--feemultiplier` scales the priority fee, the maximum fee per gas, and the maximum fee per blob gas.

## Other commands

| Command      | Required options                                          | Other options                                                                   |
| ------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `send`       | `--file`, `--rpcurl`, `--privatekey`, `--receiveraddress` | `--maxfeeperblobgas`, `--feemultiplier`, `--maxpriorityfee`, `--wait`, `--fork` |
| `distribute` | `--rpcurl`, `--privatekey`, `--number`                    | `--keyfile`, `--maxpriorityfee`, `--maxfee`                                     |
| `reclaim`    | `--rpcurl`, `--receiveraddress`, `--keyfile`              | `--maxpriorityfee`, `--maxfee`                                                  |

For `distribute`, `--keyfile` names the file to write new keys to; for `reclaim`, it names the file to read keys from. Inspect each command before supplying keys:

```bash
dotnet run --project tools/SendBlobs/SendBlobs/SendBlobs.csproj -c Release -- send --help
dotnet run --project tools/SendBlobs/SendBlobs/SendBlobs.csproj -c Release -- distribute --help
dotnet run --project tools/SendBlobs/SendBlobs/SendBlobs.csproj -c Release -- reclaim --help
```

See the [developer tools index](index.md) for related tools.

_Last verified: Nethermind 2.3.0_

<!-- facts: TOOL-0139, TOOL-0140, TOOL-0141, TOOL-0142, TOOL-0143, TOOL-0144, TOOL-0145, TOOL-0146, TOOL-0147, TOOL-0148, TOOL-0149, TOOL-0150, TOOL-0151, TOOL-0152, TOOL-0153, TOOL-0154, TOOL-0155, TOOL-0156, TOOL-0157, TOOL-0158, TOOL-0159, TOOL-0160, TOOL-0161, TOOL-0162, TOOL-0163, TOOL-0164, TOOL-0165, TOOL-0166, TOOL-0167, TOOL-0168, TOOL-0169, TOOL-0170, TOOL-0171, TOOL-0172, TOOL-0194, TOOL-0191, NEW-W3ZkTools-0002 -->
