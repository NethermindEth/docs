---
title: Nethermind light client
description: A separate Nethermind program that serves a verified Ethereum JSON-RPC API from P2P data, without a full node or a trusted RPC provider.
sidebar_position: 1
---

The Nethermind light client is a separate program from the Nethermind client. It runs a JSON-RPC endpoint on your machine and answers from data it has verified itself. It gets consensus and execution data from P2P peers, never from an upstream JSON-RPC provider, and it keeps only a bounded window of recent history.

Version 1.0.2 ships as the Docker image `nethermindeth/nethermind:light-client-1.0.2` for `linux/amd64` and `linux/arm64`. It is not part of the Nethermind client 2.3.0 release. The image is in the `nethermindeth/nethermind` Docker Hub repository, which also holds nightly builds; Nethermind client releases are published as `nethermind/nethermind`. The `light-client-1.0.2` tag is the 1.0.2 light client release.

:::info Trust model
The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. `latest` is an optimistic head signed by the sync committee and can be reorganized. `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee. Blocks, receipts and state come from P2P peers and are served only after they verify against these authenticated roots. See [Trust model](trust-model.md).
:::

## How it works

```mermaid
flowchart LR
  CP[Checkpoint provider<br/>or --checkpoint root] -->|startup only| LC[Nethermind light client]
  BP[Beacon P2P peers] -->|sync committee updates| LC
  EP[Execution P2P peers<br/>eth and snap] -->|blocks, receipts, state ranges| LC
  LC -->|verified JSON-RPC<br/>127.0.0.1:8545| W[Wallet, dapp or script]
```

1. At startup, the light client takes one trust anchor: a finalized beacon block root that you pass with `--checkpoint`, or that it fetches from a checkpoint provider over HTTPS when no root is given and none is saved. Beacon HTTPS is used only at startup, for this anchor and an optional cross-check. The light client never takes or replaces the anchor from peers.
2. It follows the beacon chain with light-client updates from beacon P2P peers. It checks committee membership, the aggregate BLS signature and signing domain, the Merkle branches, slot order and committee-period continuity.
3. For each request, it fetches blocks, receipts, accounts, storage and bytecode from execution peers (`eth/68` to `eth/72`, `snap/1` and `snap/2`). It checks body and receipt roots, SNAP account and storage ranges against the state root and authenticated storage roots, and bytecode against the authenticated code hash.
4. `eth_call`, `eth_estimateGas`, `eth_createAccessList`, `eth_simulateV1` and `debug_traceCall` run locally in the Nethermind EVM over proof-backed state.

## What you can do with it

- Point a browser wallet at a local RPC endpoint whose answers your machine has verified. See [Quickstart](quickstart.md#connect-a-wallet).
- Read balances, storage, code, blocks, receipts and logs, and run EVM calls. See [JSON-RPC API](rpc.md) for the 56 methods.
- Relay signed transactions to execution peers, optionally checked against a send policy first. The light client stores no signing keys and does not sign transactions. See [Hosted accounts and send policy](hosted-accounts-and-send-policy.md).
- Keep the complete state of selected accounts in memory with `--host-accounts`.

## How it compares with a full node

|                    | Full node + consensus client | Full node + built-in beacon node | Light client                  |
| ------------------ | ---------------------------- | -------------------------------- | ----------------------------- |
| Program            | Nethermind client 2.3.0      | Nethermind client 2.3.0          | Separate Docker image         |
| Consensus input    | Your consensus client        | Embedded consensus driver        | Sync committee P2P updates    |
| Execution data     | Local database               | Local database                   | Fetched and verified per call |
| Validator duties   | With a validator client      | None                             | None                          |
| Mainnet checkpoint | Set in your consensus client | Default provider                 | None; you must pass one       |
| Default JSON-RPC   | `127.0.0.1:8545`             | `127.0.0.1:8545`                 | `127.0.0.1:8545`              |

Details:

- **Full node with a consensus client.** See [Consensus clients](../get-started/running-node/consensus-clients.md), [Sync](../fundamentals/sync.md) and [Validators](../validators/validators.md).
- **Built-in beacon node.** Enable it with `--BeaconChain.Enabled true` (default `false`). It bootstraps from a finalized beacon state downloaded from a checkpoint provider, and on Mainnet falls back to `https://mainnet.checkpoint.sigp.io`. It does not attest, and `/eth/v1/validator/*` routes return `501`.
- **Light client.** The image is `nethermindeth/nethermind:light-client-1.0.2`. It fetches execution data from P2P peers for each request, within a bounded window of recent blocks; see [Limits](#limits). On Mainnet you must pass `--checkpoint` or `--checkpoint-url`. Its RPC modules are `eth`, `net`, `web3`, `subscribe` and `debug`. The Docker image listens on `0.0.0.0:8545`.

For the built-in beacon node, see [Built-in beacon node](../get-started/running-node/built-in-beacon-node.md).

## Supported networks

| Network          | `--network`         | Chain ID | Default checkpoint provider                      |
| ---------------- | ------------------- | -------- | ------------------------------------------------ |
| Ethereum Mainnet | `mainnet` (default) | 1        | None. Pass `--checkpoint` or `--checkpoint-url`. |
| Hoodi            | `hoodi`             | 560048   | `https://checkpoint-sync.hoodi.ethpandaops.io`   |
| Sepolia          | `sepolia`           | 11155111 | `https://checkpoint-sync.sepolia.ethpandaops.io` |
| Gnosis           | `gnosis`            | 100      | `https://checkpoint.gnosischain.com`             |

## Limits

- **No browser or mobile build.** In 1.0.2 the light client runs as a server process. Browser and mobile clients are future work: a browser build needs P2P transports such as WebTransport that the current beacon and execution listeners do not provide.
- **Bounded history.** State selectors reach up to 128 blocks behind the newest authenticated head; the current `latest` and `finalized` heads are always selectable. Block selectors reach up to 256 blocks behind `finalized` for numbers at or below it, and behind `latest` for newer numbers. Logs use a separate finalized-header history of 262,144 blocks, with at most 512 blocks per query. Older state and block selectors return `-32001` "Block is outside the verified history window." A block number above the authenticated head returns the same error for state methods and `null` for block data methods. The data must still be available from peers. See [JSON-RPC API](rpc.md#block-selectors).
- **Electra or later.** Electra is the earliest supported fork; the light client refuses older checkpoints.
- **Accurate clock.** Local time must be accurate. `latest` is served only while it is at most 120 seconds old, and `finalized` only while it is at most 3600 seconds old.
- **Peer availability.** Peers can withhold data but cannot forge it. A state query needs a SNAP peer that still holds the selected state root.
- **Not every block tag.** `safe`, `earliest` and most uses of `pending` return `-32001`. See [Trust model](trust-model.md#block-tags).
- **No authentication.** The RPC listener has no user authentication. Keep it on loopback or put an authenticated gateway in front of it. Host and origin checks do not authenticate callers.

## Next steps

- [Quickstart](quickstart.md): start the light client with Docker and make your first calls.
- [Trust model](trust-model.md): what the light client verifies and what it trusts.
- [JSON-RPC API](rpc.md): methods, errors and limits.
- [Operations](operations.md): options, ports, `/status`, metrics and upgrades.

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0001, GLANCE-0017, LC-0002, LC-0017, LC-0018, NEW-W2LightClient-0001, NEW-W2LightClient-0002, NEW-W2LightClient-0016, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, LC-0043, LC-0044, LC-0143, LC-0144, NEW-W2LightClient-0005, NEW-W2LightClient-0011, NEW-W2LightClient-0006, NEW-W2LightClient-0020, LC-0211, SP-0074, GLANCE-0001, BCN-0001, GLANCE-0015, BCN-0068, BCN-0069, BCN-0092, LC-0069, LC-0070, BCN-0104, BCN-0105, LC-0074, BCN-0081, LC-0041, LC-0042, OPS-0036, OPS-0037, LC-0026, LC-0013, LC-0023, LC-0024, NET-0145, NET-0085, NET-0245, NET-0073, LC-0038, LC-0039, LC-0040, NEW-W2LightClient-0004, LC-0071, LC-0056, NEW-W2LightClient-0003, LC-0058, LC-0059, LC-0063, LC-0064, LC-0065, NEW-W2LightClient-0031, LC-0010, NEW-W2LightClient-0046, OPS-0019, OPS-0023 -->
