---
title: Sync and consensus problems
description: Diagnose stalled Nethermind synchronization, unavailable consensus clients, disconnected sync mode, and missing block progress.
sidebar_position: 2
---

Separate execution peer problems from consensus-driver problems before resetting the database.
Use [node health](../monitoring/health-check.md) alongside the logs; the process remaining alive is not enough to establish that the chain is advancing.

TTD means terminal total difficulty. The health service uses the post-Merge checks below when this value is set.

| Health error or symptom                 | Meaning                                                                                                                                            | First check                                                         |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `NoPeers`                               | Execution peer count is zero                                                                                                                       | [Networking](networking.md#nopeers-or-no-useful-peers)              |
| `SyncDegraded`                          | Post-Merge, with TTD set: still syncing in `SyncMode.Disconnected`, with no useful peers                                                           | Peer connectivity and the selected network                          |
| `ClUnavailable` / `No messages from CL` | With TTD set: neither `engine_forkchoiceUpdated` nor `engine_newPayload` is within `HealthChecks.MaxIntervalClRequestTime` (default `300` seconds) | The active consensus driver and Engine connection                   |
| `NotProcessingBlocks`                   | On a synced chain without TTD: no block processed within `HealthChecks.MaxIntervalWithoutProcessedBlock` or the interval hint                      | Execution logs and network progress                                 |
| `NotProducingBlocks`                    | On a synced chain without TTD: no block produced within `HealthChecks.MaxIntervalWithoutProducedBlock` or the interval hint                        | [AuRa configuration](../validators/aura.md) and the production logs |

## ClUnavailable or no messages from CL

The tracker initializes both request timestamps at startup, so the consensus client counts as alive for that initial interval even before its first request. The timeout is not the interval between health polls.

For an external consensus client, compare its Engine URL with Nethermind's configured Engine endpoint.
The `mainnet` preset configures `http://localhost:8551`; ordinary JSON-RPC defaults to port `8545` and is not the same endpoint.
Confirm that both processes can read the same JWT secret, especially when they run in different containers.

Check `JsonRpc.JwtSecretFile` explicitly rather than guessing the automatically selected path.
If Nethermind logs that it generated a new authentication secret, update the external client's secret to match.
For authentication errors and clock checks, see [RPC troubleshooting](rpc.md#engine-authentication-fails).

For built-in consensus, use the [built-in beacon node guide](../get-started/running-node/built-in-beacon-node.md).
Its startup-step success log does not mean that checkpoint sync or synchronization has completed.
Inspect the checkpoint and peer logs before treating startup as readiness.

:::warning
Ethereum validators still need an external consensus client and validator client. The built-in beacon node performs no validator duties and returns HTTP 501 on validator endpoints in 2.3.0.
:::

## SyncDegraded or a head that stops moving

Here, _useful peers_ means execution peers with block information the synchronizer can use, not merely connected TCP sockets. Outside beacon control, no peer advertising a usable nonzero head selects `SyncMode.Disconnected`; under beacon control, that condition selects `WaitingForBlock` instead. Disabling `Sync.SynchronizationEnabled` also selects `Disconnected`.
Review the network preset against the [supported-network list](../get-started/running-node/supported-networks.md), then compare the latest execution and consensus errors.

### Check progress

Run these requests against your ordinary JSON-RPC endpoint, not the Engine API. The examples use `127.0.0.1:8545`; the endpoint must have the `Eth` and `Net` modules enabled.

```bash
curl -sS -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","method":"eth_syncing","params":[],"id":1}' \
  http://127.0.0.1:8545

curl -sS -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","method":"net_peerCount","params":[],"id":2}' \
  http://127.0.0.1:8545
```

Save several samples before restarting:

- `eth_syncing` returns `false` when Nethermind reports that it is not syncing; otherwise it returns progress fields including `startingBlock`, `currentBlock` (the local head), and `highestBlock` (raised to the beacon sync target when higher). It also reports syncing while enabled fast-sync body or receipt downloads below the pivot remain unfinished.
- During snap state sync, the head stays at genesis while work continues. Compare `syncedAccounts`, `syncedStorage`, `syncedBytecodes`, `healedTrienodes`, `healedBytecodes`, `warpChunksProcessed`, and `warpChunksAmount` when present, rather than treating an unchanged `currentBlock` as proof of a stall.
- `net_peerCount` reports connected execution peers as a hexadecimal quantity, not how many can supply the data you need. For example, `0x11` means 17 connected peers. Metrics users can also inspect `ethereum_peer_count`.
- The node-health data contains `IsSyncing` and `Errors`, not structured head-height fields. Use `eth_syncing` for the block progress above.

Match those samples to the sync logs:

| Log text                                                                      | Work being reported                                                                                     |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `Old Headers`, `Old Bodies`, `Old Receipts`, `Old Block Access Lists`         | Older chain-data download; these counters are not the current processed head                            |
| `Beacon Headers from block … to block …`                                      | Header download between the reported bounds                                                             |
| `Snap State Ranges (Phase 1 of 2)`, `Remaining storage`, `Large storage left` | Snap state-range and remaining-storage progress                                                         |
| `Syncing state nodes`                                                         | State synchronization; compare the state counters above                                                 |
| `Downloaded`                                                                  | Forward block download during fast or full sync; this line is suppressed within 32 blocks of the target |
| `Waiting for peers...`                                                        | Disconnected sync mode with synchronization enabled; investigate peer availability                      |
| `Syncing previously downloaded blocks from DB`                                | Processing downloaded blocks from the local database                                                    |
| `Peers: N \| with best block: M`                                              | Peer summary outside plain full sync; distinguish connected peers from peers with block information     |

At Debug level, `Sync mode changed from … to …` also records stage changes.
For dated reference measurements, not a deadline for your node, see [sync-duration results](../performance/results.mdx#sync-duration).

### Check the selected mode and storage

Read the `SyncType` label on exported metrics when `Metrics.InitializeStaticLabels` is enabled. `Sync.FastSync=false` selects `Full`; otherwise `Sync.SnapSync=true` selects `Snap`, and `false` selects `Fast`. Use the stage logs above to see the work currently running; this static configuration label does not track each stage transition.

Check the filesystem containing `Init.BaseDbPath`. `LowDiskSpace` in the health errors means a monitored drive is below `HealthChecks.LowStorageSpaceWarningThreshold`, which defaults to `5` percent free. The shutdown threshold defaults to `1` percent and triggers exit `104`; follow [low-disk troubleshooting](database.md#low-disk-space).
Use host or container monitoring to inspect disk latency and I/O wait over the same interval as the sync samples.

If the logs identify missing trie data or a database error, follow [database troubleshooting](database.md).
Otherwise, review the checks above before changing the [sync pivot](../fundamentals/sync.md) or deleting data.

## Before resyncing

Stop the node and preserve the error logs first.
The `verify-trie` standalone command checks the full state trie at the current head only, then exits. It fails if there is no head or trie nodes are missing; on the flat database, an incomplete trie-to-flat migration also causes failure.
It only reads and reports; it does not repair the database. See [command-line tools](../fundamentals/command-line.md) for usage.

Only choose a [resync](../fundamentals/sync.md#resync) after deciding that you need to replace the local chain data.
`--force-resync` deletes all files and subdirectories in the database directory except `peers`, `discoveryNodes`, and `discoveryV5Nodes`; `--purge-db` deletes the entire directory selected by `Init.BaseDbPath`, and the options cannot be combined.
Neither is a routine fix for a JWT or firewall error.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0037, OPS-0043, OPS-0048, OPS-0052, OPS-0053, OPS-0068, OPS-0069, OPS-0070, OPS-0142, OPS-0143, OPS-0144, OPS-0163, BCN-0104, BCN-0105, BCN-0118, RPC-0367, RPC-0368, RPC-0389, RPC-0390, RPC-0612, MET-0053, MET-0056, MET-0337, NEW-W1OpsValidators-0002, NEW-W1OpsValidators-0004, NEW-W1OpsValidators-0016, NEW-W1OpsValidators-0022, NEW-W1OpsValidators-0023, NEW-W1DevMonitoring-0020, NEW-W1DevMonitoring-0021, NEW-W1DevMonitoring-0022, NEW-W1DevMonitoring-0024 -->
