---
title: XDC Network
description: Run Nethermind 2.3.0 on XDC mainnet or the Apothem testnet with the xdc, xdc-testnet and xdc_archive presets, and know how sync and RPC differ.
sidebar_position: 6
---

Nethermind 2.3.0 can run a node on XDC Network mainnet and on the XDC Apothem testnet. XDC uses the XDPoS consensus engine, which Nethermind implements in its built-in XDC plugin. No consensus client is involved.

## Presets

| Preset        | Network         | Chain ID | Network ID | Seal engine | Node type |
| ------------- | --------------- | -------- | ---------- | ----------- | --------- |
| `xdc`         | XDC mainnet     | 50       | 50         | XDPoS       | Full      |
| `xdc_archive` | XDC mainnet     | 50       | 50         | XDPoS       | Archive   |
| `xdc-testnet` | Apothem testnet | 51       | 51         | XDPoS       | Full      |

The XDC plugin turns on automatically when the chainspec's seal engine is `XDPoS`. Nethermind also embeds a second plugin for XDC subnets, selected by the `XDPoSSubnet` seal engine. No preset ships for subnets.

## Start a node

XDC mainnet:

```bash
nethermind \
  -c xdc \
  --data-dir /path/to/data
```

Apothem testnet:

```bash
nethermind \
  -c xdc-testnet \
  --data-dir /path/to/data
```

The XDC presets set `Merge.Enabled` to `false` and configure no Engine API, so you don't need a JWT secret or a consensus client. The [built-in beacon node](built-in-beacon-node.md) does not support XDC.

## What the presets configure

Both full-node presets set:

| Setting                      | Value       |
| ---------------------------- | ----------- |
| `Sync.FastSync`              | `true`      |
| `Sync.SnapSync`              | `false`     |
| `FlatDb.Enabled`             | `false`     |
| `Init.StateDbKeyScheme`      | `Hash`      |
| `Discovery.DiscoveryVersion` | `V4`        |
| `Network.EnableEnrDiscovery` | `false`     |
| `Pruning.PruningBoundary`    | `4096`      |
| `TxPool.BlobsSupport`        | `Disabled`  |
| `Blocks.MinGasPrice`         | `0`         |
| `Blocks.TargetBlockGasLimit` | `420000000` |

`xdc` leaves `Sync.SnapSync` at its default, `false`; `xdc-testnet` sets it explicitly.

### Sync

XDC nodes use [fast sync](../../fundamentals/sync.md#fast-sync) from a fixed pivot. Snap sync is off, and the flat state backend is off.

| Preset        | `Sync.PivotNumber` | Ancient bodies and receipts barrier |
| ------------- | ------------------ | ----------------------------------- |
| `xdc`         | 108680000          | 80368000                            |
| `xdc_archive` | 80370001           | 80368000                            |
| `xdc-testnet` | 85380000           | 56828700                            |

The barriers set where body and receipt downloads stop. To download them from genesis, set both barriers to `0`; see [Ancient barriers](../../fundamentals/sync.md#ancient-barriers).

XDPoS validates headers against masternode snapshots taken at gap blocks, 450 blocks before each 900-block epoch switch. Fast sync never processes those blocks. Nethermind therefore waits until header sync has the pivot and the required gap-block headers, state-syncs those gap blocks before the pivot, and stores each one's masternode candidates as a consensus snapshot. The required gap blocks start at the gap block of the epoch switch at or below the pivot.

### Archive node

`xdc_archive` keeps historical state: it sets `Pruning.Mode` to `None`. It also sets `Receipt.TxLookupLimit` to `0` and stores its database under `nethermind_db/xdc_archive`. It uses the same ancient barriers as `xdc`, so it does not download bodies and receipts below block 80368000 unless you lower them. It does not set `Discovery.DiscoveryVersion`, `Pruning.PruningBoundary`, `Blocks.MinGasPrice` or `Blocks.TargetBlockGasLimit`.

```bash
nethermind \
  -c xdc_archive \
  --data-dir /path/to/data
```

### Networking

On XDC, Nethermind advertises only the `eth/100`, `eth/164` and `eth/165` capabilities, not the mainline `eth/68`. Each of them also carries the XDPoS 2.0 vote, timeout and sync-info messages. Nethermind disconnects peers that share none of these capabilities. Discovery uses Discv4 without ENR requests.

## JSON-RPC

JSON-RPC is off by default. Enable it and add the `Xdc` module to serve the `XDPoS_*` methods:

```bash
nethermind \
  -c xdc \
  --data-dir /path/to/data \
  --JsonRpc.Enabled true \
  --JsonRpc.EnabledModules "[Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,Xdc]"
```

The list above is the default module list plus `Xdc`. The module name is `Xdc` although the methods start with `XDPoS_`. The XDC plugin also adds XDC-specific `eth_*` methods, such as `eth_getBlockSignersByNumber` and `eth_getRewardByHash`. For every method, see the [xdc namespace](../../interacting/json-rpc-ns/xdc.md).

On XDC, a block number given as a plain string also accepts `committed`, an alias for `finalized`. Among the `XDPoS_*` methods, `XDPoS_getMasternodesByNumber`, `XDPoS_getV2BlockByNumber` and `XDPoS_getMissedRoundsInEpochByBlockNum` resolve it. The `eth_getLogs` and `eth_newFilter` bounds, `trace_filter`, and the `{"blockNumber": ...}` object form don't accept it.

## Limitations

- Snap sync and the flat state backend are off in every XDC preset.
- Blob transactions are disabled in the transaction pool.
- No built-in beacon node and no Engine API: XDPoS runs inside Nethermind.

_Last verified: Nethermind 2.3.0_

<!-- facts: NET-0345, NET-0346, NET-0347, NET-0349, NET-0350, NET-0351, NET-0352, NET-0353, NET-0354, NET-0355, RPC-0648, RPC-0614, RPC-0561, RPC-0269, RPC-0275, RPC-0307, CFG-0210, CFG-0211, CFG-0472, CLI-0001, BCN-0086, NEW-W1GetStarted-0007, NEW-W6Ops-0014, NEW-W6Ops-0015, NEW-W6Ops-0016, NEW-W6Ops-0017, NEW-W6Ops-0018, NEW-W6Ops-0019, NEW-W6Ops-0020, NEW-W6Ops-0021 -->
