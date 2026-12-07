---
title: Light client JSON-RPC API
description: The 56 JSON-RPC methods the Nethermind light client serves, how each result is verified, error codes, limits and WebSocket subscriptions.
sidebar_position: 4
---

The Nethermind light client serves 56 JSON-RPC methods from the `eth`, `net`, `web3`, `subscribe` and `debug` modules. It sends HTTP requests to `POST /` and WebSocket connections to `/ws`. By default it listens on `http://127.0.0.1:8545`; the Docker image listens on `http://0.0.0.0:8545`.

No request is forwarded to another RPC endpoint. Each result is computed locally or built from P2P data that the light client has verified. The tables below name the check for each method.

:::info Trust model
The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. `latest` is an optimistic head signed by the sync committee and can be reorganized. `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee. Blocks, receipts and state come from P2P peers and are served only after they verify against these authenticated roots. See [Trust model](trust-model.md).
:::

## Block selectors

State methods accept `"latest"` (the default when omitted), `"finalized"`, an authenticated block number, or an [EIP-1898](https://eips.ethereum.org/EIPS/eip-1898) object with a block hash or number. `latest` must be at most 120 seconds old; a request waits up to 2 seconds for a fresh head, then returns `-32001`. `finalized` needs verified finality less than one hour old. Explicit numbers and hashes skip these age checks but must be canonical. State selectors reach up to 128 blocks behind the newest authenticated head; the current `latest` and `finalized` heads are always selectable. Block selectors reach up to 256 blocks behind `finalized` for numbers at or below it, and behind `latest` for newer numbers. Logs use a separate finalized-header history of 262,144 blocks, with at most 512 blocks per query. A peer must still hold the requested data.

`safe` and `earliest` return `-32001`. So does `pending`, except that `eth_getHeaderByNumber` and `eth_getBlockAccessList` return `null`, and in `eth_getTransactionCount`, which adds this client's pending submissions to the `latest` nonce, and in `eth_call`, `eth_estimateGas`, `eth_createAccessList` and `eth_simulateV1`, which treat it as `latest`. See [Trust model: block tags](trust-model.md#block-tags).

## Methods

All methods work over HTTP and WebSocket, except `eth_subscribe` and `eth_unsubscribe`, which are WebSocket only.

### Local and network

These methods do not fetch data from peers.

| Method               | Result source                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------- |
| `eth_chainId`        | The selected network.                                                                                     |
| `net_version`        | Chain ID of the selected network as a decimal string.                                                     |
| `web3_clientVersion` | Local client version.                                                                                     |
| `net_peerCount`      | Connected execution peers. `0` before RPC initialization and after stopping or failure.                   |
| `web3_sha3`          | Local Keccak-256.                                                                                         |
| `eth_accounts`       | Always an empty list. The light client stores no signing keys.                                            |
| `net_listening`      | `true` after P2P initialization. It does not measure peers.                                               |
| `eth_syncing`        | Consensus freshness: `false` while the authenticated optimistic head is fresh, otherwise progress values. |
| `eth_blockNumber`    | Last authenticated optimistic execution height. This is not a freshness check.                            |

### Account state

| Method                    | Result source                                                                                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eth_getBalance`          | Account authenticated against the execution state root.                                                                                                          |
| `eth_getTransactionCount` | Authenticated account nonce. With `pending`, it adds this client's consecutive pending submissions.                                                              |
| `eth_getStorageAt`        | Storage value authenticated against the account's storage root.                                                                                                  |
| `eth_getAccount`          | Authenticated account at one state root.                                                                                                                         |
| `eth_getAccountInfo`      | Authenticated account metadata and bytecode at one state root.                                                                                                   |
| `eth_getStorageValues`    | Ordered storage reads at one state root, up to 1024 slots per request.                                                                                           |
| `eth_getCode`             | Bytes whose Keccak hash matches the authenticated code hash.                                                                                                     |
| `eth_getProof`            | [EIP-1186](https://eips.ethereum.org/EIPS/eip-1186) proofs rebuilt from verified SNAP ranges and verified again before they are returned. Up to 64 storage keys. |

### EVM execution

These methods run in the Nethermind EVM on your machine over proof-backed state. The light client fetches accounts, storage and bytecode from peers as the execution needs them and verifies each before use. The gas cap is 10,000,000.

| Method                   | Result source                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------ |
| `eth_call`               | Local EVM execution.                                                                                   |
| `eth_estimateGas`        | Local gas estimation.                                                                                  |
| `eth_createAccessList`   | Local access-list generation.                                                                          |
| `eth_simulateV1`         | Local block simulation.                                                                                |
| `debug_traceCall`        | Local `callTracer` output.                                                                             |
| `debug_traceTransaction` | `callTracer` output from replaying the transaction and its predecessors on authenticated parent state. |

The `debug_*` methods require an explicit `{"tracer":"callTracer"}`. Without it, or with another tracer, the request returns `-32602` "Light client tracing requires callTracer." Transaction-position (`txIndex`, `txHash`) and streaming options also return `-32602`. `callTracer` supports `onlyTopCall` and `withLog`. The default trace timeout is 5 seconds; larger values are capped at 60 seconds.

### Blocks and transactions

| Method                                       | Result source                                                                                                      |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `eth_getBlockByNumber`                       | Authenticated execution header and block body, checked against the transaction and withdrawals roots.              |
| `eth_getBlockByHash`                         | Same as `eth_getBlockByNumber`.                                                                                    |
| `eth_getHeaderByNumber`                      | Authenticated execution header, without a body download.                                                           |
| `eth_getHeaderByHash`                        | Same as `eth_getHeaderByNumber`.                                                                                   |
| `eth_getBlockAccessList`                     | [EIP-7928](https://eips.ethereum.org/EIPS/eip-7928) block access list authenticated against the header commitment. |
| `eth_getBlockTransactionCountByNumber`       | Authenticated block body.                                                                                          |
| `eth_getBlockTransactionCountByHash`         | Authenticated block body.                                                                                          |
| `eth_getTransactionByBlockNumberAndIndex`    | Authenticated block body.                                                                                          |
| `eth_getTransactionByBlockHashAndIndex`      | Authenticated block body.                                                                                          |
| `eth_getRawTransactionByBlockNumberAndIndex` | Authenticated block body.                                                                                          |
| `eth_getRawTransactionByBlockHashAndIndex`   | Authenticated block body.                                                                                          |
| `eth_getRawTransactionByHash`                | Canonical transaction envelope from the authenticated block body.                                                  |
| `eth_getTransactionByHash`                   | Bounded index of observed transactions and a scan of recent authenticated blocks; body root verified.              |
| `eth_getTransactionReceipt`                  | Same lookup; body and receipt roots verified.                                                                      |

The light client has no complete index from transaction hash to block. A `null` result from a lookup by hash means the transaction was not found in the scanned range.

### Receipts and logs

| Method                 | Result source                                                                                                                                 |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `eth_getBlockReceipts` | Receipt trie and bloom authenticated by the block header.                                                                                     |
| `eth_getLogs`          | Same check. At most 512 inclusive blocks and 10,000 matching logs. A larger range fails with `-32001`; more matching logs fail with `-32005`. |

### Filters

| Method                            | Result source                                      |
| --------------------------------- | -------------------------------------------------- |
| `eth_newFilter`                   | Polling filter over authenticated logs.            |
| `eth_newBlockFilter`              | Polling filter over authenticated block hashes.    |
| `eth_newPendingTransactionFilter` | Polling filter over this client's own submissions. |
| `eth_getFilterChanges`            | Changes since the last poll.                       |
| `eth_getFilterLogs`               | Authenticated logs for the filter's range.         |
| `eth_uninstallFilter`             | Removes a filter.                                  |

The light client keeps up to 32 filters and expires a filter after five minutes without an `eth_getFilterChanges` poll.

### Fees and configuration

| Method                     | Result source                                                                                         |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| `eth_feeHistory`           | Authenticated headers and verified receipts.                                                          |
| `eth_gasPrice`             | Local suggestion from effective tips in the authenticated latest block, plus the next-block base fee. |
| `eth_maxPriorityFeePerGas` | Local suggestion from effective tips in the authenticated latest block.                               |
| `eth_blobBaseFee`          | Derived from the authenticated latest header and its fork.                                            |
| `eth_baseFee`              | Next-block base fee derived from the authenticated head.                                              |
| `eth_config`               | Fork configuration of the selected network.                                                           |
| `eth_capabilities`         | Enabled execution data resources.                                                                     |

### Transaction submission

| Method                       | Result source                                                                                                                                                                     |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `eth_sendRawTransaction`     | Local checks of envelope, signature, fork and authenticated sender state, then relay to execution peers. Blob sidecars are KZG-verified.                                          |
| `eth_sendRawTransactionSync` | Same checks and relay, then a wait for an authenticated receipt. The default wait is 20,000 ms; a positive caller timeout is capped at 60,000 ms. Up to 8 calls can wait at once. |

The returned hash confirms only that the light client validated the transaction and queued it for relay. It does not confirm network admission, because the ETH protocol has no admission acknowledgement, or inclusion; check for an authenticated receipt. The light client does not relay general mempool traffic, so peers may infer that it originated the transactions it offers. The relay gives no transaction-privacy guarantee. To refuse transactions that break a rule file before relay, see [Hosted accounts and send policy](hosted-accounts-and-send-policy.md#send-policy).

### Subscriptions (WebSocket only)

| Method            | Result source                                                                           |
| ----------------- | --------------------------------------------------------------------------------------- |
| `eth_subscribe`   | `newHeads`, `logs` (filter fields `address` and `topics`) and `newPendingTransactions`. |
| `eth_unsubscribe` | Removes a subscription.                                                                 |

## WebSocket

Connect to `ws://127.0.0.1:8545/ws` and send JSON-RPC messages, for example:

```json
{ "jsonrpc": "2.0", "id": 1, "method": "eth_subscribe", "params": ["newHeads"] }
```

| Limit                             | Value                               |
| --------------------------------- | ----------------------------------- |
| Connections                       | 16; further upgrades get HTTP `429` |
| Subscriptions per connection      | 16                                  |
| Message size                      | 256 KiB                             |
| Keep-alive interval               | 15 seconds                          |
| Upgrade before RPC initialization | HTTP `503` with the `/status` body  |

## Error codes

| Code     | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `-32000` | Not ready or data unavailable. `Light client is <stage>; check GET /status…`: data methods wait for startup and return it when startup ends in `stopping` or `failed`; `eth_sendRawTransaction` and `eth_sendRawTransactionSync` return it immediately. "Waiting for an authenticated execution header." while no head is known. "No execution peer supplied …" when no peer delivered the data; this is usually transient while peers connect after startup, so retry. Also: no relay peer for a submission, or no free slot for a historical state request after 5 seconds. |
| `-32001` | The selected head is stale or not served: freshness, `safe`, `pending`, `earliest`, or "Block is outside the verified history window."                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `-32003` | Transaction refused: a send policy rule, or a local check: empty or invalid encoding, a blob transaction without a complete sidecar, a failed well-formedness or fork-rule check, an unrecoverable signature, a nonce below the authenticated nonce, a sender with deployed code other than an EIP-7702 delegation, or a frame-transaction validation failure or work-limit excess. For `eth_sendRawTransaction` only, also a transaction that is not ready (see code `5`).                                                                                                   |
| `-32005` | A batch or execution-capacity limit was reached.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `-32601` | The method is not served.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `-32602` | "Invalid verified RPC parameters." Hex values must be strictly formatted.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `4`      | `eth_sendRawTransactionSync` only: the wait for an authenticated receipt expired (default 20,000 ms, at most 60,000 ms). The error data is the transaction hash.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `5`      | `eth_sendRawTransactionSync` only: a valid transaction is not ready. Its gas or frame reservation exceeds the authenticated block gas limit, its fee or blob-fee cap is below the next block's, or its cost exceeds the available balance. The error data is the transaction hash. `eth_sendRawTransaction` returns `-32003` for these.                                                                                                                                                                                                                                       |
| `6`      | `eth_sendRawTransactionSync` only: the nonce leaves a gap after the authenticated nonce plus this client's consecutive submissions. The error data is the expected nonce.                                                                                                                                                                                                                                                                                                                                                                                                     |

## HTTP limits

| Limit                                                                           | Value                                                                                  | When exceeded                                                                 |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Concurrent requests                                                             | 64                                                                                     | HTTP `429`                                                                    |
| Request deadline (whole request or batch)                                       | 90 seconds                                                                             | HTTP `504`                                                                    |
| Request body                                                                    | 65,536 bytes                                                                           | HTTP `413`                                                                    |
| Request body for EVM methods, and for standalone `eth_sendRawTransaction(Sync)` | 4,259,840 bytes (4 MiB + 64 KiB); at most 4 bodies larger than 64 KiB admitted at once | HTTP `413` for excess size; HTTP `429` when the 4 large-body slots are in use |
| Batch items executed                                                            | 32                                                                                     | `-32005`                                                                      |
| Batch envelopes answered                                                        | 128                                                                                    | `-32005`                                                                      |
| Batch response                                                                  | 16 MiB                                                                                 | `-32005` for the remaining items                                              |
| Single result                                                                   | 8 MiB                                                                                  | Error instead of partial data                                                 |

The EVM methods that may use the larger body are `eth_call`, `eth_estimateGas`, `eth_createAccessList`, `eth_simulateV1` and `debug_traceCall`.

## Hosts and origins

The listener has no user authentication. Keep it on loopback or put an authenticated gateway in front of it; for shared remote access, the deployment guide recommends an authenticated TLS reverse proxy. The host and origin checks below do not authenticate callers.

- **Host header.** When every listener is on loopback, the Host must be `localhost`, a `*.localhost` name or a loopback IP; otherwise the request gets HTTP `403`. On other listeners, the allowed names come from `--AllowedHosts`.
- **Origin header.** Requests without an Origin are allowed. An Origin must match the request's own `scheme://host` or be a valid browser-extension origin: `chrome-extension://` followed by 32 characters `a` to `p`, or `moz-extension://` followed by a UUID; otherwise the request gets HTTP `403`. This lets wallet extensions connect. It does not authenticate them.
- **CORS** allows `GET` and `POST`.

For the full JSON-RPC API of the Nethermind client, see [JSON-RPC server](../interacting/json-rpc-server.md).

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0211, LC-0212, LC-0213, LC-0214, LC-0215, LC-0216, LC-0217, LC-0218, LC-0219, LC-0220, LC-0221, LC-0222, LC-0223, LC-0224, LC-0225, LC-0226, LC-0227, LC-0228, LC-0229, LC-0230, LC-0231, LC-0232, LC-0233, LC-0234, LC-0235, LC-0236, LC-0237, LC-0238, LC-0239, LC-0240, LC-0241, LC-0242, LC-0243, LC-0244, LC-0245, LC-0246, LC-0247, LC-0248, LC-0249, LC-0250, LC-0251, LC-0252, LC-0253, LC-0254, LC-0255, LC-0256, LC-0257, LC-0258, LC-0259, LC-0260, LC-0261, LC-0262, LC-0263, LC-0264, LC-0265, LC-0266, LC-0267, LC-0074, LC-0103, LC-0102, LC-0026, LC-0013, NEW-W2LightClient-0001, NEW-W2LightClient-0005, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, NEW-W2LightClient-0002, NEW-W2LightClient-0040, LC-0058, LC-0059, LC-0069, LC-0070, LC-0063, LC-0064, LC-0065, LC-0096, LC-0097, NEW-W2LightClient-0011, LC-0089, LC-0088, LC-0073, NEW-W2LightClient-0039, LC-0072, LC-0101, LC-0099, LC-0100, NEW-W2LightClient-0012, LC-0104, LC-0105, LC-0106, LC-0107, LC-0108, LC-0110, LC-0109, LC-0093, LC-0095, LC-0154, LC-0060, LC-0061, LC-0071, LC-0098, SP-0077, NEW-W2LightClient-0010, LC-0085, LC-0092, LC-0091, LC-0090, NEW-W2LightClient-0038, NEW-W2LightClient-0031, LC-0081, LC-0075, LC-0076, LC-0077, LC-0082, LC-0078, LC-0079, LC-0080, LC-0083, LC-0084, LC-0086, LC-0087, LC-0111, LC-0033, LC-0112, LC-0113, LC-0114, NEW-W2LightClient-0043, NEW-W2LightClient-0044, LC-0094, exec:s3-rpc.txt, LC-0062, exec:s3-rpc-retry.txt, NEW-W2LightClient-0046, NEW-W2LightClient-0047, NEW-W2LightClient-0049, NEW-W2LightClient-0050 -->
