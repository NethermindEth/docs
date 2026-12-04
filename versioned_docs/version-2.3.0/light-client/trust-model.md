---
title: Light client trust model
description: What the Nethermind light client trusts, what it verifies, how block tags behave, and what a dishonest peer or checkpoint provider can do.
sidebar_position: 3
---

The Nethermind light client answers JSON-RPC requests without running a full node. This page explains what it takes on trust, what it checks, and where the limits are. It applies to light client 1.0.2.

:::info Trust model in brief
The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. `latest` is an optimistic head signed by the sync committee and can be reorganized. `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee. Blocks, receipts and state come from P2P peers and are served only after they verify against these authenticated roots.
:::

This gives the light client the checkpoint and sync-committee security assumptions of an Ethereum light client. It does not validate every execution block independently, as a full node does. The initial root is trusted from the `--checkpoint` value or the HTTPS checkpoint provider you choose. Right after bootstrap, `latest` can advance on a single signer, so it carries no supermajority or finality guarantee. Timeout recovery carries weaker trust; see [Sync committee](#sync-committee).

## What you trust

| You trust          | Why                                                                                            | How to reduce the trust                                                                                           |
| ------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| The checkpoint     | The light client starts from one finalized beacon block root and follows the chain from there. | Pass a root you obtained yourself with `--checkpoint`, or cross-check the provider with `--checkpoint-check-url`. |
| The sync committee | Every later head is accepted because the sync committee signed it.                             | Read at `finalized` instead of `latest`.                                                                          |
| Your clock         | Freshness checks compare head age with local time.                                             | Keep the system clock synchronized.                                                                               |

## Checkpoint

The checkpoint is the only trust anchor. It is a recent **finalized beacon block root**, not an execution block hash or a beacon state root. The light client never obtains or replaces its trust anchor from peers.

You select it in one of three ways:

1. `--checkpoint <root>`: you supply the root. This takes precedence over `--checkpoint-url`.
2. `--checkpoint-url <url>`: the light client asks a Beacon API provider for `eth/v1/beacon/states/finalized/finality_checkpoints`, relative to the provider base URL, and checks that `genesis_validators_root` and `genesis_time` from `eth/v1/beacon/genesis` match the network. It fetches only when no `--checkpoint` root is given and no provider root is saved; see [Saved checkpoint](#saved-checkpoint).
3. The network default: Hoodi, Sepolia and Gnosis have a default provider. Mainnet has none and needs `--checkpoint` or `--checkpoint-url`. Without either, the process stops with an unhandled exception and the message `Mainnet requires --checkpoint or --checkpoint-url; no public EF mainnet checkpoint endpoint is available.` The exit code is non-zero (`139` in a test run of the 1.0.2 image); the message is the cause, not a crash.

| Network | Default provider                                 | Operator stated in the light client help |
| ------- | ------------------------------------------------ | ---------------------------------------- |
| Mainnet | None                                             | Not applicable                           |
| Hoodi   | `https://checkpoint-sync.hoodi.ethpandaops.io`   | EF-operated                              |
| Sepolia | `https://checkpoint-sync.sepolia.ethpandaops.io` | EF-operated                              |
| Gnosis  | `https://checkpoint.gnosischain.com`             | Gnosis-operated                          |

The Compose example for Mainnet uses `https://mainnet.checkpoint.sigp.io`, which Sigma Prime operates. Treat the choice of provider as a trust decision.

### Cross-check with a second provider

`--checkpoint-check-url` names a second Beacon API. The light client asks it for `eth/v1/beacon/headers/{checkpoint root}` and accepts the checkpoint only if the response is finalized, not `execution_optimistic`, canonical, and returns the same root. It checks both an explicit `--checkpoint` root and a provider-selected root, whether newly fetched or reused from the data directory. For a provider-selected root, the check provider must use a different host from the checkpoint provider; hosts are compared case-insensitively.

### Provider rules

- Provider URLs must be absolute HTTPS URLs without credentials, query or fragment.
- Each provider request times out after 10 seconds, may return at most 4096 bytes, and may not redirect.
- A newly fetched provider checkpoint must not be in the future or more than 256 epochs behind the current epoch by local time.
- Separately, the authenticated optimistic header must stay at most 256 epochs behind the current slot, at bootstrap, after journal replay and for later heads. This is the minimum validator withdrawability delay, not the full weak-subjectivity period: 27 h 18 min 24 s on Ethereum networks (256 × 32 × 12 s), 5 h 41 min 20 s on Gnosis (256 × 16 × 5 s). A saved checkpoint can be older than this when the journal replay authenticates a recent head.
- A bootstrap header later than the current slot is refused with "Checkpoint is in the future."
- Electra is the earliest supported fork. The light client refuses older checkpoints.

### Saved checkpoint

The light client records where its checkpoint came from in `<data-dir>/<network>-checkpoint.json`. On restart it reuses a provider root saved for the same network and provider without fetching again, and logs `Reusing trusted checkpoint from <provider> (epoch <n>): <root>`. If the saved provenance belongs to another network or provider, startup fails with "Saved checkpoint provenance belongs to a different network or provider". To change the trust anchor, pass an explicit `--checkpoint` or use a separate `--data-dir`.

The consensus journal saves the verified committee chain, the finalized and optimistic heads, and a separately bounded timeout-recovery candidate, with atomic writes. On restart with the same network and checkpoint, the light client replays the journal and verifies it again from the original checkpoint. Saved state never replaces that anchor. A corrupt or interrupted recovery candidate is disabled without losing the verified replay state.

## Sync committee

After the checkpoint, the light client follows the beacon chain through light-client updates from beacon P2P peers. For each update, it checks committee membership from the bootstrap root, the execution, finality and next-committee Merkle branches, subgroup checks on the participants' public keys, the aggregate BLS signature and signing domain, slot order and committee-period continuity.

| Head                    | Rule                                                                                                                                                                                                                                                                                                     | Stability           |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Optimistic (`latest`)   | Signed by more than half (integer division) of the larger of the previous and current period's maximum participation, the current period including this update. Right after bootstrap, with no participation recorded yet, one signer is enough. Timeout recovery can advance it without this threshold. | Can be reorganized. |
| Finalized (`finalized`) | A finality proof signed by at least two-thirds of the 512-member sync committee.                                                                                                                                                                                                                         | Stable.             |

Select `finalized` when you need the stronger guarantee.

The sync committee protocol has a timeout recovery. It can advance the sync committee and `latest` to a forced target without exceeding the participation threshold. It never promotes an unfinalized execution state directly to `finalized`. Later finality is signed by the committee that the recovery selected, so it carries that weaker trust. The light client logs each forced advance as a warning.

## Freshness

| Head        | Maximum age  | Error when older                                                                                       |
| ----------- | ------------ | ------------------------------------------------------------------------------------------------------ |
| `latest`    | 120 seconds  | `-32001` "A fresh authenticated optimistic execution head is unavailable; retry after consensus sync." |
| `finalized` | 3600 seconds | `-32001` "Verified finality is more than one hour old; waiting for consensus sync."                    |

A `latest` request waits up to 2 seconds for a fresh head before it fails. These ages are measured with local time, so local time must be accurate.

## Block tags

This table describes light client 1.0.2.

| Selector     | Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Omitted      | Same as `latest`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `latest`     | The authenticated optimistic head, subject to the 120-second freshness rule.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `finalized`  | The authenticated finalized head, subject to the 3600-second freshness rule.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `safe`       | `-32001` "A distinct authenticated safe execution head is unavailable; select finalized or latest explicitly."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `pending`    | Most methods return `-32001` "Pending state cannot be authenticated from execution peers." `eth_getHeaderByNumber` and `eth_getBlockAccessList` return `null`. `eth_call`, `eth_estimateGas`, `eth_createAccessList` and `eth_simulateV1` treat `pending` as `latest`; `eth_getTransactionCount` uses the `latest` nonce plus this client's pending submissions. `debug_traceCall` returns `-32001`.                                                                                                                                                                                                                                          |
| `earliest`   | `-32001` "Genesis is outside the bounded authenticated history; use a recent block selector."                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Block number | State selectors reach up to 128 blocks behind the newest authenticated head; the current `latest` and `finalized` heads are always selectable. Block selectors reach up to 256 blocks behind `finalized` for numbers at or below it, and behind `latest` for newer numbers. Logs use a separate finalized-header history of 262,144 blocks, with at most 512 blocks per query. Older state and block selectors: `-32001` "Block is outside the verified history window." A block number above the authenticated head returns the same error for state methods and `null` for block data methods. The data must still be available from peers. |

## Execution data

Execution data comes from execution P2P peers (`eth/68` to `eth/72`, `snap/1`, `snap/2`), never from an upstream JSON-RPC endpoint. The light client checks:

- block bodies and receipts against the roots in the authenticated header,
- SNAP account ranges against the selected state root, and storage ranges against the authenticated storage roots,
- bytecode against the authenticated code hash.

Each state or block request pins its selected head, even if a consensus update arrives during the request. `eth_call` and the other EVM methods run locally in the Nethermind EVM over this proof-backed state.

## What a dishonest peer can and cannot do

| A dishonest peer can                                                                              | A dishonest peer cannot                                                                                            |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Withhold data, so a request fails or times out.                                                   | Make the light client accept a forged account, storage value, block, receipt or bytecode. These fail verification. |
| Delay consensus updates, so `latest` or `finalized` goes stale and requests return `-32001`.      | Replace the trust anchor. The light client never takes it from peers.                                              |
| Refuse to serve a state root. A state query needs a SNAP peer that still holds the selected root. | Sign a head for the sync committee.                                                                                |
| See that your node relays a transaction. The relay gives no transaction-privacy guarantee.        | Read signing keys. The light client stores none.                                                                   |

A dishonest checkpoint provider is a different risk. It can point you at a wrong root, which is why the provider is a trust decision and `--checkpoint-check-url` exists.

## Sequence

```mermaid
sequenceDiagram
  autonumber
  participant You
  participant CP as Checkpoint provider
  participant CK as Check provider (optional)
  participant LC as Nethermind light client
  participant BP as Beacon peers
  participant EP as Execution peers
  You->>LC: start with --network and checkpoint options
  LC->>CP: finality_checkpoints, genesis (HTTPS)
  CP-->>LC: finalized beacon block root
  LC->>CK: headers/{root} (HTTPS)
  CK-->>LC: finalized, canonical, matching
  LC->>BP: bootstrap for the root
  BP-->>LC: bootstrap and sync committee
  loop Every update
    BP-->>LC: signed optimistic and finality updates
    LC->>LC: verify signatures and branches, set latest and finalized
  end
  You->>LC: eth_getBalance(address, "finalized")
  LC->>EP: SNAP account range at the finalized state root
  EP-->>LC: account and proof
  LC->>LC: verify against the state root
  LC-->>You: balance
```

## Related pages

- [Light client overview](index.md)
- [JSON-RPC API](rpc.md): which data source and check each method uses.
- [Built-in beacon node](../get-started/running-node/built-in-beacon-node.md): a consensus driver inside the full node, with a different trust model.

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0001, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, NEW-W2LightClient-0001, NEW-W2LightClient-0002, NEW-W2LightClient-0003, LC-0043, LC-0044, LC-0045, LC-0041, LC-0042, LC-0038, LC-0039, LC-0040, NEW-W2LightClient-0037, LC-0161, NEW-W2LightClient-0023, LC-0046, LC-0051, NEW-W2LightClient-0036, LC-0050, LC-0047, LC-0048, LC-0049, LC-0052, LC-0053, NEW-W2LightClient-0017, LC-0057, LC-0056, LC-0054, LC-0055, NEW-W2LightClient-0035, NEW-W2LightClient-0025, LC-0058, LC-0059, LC-0060, LC-0061, LC-0062, LC-0066, LC-0063, LC-0064, LC-0065, NEW-W2LightClient-0030, LC-0191, LC-0069, LC-0070, LC-0071, LC-0143, LC-0144, NEW-W2LightClient-0005, NEW-W2LightClient-0012, NEW-W2LightClient-0011, LC-0120, exec:s3-mainnet-no-checkpoint.txt, NEW-W2LightClient-0029, NEW-W2LightClient-0046, NEW-W2LightClient-0047, NEW-W2LightClient-0048 -->
