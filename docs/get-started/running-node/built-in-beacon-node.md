---
title: Built-in beacon node
description: Run Nethermind with consensus in the same process. Configure checkpoint sync, beacon networking, the Beacon API, and external-client handoff.
sidebar_position: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

Nethermind's built-in beacon node runs consensus inside the full node, so you can follow a supported proof-of-stake network without a separate consensus client process. Enable this opt-in mode with `--BeaconChain.Enabled true`.

The 2.3.0 release notes label the built-in beacon node experimental; it is off by default.

Choose it when you want to run a non-attesting full node with execution and beacon consensus in one process. It performs no validator duties: it neither attests nor proposes, and GET or POST requests to `/eth/v1/validator/*` return HTTP **501 Not Implemented**. For staking, use an [external consensus client](consensus-clients.md) with your validator setup instead.

This is not the [Nethermind light client](../../light-client/index.md). The built-in beacon node loads a beacon checkpoint state and drives the full node's execution layer; the light client is a separate product.

## Components

```mermaid
flowchart TB
  BP[Beacon peers] <--> CL
  EP[Execution peers] <--> EL
  subgraph NM[Nethermind full-node process]
    CL[Built-in beacon node]
    IE[In-process Engine API handlers]
    EL[Execution layer]
    API[Optional Beacon API]
    CL --> IE --> EL
    CL --> API
  end
  CP[Checkpoint source] --> CL
  EXT[Alternative: external consensus client] --> HTTP[External Engine API]
  HTTP --> EL
```

The built-in beacon node calls Engine API handlers in process; you don't need a shared JWT between separate processes for those internal calls. An external consensus client uses the [external Engine API](../../interacting/engine-api.md). Don't run both consensus drivers intentionally: the default handoff behavior stops the built-in driver when an external client takes over.

## Supported networks and checkpoint defaults

The execution layer's chainspec selects the beacon network. These are the five supported networks; an unsupported chain ID fails rather than falling back to Mainnet.

| Network          | Preset    | Default checkpoint provider                      |
| ---------------- | --------- | ------------------------------------------------ |
| Ethereum Mainnet | `mainnet` | `https://mainnet.checkpoint.sigp.io`             |
| Hoodi            | `hoodi`   | `https://checkpoint-sync.hoodi.ethpandaops.io`   |
| Sepolia          | `sepolia` | `https://checkpoint-sync.sepolia.ethpandaops.io` |
| Gnosis           | `gnosis`  | `https://checkpoint.gnosischain.com`             |
| Chiado           | `chiado`  | `https://checkpoint.chiadochain.net`             |

You don't need `--BeaconChain.CheckpointSyncUrl` for these defaults. Set it to choose another provider. These URLs are release defaults, not an availability guarantee.

:::warning Checkpoint trust

Without `BeaconChain.WeakSubjectivityCheckpoint`, bootstrap trusts the configured checkpoint source or the network's default provider. Running consensus in the same process does not remove this initial trust decision. Use an independently trusted checkpoint when you need to pin the anchor.

:::

## Quickstart

Check the [system requirements](../system-requirements.md) and [installation instructions](../installing-nethermind.md) first. Choose one network below, not both on the same ports. Each example enables the optional Beacon API so you can inspect startup.

<Tabs groupId="beacon-install">
<TabItem value="docker" label="Docker">

### Mainnet

```bash
docker run --init --rm --name nethermind-mainnet \
  -v nethermind-mainnet-data:/data \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9060:9060/tcp -p 9060:9060/udp \
  -p 127.0.0.1:5052:5052/tcp \
  -p 127.0.0.1:8545:8545/tcp \
  nethermind/nethermind:2.3.0 \
  -c mainnet --data-dir /data \
  --JsonRpc.Enabled true --JsonRpc.Host 0.0.0.0 \
  --BeaconChain.Enabled true \
  --BeaconApi.Enabled true --BeaconApi.Host 0.0.0.0
```

### Hoodi

```bash
docker run --init --rm --name nethermind-hoodi \
  -v nethermind-hoodi-data:/data \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9060:9060/tcp -p 9060:9060/udp \
  -p 127.0.0.1:5052:5052/tcp \
  -p 127.0.0.1:8545:8545/tcp \
  nethermind/nethermind:2.3.0 \
  -c hoodi --data-dir /data \
  --JsonRpc.Enabled true --JsonRpc.Host 0.0.0.0 \
  --BeaconChain.Enabled true \
  --BeaconApi.Enabled true --BeaconApi.Host 0.0.0.0
```

These commands bind JSON-RPC and the Beacon API to all container interfaces but publish them only on the host's loopback address. Keep both host-side bindings on `127.0.0.1`; the Beacon API has no authentication. Other containers sharing its network may reach the container listeners.

The examples use `--init` to avoid the shutdown hang observed without it in the 2.3.0 container check.

</TabItem>
<TabItem value="binary" label="Binary">

Run the installed `nethermind` binary. If you extracted a release archive instead, run `./nethermind` from its directory.

### Mainnet

```bash
nethermind -c mainnet --data-dir "$HOME/nethermind-mainnet" \
  --BeaconChain.Enabled true --BeaconApi.Enabled true
```

### Hoodi

```bash
nethermind -c hoodi --data-dir "$HOME/nethermind-hoodi" \
  --BeaconChain.Enabled true --BeaconApi.Enabled true
```

The Beacon API keeps its default loopback bind, `127.0.0.1:5052`.

</TabItem>
</Tabs>

For a node without the Beacon API, omit `--BeaconApi.Enabled true`; in Docker, also omit `--BeaconApi.Host 0.0.0.0` and the `5052` port mapping. Beacon consensus does not require the API listener.

## Checkpoint sync and precedence

An existing database changes the startup path. Nethermind validates and resumes its persisted beacon anchor rather than fetching a new checkpoint. Changing the URL or local state option does not replace that persisted anchor.

For a fresh beacon database, checkpoint selection follows this order:

| Priority  | Source                            | Behavior                                                                         |
| --------- | --------------------------------- | -------------------------------------------------------------------------------- |
| First     | `BeaconChain.CheckpointStateFile` | Read the local SSZ state and required sibling files instead of downloading them. |
| Otherwise | `BeaconChain.CheckpointSyncUrl`   | Use the explicit, nonblank provider URL.                                         |
| Otherwise | Network default                   | Use the provider listed above.                                                   |

Remote bootstrap requests `/eth/v2/debug/beacon/states/finalized` as SSZ and fetches the corresponding anchor block. Fulu and Gloas are consensus-layer forks, each with its own state format. Client 2.3.0 accepts checkpoint states from those forks, not older fork states. A provider can identify the format with the HTTP response header `Eth-Consensus-Version: fulu` or `Eth-Consensus-Version: gloas`; other header values are rejected. If the header is absent, Nethermind decodes the state and checks its fork version.

### Supply local checkpoint files

Set `BeaconChain.CheckpointStateFile` to the SSZ state file. For a state named `checkpoint.ssz`, place `checkpoint.block.ssz` beside it. If the state has advanced beyond its latest block's slot, also supply that block's post-state as `checkpoint.post-state.ssz`.

The local files take precedence over the URL and avoid checkpoint downloads; they don't remove the node's need for peers after bootstrap. A missing or invalid local file does not enter the remote-download retry loop.

### Pin an independently trusted checkpoint

`BeaconChain.WeakSubjectivityCheckpoint` takes `block_root:epoch_number`: a `0x`-prefixed 32-byte block root, a colon, and an unsigned decimal epoch. Obtain the value independently of the checkpoint source you want to check.

This setting validates the selected anchor; it does **not** select an older state to download. The anchor block root must match the checkpoint root, the state's epoch must be at least the checkpoint epoch, and the block's slot must not exceed the checkpoint epoch's start slot. Supply the matching state through `CheckpointStateFile` or a provider serving it as finalized.

Once the database records a checkpoint as proven, it continues to accept that checkpoint on restart. A different checkpoint must be provable from the database's checkpoint-sync anchor record or persisted anchor, or startup fails. Client 2.3.0's proof does not enforce a wall-clock checkpoint-age limit; choose a recent trusted anchor yourself.

## Ports and access

Here, **libp2p** carries beacon peer connections over TCP; **discv5** discovers beacon peers over UDP. These are separate from execution-layer networking.

| Service             | Default port | Transport     | Enablement and access                                                                     |
| ------------------- | ------------ | ------------- | ----------------------------------------------------------------------------------------- |
| Execution P2P       | `30303`      | TCP           | Separate from beacon P2P.                                                                 |
| Execution discovery | `30303`      | UDP           | Separate from beacon discovery.                                                           |
| Beacon P2P          | `9060`       | TCP, libp2p   | With `BeaconChain.Enabled`; listens on all IPv4 interfaces.                               |
| Beacon discovery    | `9060`       | UDP, discv5   | With `BeaconChain.Enabled`.                                                               |
| Beacon API          | `5052`       | HTTP over TCP | Only with `--BeaconApi.Enabled true` and `BeaconChain.Enabled`; default host `127.0.0.1`. |

Allow beacon TCP and UDP traffic through your firewall when using these ports. Keep the Beacon API private: it is a separate listener, not the JWT-authenticated Engine API. Its loopback listener rejects non-loopback Host headers and cross-origin browser requests. See [node security](../../fundamentals/security.md) for access guidance.

## Startup and readiness

These are exact log message templates, not a promise that every line appears during startup. Braced expressions stand for runtime values; they are not literal output, and concurrent startup work can interleave messages. The execution-caught-up line appears only after execution-layer sync.

For log searches, use stable text rather than the braced C# expressions in the template table. For example:

| Search text                              | Rendered form, with runtime values shown as placeholders                           |
| ---------------------------------------- | ---------------------------------------------------------------------------------- |
| `Starting embedded beacon chain driver.` | `Starting embedded beacon chain driver. Checkpoint sync URL: <url>`                |
| `Downloaded finalized beacon state:`     | `Downloaded finalized beacon state: <size> MB in <seconds> s`                      |
| `checkpoint state root`                  | `Computed <fork> checkpoint state root <root> (<count> validators) in <seconds> s` |
| `Checkpoint sync complete:`              | `Checkpoint sync complete: anchor block <root> at slot <slot>`                     |

The exact source templates follow:

| Stage                      | Message template                                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Driver run                 | `Starting embedded beacon chain driver. Checkpoint sync URL: {checkpointSync.CheckpointSyncUrlForLog}`                                                           |
| Startup step               | `Embedded beacon chain driver has been enabled and started`                                                                                                      |
| Remote checkpoint download | `Downloading finalized beacon state from {CheckpointSyncUrlForLog}`                                                                                              |
| Download complete          | `Downloaded finalized beacon state: {length / (1024.0 * 1024.0):F1} MB in {stopwatch.Elapsed.TotalSeconds:F1} s`                                                 |
| State root computed        | `Computed {state.Fork} checkpoint state root {stateRoot} ({ValidatorCount(state)} validators) in {stopwatch.Elapsed.TotalSeconds:F1} s`                          |
| Checkpoint ready           | `Checkpoint sync complete: anchor block {blockRoot} at slot {latestBlockHeader.Slot}`                                                                            |
| Existing anchor instead    | `Resuming from persisted anchor slot {anchorSlot} (block {anchorRoot})`                                                                                          |
| Beacon sync                | `Beacon sync starting from anchor slot {_anchorSlot} ({anchorRoot}); kicking execution layer with forkchoiceUpdated(head=safe=finalized={_anchorExecutionHash})` |
| Beacon P2P                 | `Beacon chain P2P listening on port {listenEndpoint.Port} as {LocalPeerId}`                                                                                      |
| Discovery                  | `Beacon chain discv5 listening on UDP port {config.Discv5Port}, local ENR: {LocalNodeRecord}`                                                                    |
| Optional API listener      | `Beacon API listening on http://{apiConfig.Host}:{port}`                                                                                                         |
| Optional API startup step  | `Beacon API has been enabled and started`                                                                                                                        |
| Execution caught up        | `Execution layer is in sync with the beacon chain head (forkchoiceUpdated returned VALID)`                                                                       |

The startup-step message does not mean the node has completed checkpoint sync, connected to peers, or caught up.

With the API enabled, inspect `/eth/v1/node/syncing` and `/eth/v1/node/health`. Health evaluates these conditions in order:

| Condition                                                                                                         | HTTP status                                    |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| `syncing_status` is present but is not an integer from `100` through `599`                                        | `400`                                          |
| No head has been observed yet                                                                                     | `503`                                          |
| The head is at most one slot behind the wall-clock slot, execution is in sync, and the Engine driver is available | `200`                                          |
| Otherwise                                                                                                         | The `syncing_status` value, or `206` if absent |

In the recorded Hoodi run, Nethermind used `https://checkpoint-sync.hoodi.ethpandaops.io` without a checkpoint URL flag and completed checkpoint sync. Health returned `206` while syncing. The execution layer was still syncing when the run ended, so the execution-caught-up log line did not appear. These are observations from that run, not startup-time guarantees.

For ongoing monitoring, track `nethermind_beacon_chain_head_slot`, `nethermind_beacon_chain_head_slot_delay`, `nethermind_beacon_chain_finalized_epoch`, `nethermind_beacon_chain_el_in_sync`, `nethermind_beacon_chain_peer_count`, and `nethermind_beacon_chain_driver_stopped`. See [Grafana and Prometheus](../../monitoring/metrics/grafana-and-prometheus.md) for collection setup and the [metrics reference](../../monitoring/metrics/metrics.md) for names.

## Beacon API routes

Client 2.3.0 registers the following **38 method-and-path combinations**, excluding the validator rejection handler. GET and POST on the same path count separately. Don't assume other Beacon API routes are available: unknown endpoints return `404` with `Unknown endpoint`.

| Group                            | Method and path                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node                             | `GET /eth/v1/node/health`<br />`GET /eth/v1/node/version`<br />`GET /eth/v1/node/identity`<br />`GET /eth/v1/node/syncing`<br />`GET /eth/v1/node/peer_count`<br />`GET /eth/v1/node/peers`<br />`GET /eth/v1/node/peers/{peer_id}`                                                                                                                                              |
| Configuration                    | `GET /eth/v1/config/spec`<br />`GET /eth/v1/config/fork_schedule`<br />`GET /eth/v1/config/deposit_contract`                                                                                                                                                                                                                                                                     |
| Genesis and headers              | `GET /eth/v1/beacon/genesis`<br />`GET /eth/v1/beacon/headers`<br />`GET /eth/v1/beacon/headers/{block_id}`                                                                                                                                                                                                                                                                      |
| Blocks                           | `GET /eth/v1/beacon/blocks/{block_id}/root`<br />`GET /eth/v2/beacon/blocks/{block_id}`<br />`GET /eth/v2/beacon/blocks/{block_id}/attestations`<br />`GET /eth/v1/beacon/execution_payload_envelopes/{block_id}`                                                                                                                                                                |
| State metadata                   | `GET /eth/v1/beacon/states/{state_id}/fork`<br />`GET /eth/v1/beacon/states/{state_id}/root`<br />`GET /eth/v1/beacon/states/{state_id}/finality_checkpoints`<br />`GET /eth/v1/beacon/states/{state_id}/randao`                                                                                                                                                                 |
| Validator state, not duties      | `GET /eth/v1/beacon/states/{state_id}/validators`<br />`GET /eth/v1/beacon/states/{state_id}/validators/{validator_id}`<br />`GET /eth/v1/beacon/states/{state_id}/validator_balances`<br />`POST /eth/v1/beacon/states/{state_id}/validators`<br />`POST /eth/v1/beacon/states/{state_id}/validator_balances`<br />`POST /eth/v1/beacon/states/{state_id}/validator_identities` |
| Committees                       | `GET /eth/v1/beacon/states/{state_id}/committees`<br />`GET /eth/v1/beacon/states/{state_id}/sync_committees`                                                                                                                                                                                                                                                                    |
| Pending operations and lookahead | `GET /eth/v1/beacon/states/{state_id}/pending_deposits`<br />`GET /eth/v1/beacon/states/{state_id}/pending_partial_withdrawals`<br />`GET /eth/v1/beacon/states/{state_id}/pending_consolidations`<br />`GET /eth/v1/beacon/states/{state_id}/proposer_lookahead`                                                                                                                |
| Blobs                            | `GET /eth/v1/beacon/blobs/{block_id}`                                                                                                                                                                                                                                                                                                                                            |
| Debug                            | `GET /eth/v2/debug/beacon/states/{state_id}`<br />`GET /eth/v1/debug/beacon/fork_choice`<br />`GET /eth/v1/debug/fork_choice`                                                                                                                                                                                                                                                    |
| Events                           | `GET /eth/v1/events`                                                                                                                                                                                                                                                                                                                                                             |

The validator-duty rejection handler returns `501` with this message, also observed for GET proposer duties and POST attester duties in the Hoodi execution check:

```text
This node is non-attesting: it drives the execution layer through the engine API but performs no validator duties, so /eth/v1/validator/* is not served.
```

**Data columns** are columns of the extended blob-data matrix used to reconstruct blobs. **Custody groups** determine which columns a node must download and serve; the custody-group count controls how many groups the node takes responsibility for.

Blob retrieval needs enough stored data columns to reconstruct the blobs: at least 64 of 128 for a nonempty result. The default custody count is 4, so don't assume the default node can serve every blob request. `BeaconChain.CustodyGroupCount` accepts 4 through 128; use at least 64 for reconstruction or 128 for all columns.

## When an external consensus client connects

`BeaconChain.DisableOnExternalCl` defaults to `true`. A connection alone or a capabilities query does not trigger handoff. An accepted external `engine_newPayloadV1` through `V6` or `engine_forkchoiceUpdatedV1` through `V5` call does. Here, accepted means the RPC handler succeeds with non-null data, not necessarily a `VALID` payload status.

Before forwarding a potential takeover call, Nethermind blocks new built-in-driver Engine calls and waits, without a timeout, for in-flight calls to drain. After the first accepted call, it cancels the built-in driver, stops its Beacon API listener, and sets the driver-stopped metric to `2`. It logs:

```text
External consensus client detected on the engine API - disabling the embedded beacon chain driver until restart
```

This lasts until process restart, even for a transient external caller. Disconnecting the external client does not restart the built-in driver. To return to built-in consensus, stop the external client and restart Nethermind with `BeaconChain.Enabled` still enabled.

Setting `DisableOnExternalCl` to `false` leaves the built-in driver running and logs this warning once instead:

```text
External consensus client detected while the embedded beacon chain driver remains enabled; both clients may update the execution head
```

Don't use that setting as an automatic failover mechanism.

## Configuration reference

These are the release defaults, before preset or operator overrides. `null` means unset. Use the full key as a CLI option, for example `--BeaconChain.TargetPeerCount 50`; see [configuration](../../fundamentals/configuration.md) for option descriptions.

### BeaconChain

| Key                                           | Default                            |
| --------------------------------------------- | ---------------------------------- |
| `BeaconChain.Enabled`                         | `false`                            |
| `BeaconChain.EnableFastConfirmation`          | `true`                             |
| `BeaconChain.CheckpointSyncUrl`               | `null` (network provider fallback) |
| `BeaconChain.CheckpointStateFile`             | `null`                             |
| `BeaconChain.WeakSubjectivityCheckpoint`      | `null`                             |
| `BeaconChain.P2PPort`                         | `9060`                             |
| `BeaconChain.Discv5Port`                      | `9060`                             |
| `BeaconChain.CustodyGroupCount`               | `4`                                |
| `BeaconChain.Bootnodes`                       | `null`                             |
| `BeaconChain.StaticPeers`                     | `null`                             |
| `BeaconChain.TargetPeerCount`                 | `50`                               |
| `BeaconChain.GossipMaxPendingValidations`     | `128`                              |
| `BeaconChain.GossipMaxPendingValidationBytes` | `16777216`                         |
| `BeaconChain.MinPeerCount`                    | `20`                               |
| `BeaconChain.MaxPeerCount`                    | `80`                               |
| `BeaconChain.MaxConcurrentOutboundDials`      | `8`                                |
| `BeaconChain.FaultDisconnectsBeforeBan`       | `3`                                |
| `BeaconChain.PeerBanMinutes`                  | `30`                               |
| `BeaconChain.GloasForkVersion`                | `null`                             |
| `BeaconChain.DisableOnExternalCl`             | `true`                             |

With fast confirmation enabled, the execution `safe` tag follows the fast-confirmed root. It falls back to finalized when that root is unknown, not a descendant of finalized, not an ancestor of the head, or not execution-valid. With fast confirmation disabled, `safe` follows the justified checkpoint. Neither setting changes `finalized`.

### BeaconApi

`BeaconApi.Enabled` requires `BeaconChain.Enabled`; the driver can run without the API, but not the reverse.

| Key                                             | Default     |
| ----------------------------------------------- | ----------- |
| `BeaconApi.Enabled`                             | `false`     |
| `BeaconApi.Host`                                | `127.0.0.1` |
| `BeaconApi.Port`                                | `5052`      |
| `BeaconApi.MaxConcurrentStateRequests`          | `2`         |
| `BeaconApi.StateDownloadsPerMinutePerClient`    | `30`        |
| `BeaconApi.StateQueriesPerMinutePerClient`      | `600`       |
| `BeaconApi.MaxConcurrentStateRequestsPerClient` | `1`         |
| `BeaconApi.StateResponseTimeoutSeconds`         | `3600`      |
| `BeaconApi.StateResponseIdleTimeoutSeconds`     | `120`       |

`MaxConcurrentStateRequests` caps each of three independent request pools; excess requests receive `503` immediately, without queuing. Per-client concurrency and per-minute limits return `429`; the per-minute limits include a `Retry-After` header. IPv6 clients share limits by `/64` prefix, and loopback clients are limited too. Separately, `/eth/v1/events` refuses more than 32 concurrent streams with `503`.

## Troubleshooting

| Symptom                                               | What to check                                                                                                                                                                                               |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unsupported network at startup                        | Use one of the five supported networks. A checkpoint URL cannot add support for another chain ID.                                                                                                           |
| Repeated checkpoint download failures                 | Check the provider URL and its finalized-state SSZ support. Remote transient failures retry; if retries fail, bootstrap restarts after 30 seconds. Local-file failures do not use that loop.                |
| Checkpoint fork rejected                              | Supply a Fulu or Gloas state; client 2.3.0 does not bootstrap from an older state.                                                                                                                          |
| Weak subjectivity checkpoint mismatch                 | Supply the matching checkpoint state and block, not an arbitrary newer finalized state. Check the root-and-epoch syntax and any existing database anchor.                                                   |
| Missing local checkpoint block or post-state          | Check the sibling filenames: `checkpoint.block.ssz`, and, when required, `checkpoint.post-state.ssz`.                                                                                                       |
| API connection refused                                | Enable both `BeaconChain.Enabled` and `BeaconApi.Enabled`. Check the API bind and Docker port mapping; loopback inside a container is not the host's loopback. Also check for external-client handoff.      |
| API returns `501` for validator duties                | Expected in this release. Use an external consensus client for validator operation.                                                                                                                         |
| Blob request returns `404`                            | The node may hold fewer than the 64 columns needed for reconstruction. Check its custody configuration; an unregistered route also returns `404`.                                                           |
| API returns `429`, or a limited request returns `503` | Per-client limits return `429`; full request pools return `503`. Reduce concurrency or review the BeaconApi limits. Node health also uses `503` before initialization.                                      |
| Process runs but consensus stops advancing            | Check logs and `nethermind_beacon_chain_driver_stopped`: `1` means background driver failure, `2` means external-client takeover. Correct the failure or stop the external caller, then restart Nethermind. |

A background driver failure logs the following error, sets the driver-stopped metric to `1`, and stops the driver's networking components. The Nethermind process keeps running, so a running process alone does not prove consensus is advancing:

```text
Embedded beacon chain driver failed and stopped; the execution layer has no consensus driver until the node restarts.
```

See [logs](../../fundamentals/logs.md), [sync](../../fundamentals/sync.md), and the [health-check guide](../../monitoring/health-check.md) for related operational guidance.

_Last verified: Nethermind 2.3.0_
<!-- facts: BCN-0001, BCN-0002, BCN-0003, BCN-0004, BCN-0005, BCN-0006, BCN-0007, BCN-0008, BCN-0009, BCN-0010, BCN-0011, BCN-0012, BCN-0013, BCN-0014, BCN-0015, BCN-0016, BCN-0017, BCN-0018, BCN-0019, BCN-0020, BCN-0021, BCN-0022, BCN-0023, BCN-0024, BCN-0025, BCN-0026, BCN-0027, BCN-0028, BCN-0029, BCN-0030, BCN-0031, BCN-0032, BCN-0033, BCN-0034, BCN-0035, BCN-0036, BCN-0037, BCN-0038, BCN-0039, BCN-0040, BCN-0041, BCN-0042, BCN-0043, BCN-0044, BCN-0045, BCN-0046, BCN-0047, BCN-0048, BCN-0049, BCN-0050, BCN-0051, BCN-0052, BCN-0053, BCN-0054, BCN-0055, BCN-0056, BCN-0057, BCN-0058, BCN-0059, BCN-0060, BCN-0061, BCN-0062, BCN-0063, BCN-0064, BCN-0065, BCN-0066, BCN-0067, BCN-0068, BCN-0069, BCN-0070, BCN-0071, BCN-0072, BCN-0073, BCN-0074, BCN-0075, BCN-0076, BCN-0077, BCN-0078, BCN-0079, BCN-0080, BCN-0081, BCN-0082, BCN-0083, BCN-0084, BCN-0085, BCN-0086, BCN-0087, BCN-0088, BCN-0089, BCN-0090, BCN-0091, BCN-0092, BCN-0093, BCN-0094, BCN-0095, BCN-0097, BCN-0098, BCN-0099, BCN-0100, BCN-0101, BCN-0102, BCN-0103, BCN-0104, BCN-0105, BCN-0106, BCN-0107, BCN-0108, BCN-0109, BCN-0110, BCN-0111, BCN-0112, BCN-0113, BCN-0114, BCN-0115, BCN-0116, BCN-0117, BCN-0118, CFG-0009, CFG-0010, CFG-0011, CFG-0012, CFG-0013, CFG-0014, CFG-0015, CFG-0016, CFG-0017, CFG-0018, CFG-0019, CFG-0020, CFG-0021, CFG-0022, CFG-0023, CFG-0024, CFG-0025, CFG-0026, CFG-0027, CFG-0028, CFG-0029, CFG-0030, CFG-0031, CFG-0032, CFG-0033, CFG-0034, CFG-0035, CFG-0036, CFG-0037, CLI-0003, CLI-0019, CLI-0020, CLI-0030, CLI-0035, CLI-0046, CLI-0402, CLI-0415, NET-0385, OPS-0010, OPS-0019, OPS-0021, OPS-0037, OPS-0044, OPS-0045, MET-0069, MET-0070, MET-0071, MET-0073, MET-0074, MET-0106, NEW-W2Beacon-0001, NEW-W2Beacon-0002, NEW-W2Beacon-0003, NEW-W2Beacon-0004, NEW-W2Beacon-0005, NEW-W2Overview-0004, exec:s1-version.txt, exec:s1-help.txt, exec:s2-run-cmd.txt, exec:s2-templates.txt, exec:s2-probes-run2.txt, exec:SUMMARY.md, exec:rpc-examples/page-bugs.md -->
