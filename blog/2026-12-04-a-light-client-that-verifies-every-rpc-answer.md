---
title: 'A light client that verifies every RPC answer'
description: Nethermind light client 1.0.2 serves a local JSON-RPC from P2P data it verifies itself. Here is its trust model and what it will refuse to answer.
authors: [nethermind]
tags: [light-client]
---

The Nethermind light client 1.0.2 is a separate program from the Nethermind client. It runs a JSON-RPC endpoint on your machine and answers from data it has verified. It gets consensus and execution data from P2P peers, never from an upstream JSON-RPC provider. What it does trust is one checkpoint at startup and the sync committee after it.

<!-- truncate -->

## The trust model

The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. You pass the root with `--checkpoint`, or the light client fetches it at startup over HTTPS from a checkpoint provider: the one you name with `--checkpoint-url`, or the network's default provider on Hoodi, Sepolia and Gnosis. Mainnet has no default, so you must pass one of the two options. Choosing a provider is a trust decision. The light client never takes or replaces that anchor from peers.

- `latest` is an optimistic head signed by the sync committee. It can be reorganized.
- `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee.

```mermaid
flowchart LR
  CP[Checkpoint root] -->|startup only| LC[Nethermind light client]
  BP[Beacon P2P peers] -->|sync committee updates| LC
  EP[Execution P2P peers] -->|blocks, receipts, state| LC
  LC -->|verified JSON-RPC| W[Wallet or script]
```

## Reads are verified, not relayed

Blocks, receipts, accounts, storage and bytecode come from execution peers over `eth/68` to `eth/72` and `snap/1` or `snap/2`. The light client checks each against the authenticated roots before it serves it. `eth_call` and similar methods run locally in the Nethermind EVM over proof-backed state.

## What it refuses

It does not serve unverified data in place of an answer. These block selectors return `-32001`:

- `safe`: no distinct authenticated safe head exists, so select `finalized` or `latest` explicitly.
- `earliest` and blocks outside the verified history window.
- `pending` for state reads, with [documented exceptions](/light-client/trust-model#block-tags).

When no execution peer supplies the data or a valid proof, the request fails with an error such as `-32000` instead.

## Get started

The image is `nethermindeth/nethermind:light-client-1.0.2` for `linux/amd64` and `linux/arm64`. Start with the [light client overview](/light-client), then read the [trust model](/light-client/trust-model) before you point a wallet at it.

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0001, NEW-W2LightClient-0016, LC-0038, LC-0039, LC-0040, LC-0041, LC-0043, LC-0044, NEW-W2LightClient-0001, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, NEW-W2LightClient-0002, LC-0143, LC-0144, NEW-W2LightClient-0005, LC-0063, LC-0064, LC-0065, LC-0071, NEW-W2LightClient-0044, LC-0002, LC-0017, LC-0018 -->
