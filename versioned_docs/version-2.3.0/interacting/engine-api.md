---
title: Engine API
description: How Nethermind serves the Engine API to a consensus client - ports, JWT, methods by fork, SSZ-REST endpoints and the built-in beacon node.
sidebar_position: 2
---

The Engine API is how a consensus client drives Nethermind: it sends new payloads, updates the fork choice and asks Nethermind to build blocks. Nethermind serves it over JSON-RPC and over SSZ-REST on URLs that require a JWT. You configure the endpoint. The consensus client, or Nethermind's [built-in beacon node](../get-started/running-node/built-in-beacon-node.md), makes the calls.

This page is a reference. To connect a consensus client step by step, see [Consensus clients](../get-started/running-node/consensus-clients.md#engine-api-and-jwt-secret).

## Endpoint

On chains whose chainspec or `Merge.TerminalTotalDifficulty` sets a terminal total difficulty, Nethermind needs at least one URL or the IPC socket to serve the `Engine` namespace. Without one, it stops at startup with exit code 100 and a message that starts `Engine module wasn't configured on any port or on the IPC socket. Nethermind can't work without engine port configured.` The message goes on to suggest serving it over IPC with `JsonRpc.IpcEnabledModules` and `JsonRpc.IpcUnixDomainSocketPath`.

You can expose it in three ways:

| Method                       | Settings                                                                                                                                                                                         | Notes                                                                                                                                                                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dedicated engine URL         | [`JsonRpc.EnginePort`](../fundamentals/configuration.md#jsonrpc-engineport), [`JsonRpc.EngineHost`](../fundamentals/configuration.md#jsonrpc-enginehost)                                         | Built only when JSON-RPC is enabled, `EnginePort` is set and `EngineHost` is not blank. Serves `JsonRpc.EngineEnabledModules` (default `Net`, `Eth`, `Subscribe`, `Web3`) plus `Engine`. The shipped `hoodi` configuration sets `EnginePort` to `8551`. |
| An `AdditionalRpcUrls` entry | [`JsonRpc.AdditionalRpcUrls`](../fundamentals/configuration.md#jsonrpc-additionalrpcurls)                                                                                                        | The shipped `mainnet` configuration uses `http://localhost:8551\|http;ws\|net;eth;subscribe;engine;web3;client`. Nethermind skips such an entry when `EnginePort` is set and `EngineHost` is not blank, even if the engine URL itself was skipped.      |
| IPC                          | [`JsonRpc.IpcUnixDomainSocketPath`](../fundamentals/configuration.md#jsonrpc-ipcunixdomainsocketpath), [`JsonRpc.IpcEnabledModules`](../fundamentals/configuration.md#jsonrpc-ipcenabledmodules) | Add `Engine` to the IPC module list.                                                                                                                                                                                                                    |

The `client` name in the `mainnet` entry, and in the `EngineEnabledModules` of the shipped `hoodi` configuration, matches no namespace in Nethermind 2.3.0. It enables no methods.

`JsonRpc.EngineHost` defaults to `127.0.0.1`. If your consensus client runs on another machine, bind to an interface it can reach:

```bash
nethermind --config hoodi --data-dir /data/nethermind \
  --JsonRpc.EngineHost 0.0.0.0 \
  --JsonRpc.EnginePort 8551 \
  --JsonRpc.JwtSecretFile /secrets/jwt.hex
```

If `JsonRpc.EngineHost` is blank, Nethermind logs a warning that asks you to set it to `127.0.0.1` (consensus client on the same machine) or `0.0.0.0` (on another machine), and skips the engine URL. If the default HTTP or WebSocket URL already uses `JsonRpc.EnginePort` (compared by port only), it logs `Execution Engine wants port <port>, but port already in use; skipping...`.

Every URL that serves `Engine`:

- requires a JWT, unless its `AdditionalRpcUrls` entry ends in `no-auth`;
- accepts request bodies up to 134217728 bytes (128 MiB), instead of `JsonRpc.MaxRequestBodySize`;
- processes the requests of one WebSocket connection one at a time, in order (IPC does the same when its namespaces include `Engine`).

A URL that requires a JWT also:

- checks the `Host` header against [`JsonRpc.EngineAllowedHosts`](../fundamentals/configuration.md#jsonrpc-engineallowedhosts) (default `*`); a `no-auth` URL uses `JsonRpc.AllowedHosts` instead;
- is exempt from `JsonRpc.MaxBatchSize`; a `no-auth` URL is not.

The dedicated engine URL also serves WebSocket when `Init.WebSocketsEnabled` is `true`. An `AdditionalRpcUrls` entry serves only the endpoints it lists, so add `ws` to get WebSocket. On the default URL, WebSocket follows `JsonRpc.WebSocketsPort`.

See [URLs](./json-rpc-server.md#urls) for how Nethermind builds its URL list.

## JWT

Each request carries `Authorization: Bearer <token>`. The token is a JSON Web Token (JWT) signed with HMAC-SHA256 (`HS256`), keyed with the 32 bytes the hex secret decodes to. Its payload needs an `iat` (issued-at) claim set to the current Unix time; an `exp` claim is optional. Consensus clients build this token for you. To build one yourself, for example to call the endpoint with `curl`:

```bash
SECRET=$(sed 's/^0x//' /secrets/jwt.hex | tr -d '\n')
b64url() { openssl base64 -A | tr '+/' '-_' | tr -d '='; }
HEADER=$(printf '{"alg":"HS256","typ":"JWT"}' | b64url)
PAYLOAD=$(printf '{"iat":%d}' "$(date +%s)" | b64url)
SIG=$(printf '%s.%s' "$HEADER" "$PAYLOAD" | openssl dgst -sha256 -mac HMAC -macopt "hexkey:$SECRET" -binary | b64url)
JWT="$HEADER.$PAYLOAD.$SIG"
```

The token is valid for about a minute, so build a fresh one for each call.

- [`JsonRpc.JwtSecretFile`](../fundamentals/configuration.md#jsonrpc-jwtsecretfile) points to the secret. Unset, Nethermind uses `jwt-secret` in `KeyStore.KeyStoreDirectory` (default `keystore`). With `--data-dir`, that is `<data-dir>/keystore/jwt-secret`; if it is missing and `keystore/jwt-secret` exists in the working directory, Nethermind moves that file there. Without `--data-dir`, an existing `keystore/jwt-secret` under the working directory is used; otherwise the file goes in `keystore/` under the Nethermind executable's directory.
- The file holds 64 hex characters, with an optional `0x` prefix.
- If an authenticated URL is enabled and the file is missing or empty, Nethermind generates a random 32-byte secret, creates the directory, writes the secret hex-encoded (mode `0600` on Unix) and logs a warning. If the write fails, it logs an error and rethrows it.
- The token's `iat` claim must be within ±60 seconds of the node's clock. If the token has an `exp` claim, it is rejected once that time passes.

Point your consensus client at the same file. See [JWT authentication](./json-rpc-server.md#jwt-authentication).

## Methods by fork

`engine_exchangeCapabilities` lets the consensus client and Nethermind agree on the methods both support. Nethermind builds its answer once, from every fork scheduled in the chain specification, not only the current one. The answer lists every enabled JSON-RPC method and SSZ-REST path, whatever list the consensus client sends.

| Enabled when the chain has    | JSON-RPC methods                                                                                                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Always                        | `engine_forkchoiceUpdatedV1`, `engine_getPayloadV1`, `engine_newPayloadV1`, `engine_getClientVersionV1`. `engine_exchangeTransitionConfigurationV1` is advertised only while EIP-4844 is not scheduled. |
| Withdrawals                   | `engine_forkchoiceUpdatedV2`, `engine_getPayloadV2`, `engine_newPayloadV2`, `engine_getPayloadBodiesByHashV1`, `engine_getPayloadBodiesByRangeV1`                                                       |
| EIP-4844                      | `engine_forkchoiceUpdatedV3`, `engine_getPayloadV3`, `engine_newPayloadV3`, `engine_getBlobsV1`                                                                                                         |
| Execution requests (EIP-7685) | `engine_getPayloadV4`, `engine_newPayloadV4`, `engine_newPayloadWithWitnessV4`                                                                                                                          |
| EIP-7594 (PeerDAS)            | `engine_getPayloadV5`, `engine_getBlobsV2`, `engine_getBlobsV3`                                                                                                                                         |
| EIP-7928                      | `engine_getPayloadV6`, `engine_newPayloadV5`, `engine_getPayloadBodiesByHashV2`, `engine_getPayloadBodiesByRangeV2`, `engine_newPayloadWithWitnessV5`                                                   |
| EIP-7843                      | `engine_forkchoiceUpdatedV4`, `engine_getBlobsV4`                                                                                                                                                       |
| EIP-7805                      | `engine_newPayloadV6`, `engine_getInclusionListV1`, `engine_forkchoiceUpdatedV5`, `engine_newPayloadWithWitnessV6`                                                                                      |

`engine_exchangeCapabilities` itself is always available and is not part of its own answer. Across all plugins, Nethermind 2.3.0 declares 33 `engine_` methods, including `engine_signalSuperchainV1` for OP Stack chains. Taiko chains also serve `taikoAuth_` and `taikoDebug_` methods in the `Engine` namespace. The Merge plugin also registers `testing_buildBlockV1` and `testing_commitBlockV1` in the `Testing` namespace.

For parameters and examples, see the [engine namespace reference](./json-rpc-ns/engine.md).

## SSZ-REST

Nethermind also serves the Engine API as SSZ-encoded REST under `/engine/v1/`. It is served on every JWT-authenticated HTTP URL, next to JSON-RPC: the engine URL and any URL that serves `Engine` without `no-auth`. On other URLs, requests to `/engine/v1/` go to the JSON-RPC handler instead. There is no setting to turn it on or off: it loads with the Merge plugin, and with the AuRa Merge, Optimism and Taiko plugins. `engine_exchangeCapabilities` advertises the SSZ-REST paths along with the JSON-RPC methods.

| Method and path                               | JSON-RPC equivalent                                                |
| --------------------------------------------- | ------------------------------------------------------------------ |
| `POST /engine/v1/payloads`                    | `engine_newPayloadV*`                                              |
| `GET /engine/v1/payloads/{payloadId}`         | `engine_getPayloadV*`                                              |
| `POST /engine/v1/forkchoice`                  | `engine_forkchoiceUpdatedV*`                                       |
| `POST /engine/v1/bodies/hash`                 | `engine_getPayloadBodiesByHashV*`                                  |
| `GET /engine/v1/bodies?from=&count=`          | `engine_getPayloadBodiesByRangeV*`                                 |
| `POST /engine/v1/blobs/v1` to `/blobs/v4`     | `engine_getBlobsV1` to `engine_getBlobsV4`                         |
| `POST /engine/v1/payloads/witness`            | `engine_newPayloadWithWitnessV5`, `engine_newPayloadWithWitnessV6` |
| `GET /engine/v1/payloads/{payloadId}/witness` | None (SSZ-REST only)                                               |
| `GET /engine/v1/inclusion_list`               | `engine_getInclusionListV1`                                        |
| `GET /engine/v1/identity`                     | `engine_getClientVersionV1`                                        |
| `GET /engine/v1/capabilities`                 | `engine_exchangeCapabilities` (SSZ-REST endpoint)                  |

`engine_exchangeTransitionConfigurationV1` and `engine_newPayloadWithWitnessV4` have no SSZ-REST path.

### Requests

- Fork-scoped endpoints select the fork with the `Eth-Execution-Version` header. Accepted values: `paris`, `shanghai`, `cancun`, `prague`, `osaka`, `amsterdam`, `bogota`. Each is the lowercase name of an execution-layer fork. `amsterdam` and `bogota` are the forks after Osaka: Amsterdam adds block-level access lists (EIP-7928), and Bogota adds inclusion lists (EIP-7805) on top of it.
- The blobs endpoint is versioned by its path (`/blobs/v1` to `/blobs/v4`) and takes no fork header.
- `POST` bodies use `Content-Type: application/octet-stream`.
- A `GET` without an `Accept` header is accepted. `GET /engine/v1/capabilities` and `GET /engine/v1/identity` skip the `Accept` check, and `capabilities` answers in `application/json`.

```bash
curl -s -H "Authorization: Bearer $JWT" http://127.0.0.1:8551/engine/v1/capabilities
```

### Limits

| Limit                              | Value                   |
| ---------------------------------- | ----------------------- |
| Request body                       | 67108864 bytes (64 MiB) |
| Blocks per bodies request          | 32                      |
| Versioned hashes per blobs request | 128                     |

### Errors

Errors use `application/problem+json` (RFC 7807).

| Status | Cause                                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 400    | Missing or unsupported `Eth-Execution-Version`, endpoint not available in that fork, or a malformed SSZ body (problem type `/engine-api/errors/ssz-decode-error`). |
| 401    | Missing or invalid JWT.                                                                                                                                            |
| 404    | Unknown endpoint.                                                                                                                                                  |
| 413    | Body too large, or `count` above the bodies limit.                                                                                                                 |
| 415    | Wrong `Content-Type` on `POST`, or an `Accept` header that refuses `application/octet-stream`.                                                                     |
| 503    | The node is shutting down.                                                                                                                                         |

### Metrics

SSZ-REST exports these Prometheus counters. See [Metrics](../monitoring/metrics/metrics.md).

- `execution_engine_ssz_rest_requests_total`
- `execution_engine_ssz_rest_requests_success_total`
- `execution_engine_ssz_rest_requests_client_error_total`
- `execution_engine_ssz_rest_requests_server_error_total`
- `execution_engine_ssz_rest_decode_failures_total`
- `execution_engine_ssz_rest_request_bytes_total`

## Built-in beacon node

The [built-in beacon node](../get-started/running-node/built-in-beacon-node.md) runs inside the Nethermind process and calls the Engine API in-process, not over HTTP. Some calls depend on Gloas, the consensus-layer half of the Glamsterdam upgrade (Amsterdam is the execution-layer half). From Gloas, the execution payload travels apart from the beacon block, as a signed execution payload envelope. Custody columns are the PeerDAS (EIP-7594) data columns the node custodies and serves, derived from its node id and [`BeaconChain.CustodyGroupCount`](../fundamentals/configuration.md#beaconchain-custodygroupcount).

| Call                         | When                                                      |
| ---------------------------- | --------------------------------------------------------- |
| `engine_newPayloadV4`        | For each beacon block's execution payload.                |
| `engine_forkchoiceUpdatedV3` | Before the Gloas fork. 8-second timeout.                  |
| `engine_forkchoiceUpdatedV4` | From the Gloas fork, carrying the node's custody columns. |
| `engine_newPayloadV5`        | For each execution payload envelope, from the Gloas fork. |
| `engine_getBlobsV2`          | To recover blobs locally.                                 |

These in-process calls never count as an external consensus client. An external client is detected only when it calls `engine_newPayloadV1`-`V6` or `engine_forkchoiceUpdatedV1`-`V5` and the call succeeds.

```mermaid
flowchart TD
  A["External client calls newPayload or forkchoiceUpdated"] --> B{"Call succeeds?"}
  B -- No --> Z["Not counted"]
  B -- Yes --> C{"BeaconChain.DisableOnExternalCl"}
  C -- "true (default)" --> D["Built-in driver stops until restart<br/>Beacon API stops with it"]
  C -- false --> E["Warning logged once<br/>both clients may update the head"]
```

With the default `BeaconChain.DisableOnExternalCl = true`, the first such call waits for in-flight built-in calls to finish, then stops the built-in driver until restart and logs `External consensus client detected on the engine API - disabling the embedded beacon chain driver until restart`. With `false`, Nethermind logs `External consensus client detected while the embedded beacon chain driver remains enabled; both clients may update the execution head` and keeps both running.

The built-in beacon node's own Beacon API is a separate listener without JWT. Do not confuse it with the Engine API. When it is bound to loopback, it rejects non-loopback `Host` headers with HTTP 400 and cross-origin browser requests with HTTP 403.

## Related

- [JSON-RPC server](./json-rpc-server.md)
- [Engine API proxy](../tools/engine-api-proxy.md)
- [Exit codes](../troubleshooting/exit-codes.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: RPC-0007, RPC-0023, RPC-0024, RPC-0161, RPC-0162, RPC-0163, RPC-0165, RPC-0167, RPC-0169, RPC-0171, RPC-0173, RPC-0175, RPC-0177, RPC-0179, RPC-0181, RPC-0183, RPC-0185, RPC-0187, RPC-0189, RPC-0191, RPC-0193, RPC-0195, RPC-0197, RPC-0199, RPC-0201, RPC-0203, RPC-0205, RPC-0207, RPC-0209, RPC-0211, RPC-0213, RPC-0215, RPC-0217, RPC-0219, RPC-0221, RPC-0223, RPC-0225, RPC-0226, RPC-0493, RPC-0495, RPC-0584, RPC-0585, RPC-0586, RPC-0587, RPC-0588, RPC-0589, RPC-0590, RPC-0591, RPC-0592, RPC-0593, RPC-0594, RPC-0609, RPC-0610, RPC-0636, RPC-0637, RPC-0639, RPC-0641, RPC-0645, RPC-0666, RPC-0667, RPC-0687, RPC-0698, RPC-0699, RPC-0700, RPC-0701, RPC-0702, RPC-0703, RPC-0746, RPC-0747, RPC-0748, RPC-0749, RPC-0750, RPC-0751, RPC-0752, RPC-0753, RPC-0754, RPC-0755, RPC-0756, RPC-0757, RPC-0758, RPC-0759, RPC-0760, RPC-0761, RPC-0762, RPC-0763, RPC-0764, RPC-0765, RPC-0766, RPC-0767, RPC-0768, RPC-0769, RPC-0770, RPC-0771, RPC-0772, CFG-0197, CFG-0212, CFG-0213, CFG-0228, OPS-0048, OPS-0050, OPS-0051, OPS-0052, OPS-0054, OPS-0055, BCN-0020, BCN-0107, BCN-0111, BCN-0112, BCN-0113, BCN-0114, BCN-0115, BCN-0116, BCN-0117, NEW-W1OpsValidators-0019, NEW-W3Interacting-0001, NEW-W3Interacting-0002, NEW-W3Interacting-0004, NEW-W3Interacting-0006, NEW-W3Interacting-0015, NEW-W3Interacting-0020, NEW-W3Interacting-0021, NEW-W3Interacting-0022, NEW-W3Interacting-0062, NEW-W3Interacting-0063, NEW-W3Interacting-0064, NEW-W3Interacting-0066, NEW-W3Interacting-0072, NEW-W2Engine-0024, NEW-W1GetStarted-0009, NEW-W2Overview-0001, BLK-0058, EVM-0038, BCN-0008, RPC-0613 -->
