---
title: System requirements
sidebar_position: 1
description: Platforms, runtime, Docker images, network ports, and storage settings to plan for before you install Nethermind 2.3.0.
---

This page lists what Nethermind 2.3.0 is built for and which ports and storage settings it uses. Check it before you [install Nethermind](installing-nethermind.md).

## Runtime

Nethermind 2.3.0 targets .NET 11 (`net11.0`) and is built with the .NET SDK 11.0.100.

The release packages are self-contained, single-file builds. They bundle the .NET runtime, so you don't need to install .NET to run them. The native operating system libraries that .NET depends on must still be present. You need the .NET SDK only to [build from source](../developers/building-from-source.md).

## Platforms

Release packages are built for these operating systems and architectures:

| Operating system | x64 | arm64 |
| ---------------- | :-: | :---: |
| Linux            | Yes |  Yes  |
| macOS            | Yes |  Yes  |
| Windows          | Yes |  Yes  |

The Launchpad PPA package is built for Ubuntu `jammy` and copied to `noble` and `resolute`. It is available for the `amd64` and `arm64` architectures.

## Docker images

The `nethermind/nethermind` images are published for `linux/amd64` and `linux/arm64`. There are two variants:

| Variant  | Tag                                 | Base image                                                 | Runs as                        |
| -------- | ----------------------------------- | ---------------------------------------------------------- | ------------------------------ |
| Standard | `2.3.0`, `latest`                   | `mcr.microsoft.com/dotnet/aspnet:11.0.0-resolute`          | `root`                         |
| Chiseled | `2.3.0-chiseled`, `latest-chiseled` | `mcr.microsoft.com/dotnet/aspnet:11.0.0-resolute-chiseled` | `app` user, UID 1654, GID 1654 |

The UID and GID of the `app` user come from the [.NET chiseled base image](https://github.com/dotnet/dotnet-docker/blob/8923201e30a4cabe722aee6236d045a38c7e414e/src/runtime-deps/11.0/resolute-chiseled/amd64/Dockerfile#L18-L25). Directories you mount into the chiseled container must be writable by UID 1654.

The standard image's entrypoint enables .NET GC large pages only when `DOTNET_GCLargePages` is unset or empty, 2 MB huge pages are available on the host, and the capped GC region is at least 18 GiB. The cap is 37.5% of available memory.

For tags and `docker run` examples, see [Docker container](installing-nethermind.md#docker-container). Run the container with `--init` (`init: true` in Docker Compose). Without it, the 2.3.0 container was observed to stay a zombie after shutdown, so `docker stop` could not finish.

## Network ports

| Port  | Protocol | Purpose                          | Open by default                 |
| ----- | -------- | -------------------------------- | ------------------------------- |
| 30303 | TCP      | P2P                              | Yes                             |
| 30303 | UDP      | Peer discovery                   | Yes                             |
| 8545  | TCP      | JSON-RPC over HTTP and WebSocket | When JSON-RPC is enabled        |
| 8551  | TCP      | Engine API (JWT-authenticated)   | In most presets (see the notes) |
| 9060  | TCP      | Built-in beacon node P2P         | No                              |
| 9060  | UDP      | Built-in beacon node discv5      | No                              |
| 5052  | TCP      | Built-in beacon node Beacon API  | No                              |

Notes:

- `JsonRpc.Enabled` defaults to `false`, but 80 of the 92 configuration presets set it to `true`, including `mainnet`, `sepolia`, and `hoodi`. Presets such as `energyweb`, `volta`, and `xdc` leave it off. JSON-RPC listens on `127.0.0.1` by default (`JsonRpc.Host`).
- `JsonRpc.EnginePort` has no default. The presets configure the Engine API on port 8551 themselves: `mainnet` and `sepolia` through `JsonRpc.AdditionalRpcUrls` (`http://localhost:8551`) and `hoodi` through `JsonRpc.EnginePort`. `JsonRpc.EngineHost` defaults to `127.0.0.1`. Some presets configure no Engine API, for example `energyweb`, `linea-mainnet`, and `xdc`.
- The beacon node ports open only when you set `--BeaconChain.Enabled true`. The Beacon API also needs `--BeaconApi.Enabled true` and listens on `127.0.0.1` by default. See [Built-in beacon node](running-node/built-in-beacon-node.md).
- Metrics have no default port. To expose them, set both `--Metrics.Enabled true` and `--Metrics.ExposePort <port>`. See [Metrics](../monitoring/metrics/metrics.md).

To change ports, see [Configuration](../fundamentals/configuration.md).

## Storage

These settings affect how much disk Nethermind uses:

- **Flat state.** `FlatDb.Enabled` defaults to `true`. With `FlatDb.Layout` set to `Auto`, a new flat database without flat history uses the `FlatInTrie` layout when less than 16 GiB of memory is available to .NET, and `Flat` otherwise. An existing flat database keeps its recorded layout, and a database with flat history uses `Flat`. See [Flat state](../fundamentals/flat-state.md).
- **Ancient barriers.** `Sync.AncientBodiesBarrier` and `Sync.AncientReceiptsBarrier` set the earliest block body and receipt that Nethermind downloads during fast sync. Both default to `0`. The `mainnet` preset sets both to block 24600000, the `sepolia` preset sets both to block 1450409, and the `gnosis` preset sets both to block 25349537. If history pruning sets a later cutoff block, Nethermind starts from that block instead.
- **History pruning.** `History.Pruning` defaults to `Disabled`. When `History.RetentionEpochs` is unset, the Mainnet minimum retention is 33024 epochs. See [History pruning](../fundamentals/history-pruning.md).
- **Archive presets.** The `mainnet_archive` preset sets `Pruning.Mode` to `None` and `FlatDb.HistoryEnabled` to `true`. Archive presets exist for 18 networks. See [Archive nodes](../fundamentals/archive-nodes.md).

## Hardware

Nethermind does not publish its own minimum hardware requirements for 2.3.0.

For guidance, use [EIP-7870: Hardware and Bandwidth Recommendations](https://eips.ethereum.org/EIPS/eip-7870), the Ethereum community's recommendation (fetched 2026-12-04). Its figures cover an execution client and a consensus client running together on the same machine:

| Node type | Storage   | Memory | CPU cores / threads | PassMark CPU rating | Bandwidth download / upload |
| --------- | --------- | ------ | ------------------- | ------------------- | --------------------------- |
| Full node | 4 TB NVMe | 32 GB  | 4c / 8t             | ~1000 ST / 3000 MT  | 50 Mbps / 15 Mbps           |
| Attester  | 4 TB NVMe | 64 GB  | 8c / 16t            | ~3500 ST / 25000 MT | 50 Mbps / 25 Mbps           |

EIP-7870 is a living document, so its figures can change. It notes that it may be possible to run a client with less than the recommended specifications.

### Reference machines for published results

Nethermind's published [performance results](../performance/results.mdx) come from ethPandaOps machines:

- Payload response times come from the ethPandaOps `utility` reference node: an AMD Ryzen 7 7700 (8 cores, 16 threads), 64 GB DDR5 memory, and two 954 GB NVMe drives in RAID.
- Sync runs of 2.3.0 on Sepolia and Hoodi reported an AMD Ryzen 7 7700 with 62 GiB of memory.

See [Methodology](../performance/methodology.md) for how these results are collected.

### Disk usage

Disk use depends on the network, the sync mode, and your pruning settings. As one data point, successful ethPandaOps sync runs of Nethermind 2.3.0 on Sepolia between 2026-12-02 and 2026-12-04 (UTC) ended with a median execution-client disk usage of 153.7 GiB. This figure is a snapshot right after sync, not a long-term sizing guide. See [Disk usage at the end of sync](../performance/results.mdx#disk-usage-at-the-end-of-sync).

To control disk growth, see [State pruning](../fundamentals/state-pruning.md) and [History pruning](../fundamentals/history-pruning.md).

_Last verified: Nethermind 2.3.0_

<!-- facts: OPS-0001, OPS-0003, NEW-W1GetStarted-0001, OPS-0025, OPS-0027, OPS-0028, OPS-0029, NEW-W1GetStarted-0004, OPS-0019, OPS-0020, OPS-0021, OPS-0005, OPS-0006, OPS-0007, OPS-0008, OPS-0009, OPS-0015, OPS-0016, OPS-0017, OPS-0044, OPS-0045, OPS-0036, OPS-0037, OPS-0038, OPS-0035, OPS-0049, OPS-0039, OPS-0040, OPS-0048, OPS-0050, NEW-W1GetStarted-0007, BCN-0006, BCN-0007, BCN-0021, BCN-0022, BCN-0023, BCN-0088, BCN-0001, OPS-0056, NEW-W3Interacting-0067, OPS-0057, MET-0017, CFG-0326, OPS-0103, OPS-0124, FLAT-0114, NEW-W2Engine-0001, NEW-W1GetStarted-0010, OPS-0100, OPS-0101, OPS-0102, OPS-0091, OPS-0092, OPS-0098, OPS-0130, OPS-0132, OPS-0135, NEW-W1GetStarted-0014, NEW-W1GetStarted-0015, NEW-W1GetStarted-0016, NEW-W4Perf-0001, NEW-W4Perf-0002, NEW-W4Perf-0008, PERF-0070, exec:rpc-examples/page-bugs.md -->
