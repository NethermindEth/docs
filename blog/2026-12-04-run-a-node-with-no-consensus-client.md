---
title: '2.3: run a node with no consensus client'
description: Nethermind 2.3.0 adds a built-in beacon node, labelled experimental in the release notes, that follows the chain in the same process. What it does, what it does not, and how to try it.
authors: [nethermind]
tags: [beacon-node, release-2-3-0]
---

Nethermind 2.3.0 can follow a proof-of-stake network without a separate consensus client. The built-in beacon node runs consensus inside the full node and drives the execution layer through in-process Engine API handlers. The 2.3.0 release notes label it experimental, and it is off by default.

<!-- truncate -->

## What it is

```mermaid
flowchart LR
  CP[Checkpoint provider] -->|finalized state at startup| BN
  BP[Beacon peers] <--> BN
  subgraph NM[Nethermind full-node process]
    BN[Built-in beacon node] -->|in-process Engine API| EL[Execution layer]
  end
  EP[Execution peers] <--> EL
```

You turn it on with `--BeaconChain.Enabled true`. The default is `false`. The execution layer's chainspec selects the beacon network, and 2.3.0 supports five: Mainnet, Hoodi, Sepolia, Gnosis and Chiado. Any other chain fails at startup rather than falling back to Mainnet.

## What it trusts

On first start, the built-in beacon node downloads a finalized beacon state from a checkpoint provider and trusts it: the URL you set with `BeaconChain.CheckpointSyncUrl`, or the network's default provider (for Hoodi, `https://checkpoint-sync.hoodi.ethpandaops.io`). Running consensus in the same process does not remove that trust. To pin an anchor you verified yourself, set `BeaconChain.WeakSubjectivityCheckpoint` to `block_root:epoch_number`; Nethermind then checks the downloaded anchor against it.

## What it does not do

The built-in beacon node is non-attesting. It neither attests nor proposes, and GET or POST requests to `/eth/v1/validator/*` return HTTP 501 Not Implemented. If you stake, keep an [external consensus client](/get-started/running-node/consensus-clients) with your validator setup.

It is also not the [Nethermind light client](/light-client). That is a separate program with its own trust model.

## Try it on Hoodi

```bash
nethermind -c hoodi --data-dir "$HOME/nethermind-hoodi" \
  --BeaconChain.Enabled true --BeaconApi.Enabled true
```

The optional Beacon API listens on `127.0.0.1:5052` by default and has no authentication.

In Docker, that loopback default is the container's own loopback, so a published port reaches nothing. Add `--BeaconApi.Host 0.0.0.0` inside the container and publish the port on the host's loopback only, for example `-p 127.0.0.1:5052:5052/tcp`. Our test run on Hoodi with the 2.3.0 image confirmed both cases.

[Built-in beacon node](/get-started/running-node/built-in-beacon-node) has the full Docker and binary commands, checkpoint options, ports and the handoff to an external consensus client.

_Last verified: Nethermind 2.3.0_

<!-- facts: BCN-0001, NEW-W2Overview-0004, NEW-W2Beacon-0001, BCN-0086, BCN-0087, BCN-0082, BCN-0003, BCN-0005, BCN-0091, BCN-0092, BCN-0097, BCN-0098, BCN-0099, BCN-0104, BCN-0105, BCN-0088, BCN-0022, BCN-0023, NEW-W2LightClient-0016, exec:SUMMARY.md -->
