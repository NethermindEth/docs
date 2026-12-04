---
title: Portfolio viewer
description: Enable Nethermind's built-in portfolio UI and understand sibling-node discovery, token detection, HTTP routes, and limits.
sidebar_position: 5
---

PortfolioViewer serves a balances and NFT interface at `/portfolio` on the JSON-RPC HTTP endpoint. It is off by default.

## Open the viewer

Enable the plugin and JSON-RPC in your node launch:

```bash
nethermind \
  --JsonRpc.Enabled true \
  --PortfolioViewer.Enabled true
```

With the default JSON-RPC host and port, open `http://127.0.0.1:8545/portfolio`. If you changed either setting, use that endpoint's address instead.

The viewer returns HTTP **404** for its routes on authenticated Engine API ports and on local ports absent from the JSON-RPC URL collection. Use an unauthenticated JSON-RPC HTTP endpoint, not the Engine API endpoint. See [JSON-RPC server](../interacting/json-rpc-server.md) for endpoint configuration.

## Configuration

| Key                                 | Default                         | Purpose                                                                                |
| ----------------------------------- | ------------------------------- | -------------------------------------------------------------------------------------- |
| `PortfolioViewer.Enabled`           | `false`                         | Serve the viewer and its HTTP endpoints.                                               |
| `PortfolioViewer.SiblingProbePorts` | `8545,8546,8547,8548,8549,8550` | Comma-separated localhost ports to probe for sibling Nethermind nodes on other chains. |

Sibling discovery supports the multi-chain view. Change `SiblingProbePorts` when your local nodes use different ports; it is a discovery list, not a set of new listeners.

## Token detection and retained history

Automatic detection reads the node's own transaction logs. It looks for `Transfer` events with the account as sender or receiver, and ERC-1155 `TransferSingle` and `TransferBatch` events with the account as receiver.

The scanner classifies matching `Transfer` logs with exactly **3 topics** as ERC-20. It classifies other matching `Transfer` logs and all matching ERC-1155 logs as NFTs; this is the scanner's classification rule, not a contract-standard validation step.

Detection can only scan retained history. Its lower boundary is the history pruner's `OldestUnreclaimedBlockNumber` when a history pruner exists, otherwise the block finder's lowest block. Do not treat automatic detection as a complete record of holdings across pruned history.

The cache lives in `portfolio-viewer-detection.json` under `Init.BaseDbPath`, keyed by chain ID and lower-cased account address. It keeps up to **10,000 cached accounts**, evicting by last update, and caps each account's ERC-20 list and NFT list at **2,000 contracts each**. These are cache limits, not a promise that detection finds that many contracts.

## HTTP endpoints and RPC forwarding

| Method                  | Path                                   | Purpose                                                       |
| ----------------------- | -------------------------------------- | ------------------------------------------------------------- |
| `GET`                   | `/portfolio`                           | Serve the embedded viewer page.                               |
| `GET`                   | `/portfolio-nodes`                     | List discovered sibling nodes.                                |
| `POST`                  | `/portfolio-rpc/<sibling-port>`        | Forward allowed JSON-RPC requests to a discovered sibling.    |
| `POST`                  | `/portfolio-detect-rpc/<sibling-port>` | Forward an account-detection request to a discovered sibling. |
| `GET`, `POST`, `DELETE` | `/portfolio-detect`                    | Read, request, or clear account detection data.               |
| `GET`                   | `/portfolio-ipfs/...`                  | Read through the local IPFS gateway.                          |
| `POST`                  | `/portfolio-ipfs-pin/...`              | Pin through the local IPFS API.                               |
| `DELETE`                | `/portfolio-ipfs-pin`                  | Unpin all.                                                    |

Both forwarding routes require a port suffix belonging to a discovered sibling. A bare prefix, an unparseable port, or an unknown sibling port returns HTTP **404**.

For `DELETE /portfolio-detect`, providing an address and valid `chainId` removes that account's cache entry; otherwise the request clears the entire detection cache.

The sibling JSON-RPC proxy allows only these methods:

| Method                 | Method           |
| ---------------------- | ---------------- |
| `eth_blockNumber`      | `eth_call`       |
| `eth_chainId`          | `eth_getBalance` |
| `eth_getBlockByNumber` | `eth_getCode`    |
| `eth_getLogs`          | `eth_syncing`    |

These are existing `eth_*` methods, not a `portfolio_*` JSON-RPC namespace.

## Origin checks and local IPFS

The proxy routes, detection `POST`/`DELETE`, pinning, and unpin-all return HTTP **403** when an `Origin` header cannot be parsed, including `Origin: null`, or its authority differs from `Host`. Requests without `Origin` pass this origin check; do not use it as an authentication boundary.

The local IPFS integration uses the Kubo gateway at `http://127.0.0.1:8080` and Kubo RPC API at `http://127.0.0.1:5001` for pinning. These are separate local service addresses, not PortfolioViewer listener ports.

_Last verified: Nethermind 2.3.0_
<!-- facts: NEW-W2Overview-0017, CFG-0371, CFG-0372, MISC-0004, MISC-0005, CLI-0402, CLI-0594, CFG-0223, CFG-0249, MISC-0069, MISC-0070, NEW-W5Features-0003, MISC-0071, MISC-0072, MISC-0073, MISC-0074, MISC-0075, MISC-0076, MISC-0123, MISC-0124, MISC-0125, MISC-0126, MISC-0127, exec:s1-help.txt -->
