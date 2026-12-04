---
title: Bootnode
description: Build the standalone discovery bootnode and configure protocols, identity, listeners, and Kademlia lookups.
sidebar_position: 7
---

Bootnode is a standalone discovery-only service supporting discv4 and discv5. It also exposes REST endpoints, JSON-RPC over `POST /rpc`, and Prometheus metrics.

## Build and inspect the command

Run from the root of the `2.3.0` source checkout, using the repository SDK. See [building from source](../developers/building-from-source.md).

```bash
dotnet build tools/Bootnode/Nethermind.Bootnode/Nethermind.Bootnode.csproj -c Release
dotnet run --project tools/Bootnode/Nethermind.Bootnode/Nethermind.Bootnode.csproj -c Release -- --help
```

## Identity and network options

| Option                            | Purpose                                       |
| --------------------------------- | --------------------------------------------- |
| `--data-dir`                      | Key and discovered-node persistence directory |
| `--discovery-port`                | UDP discovery port                            |
| `--addr`                          | UDP listen address                            |
| `--protocols`                     | Enable `v4`, `v5`, or `all`                   |
| `--local-ip`                      | Local address for the UDP socket              |
| `--external-ip`                   | Advertised external address                   |
| `--external-ip-v4`                | Advertised IPv4 address                       |
| `--external-ip-v6`                | Advertised IPv6 address                       |
| `--bootnode`, `--bootnodes`       | Seed enode or ENR values                      |
| `--use-default-discv5-bootnodes`  | Include embedded discv5 seeds                 |
| `--private-key`, `--nodekeyhex`   | Hex-encoded node private key                  |
| `--private-key-file`, `--nodekey` | Node private-key file                         |
| `--genkey`                        | Generate the node-key file and exit           |
| `--write-address`                 | Print the local enode and ENR at startup      |

## Discovery tuning and service options

| Option                    | Purpose                                               |
| ------------------------- | ----------------------------------------------------- |
| `--active-discovery`      | Continuous random Kademlia lookups                    |
| `--active-discovery-jobs` | Concurrent active-discovery jobs                      |
| `--bucket-size`           | Kademlia bucket size                                  |
| `--concurrency`           | Kademlia lookup concurrency                           |
| `--discovery-interval-ms` | Bootstrap and bucket-refresh interval in milliseconds |
| `--http-host`             | REST/JSON-RPC listen host                             |
| `--http-port`             | REST/JSON-RPC port                                    |
| `--metrics-host`          | Prometheus listen host                                |
| `--metrics-port`          | Prometheus port                                       |
| `--log-level`, `-l`       | Log level                                             |
| `--log-file`              | Optional log file                                     |

See the [Bootnode source guide at 2.3.0](https://github.com/NethermindEth/nethermind/blob/2.3.0/tools/Bootnode/README.md).

See the [developer tools index](index.md) for related tools.

_Last verified: Nethermind 2.3.0_

<!-- facts: TOOL-0001, TOOL-0002, TOOL-0003, TOOL-0004, TOOL-0005, TOOL-0006, TOOL-0007, TOOL-0008, TOOL-0009, TOOL-0010, TOOL-0011, TOOL-0012, TOOL-0013, TOOL-0014, TOOL-0015, TOOL-0016, TOOL-0017, TOOL-0018, TOOL-0019, TOOL-0020, TOOL-0021, TOOL-0022, TOOL-0023, TOOL-0024, TOOL-0025, TOOL-0026, TOOL-0027, TOOL-0191 -->
