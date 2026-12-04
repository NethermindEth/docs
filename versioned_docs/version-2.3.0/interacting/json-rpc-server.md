---
title: JSON-RPC server
description: Configure the Nethermind JSON-RPC server, its HTTP, WebSocket and IPC transports, URLs, namespaces, JWT, request limits, access control and errors.
sidebar_position: 0
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

You talk to Nethermind over JSON-RPC 2.0. The server listens on HTTP, WebSocket and an IPC socket. It groups methods into namespaces, also called modules: `eth_call` belongs to the `eth` namespace. This page shows how to turn the server on, which URLs it opens, which namespaces each URL serves, and which limits apply. For the methods themselves, see the [JSON-RPC namespaces](#namespaces) reference.

All settings on this page are `JsonRpc.*` keys. Set them on the command line as `--JsonRpc.<Key> <value>`, as `NETHERMIND_JSONRPCCONFIG_<KEY>` environment variables, or in the `JsonRpc` section of a configuration file. See [Command-line options](../fundamentals/command-line.md) and the [configuration reference](../fundamentals/configuration.md#jsonrpc).

## Quick start

The server is off by default. Most shipped network configurations turn it on, including `mainnet`, `sepolia` and `hoodi`. If yours does not, turn it on with [`JsonRpc.Enabled`](../fundamentals/configuration.md#jsonrpc-enabled):

```bash
nethermind --config <network> --data-dir /data/nethermind --JsonRpc.Enabled true
```

With the defaults, the server answers HTTP and WebSocket requests on `http://127.0.0.1:8545`:

```bash
curl -s -X POST -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_blockNumber","params":[]}' \
  http://127.0.0.1:8545
```

## Transports

| Transport | Turn on with                                        | Default address           | Subscriptions |
| --------- | --------------------------------------------------- | ------------------------- | ------------- |
| HTTP      | `JsonRpc.Enabled`                                   | `127.0.0.1:8545`          | No            |
| WebSocket | `JsonRpc.Enabled` and `Init.WebSocketsEnabled` (on) | Same as HTTP              | Yes           |
| IPC       | `JsonRpc.IpcUnixDomainSocketPath`                   | None until you set a path | Yes           |

`eth_subscribe`, `eth_unsubscribe`, `admin_subscribe` and `admin_unsubscribe` are not available over HTTP. Use WebSocket or IPC for them.

### HTTP

HTTP binds to [`JsonRpc.Host`](../fundamentals/configuration.md#jsonrpc-host) (default `127.0.0.1`) and [`JsonRpc.Port`](../fundamentals/configuration.md#jsonrpc-port) (default `8545`). To accept connections from other machines, set `JsonRpc.Host` to `0.0.0.0` and read [Access control](#access-control) first.

### WebSocket

WebSocket is on whenever the HTTP server is on, because [`Init.WebSocketsEnabled`](../fundamentals/configuration.md#init-websocketsenabled) defaults to `true`. [`JsonRpc.WebSocketsPort`](../fundamentals/configuration.md#jsonrpc-websocketsport) defaults to the value of `JsonRpc.Port`. When the two ports are equal, one URL serves both HTTP and WebSocket. When they differ, Nethermind opens a separate WebSocket URL on `JsonRpc.WebSocketsPort`. To turn WebSocket off, set `Init.WebSocketsEnabled` to `false`.

### IPC socket

Nethermind serves IPC over a Unix domain socket. Set [`JsonRpc.IpcUnixDomainSocketPath`](../fundamentals/configuration.md#jsonrpc-ipcunixdomainsocketpath) to turn it on:

```bash
nethermind --config mainnet --data-dir /data/nethermind \
  --JsonRpc.IpcUnixDomainSocketPath /data/nethermind/nethermind.ipc
```

- [`JsonRpc.IpcEnabledModules`](../fundamentals/configuration.md#jsonrpc-ipcenabledmodules) lists the namespaces for IPC. If you leave it unset or empty, IPC serves `JsonRpc.EnabledModules`.
- [`JsonRpc.RestrictIpcSocketPermissions`](../fundamentals/configuration.md#jsonrpc-restrictipcsocketpermissions) (default `true`) makes the socket file owner-only (`0600`) on Linux and macOS. If you set it to `false`, Nethermind warns that any local user can connect.
- IPC requests count as authenticated, so [`JsonRpc.MaxBatchSize`](#request-limits-and-timeouts) does not apply to them.

## URLs

Nethermind builds its list of listening URLs from four sources. Each URL has its own namespace list, and a request can only call namespaces enabled on the URL it arrived on.

```mermaid
flowchart LR
  A["JsonRpc.Host + JsonRpc.Port<br/>JsonRpc.EnabledModules"] --> D["Default URL<br/>HTTP + WebSocket"]
  B["JsonRpc.EngineHost + JsonRpc.EnginePort<br/>JsonRpc.EngineEnabledModules + Engine"] --> E["Engine URL<br/>JWT required"]
  C["JsonRpc.AdditionalRpcUrls"] --> F["Extra URLs<br/>one per entry"]
  G["JsonRpc.IpcUnixDomainSocketPath<br/>JsonRpc.IpcEnabledModules"] --> H["IPC socket"]
```

- **Default URL.** HTTP on `JsonRpc.Host:JsonRpc.Port`, plus WebSocket as described above. If `JsonRpc.EnabledModules` includes `Engine`, the default URL requires a JWT and accepts the larger Engine API request body.
- **Engine URL.** Built only when JSON-RPC is enabled, [`JsonRpc.EnginePort`](../fundamentals/configuration.md#jsonrpc-engineport) is set and [`JsonRpc.EngineHost`](../fundamentals/configuration.md#jsonrpc-enginehost) (default `127.0.0.1`) is not blank. It always requires a JWT and serves [`JsonRpc.EngineEnabledModules`](../fundamentals/configuration.md#jsonrpc-engineenabledmodules) (default `Net`, `Eth`, `Subscribe`, `Web3`) plus `Engine`. It also serves WebSocket when `Init.WebSocketsEnabled` is `true`. If the default HTTP or WebSocket URL already uses the port (compared by port only), Nethermind logs `Execution Engine wants port <port>, but port already in use; skipping...` and does not open it.
- **Additional URLs.** One URL for each entry in [`JsonRpc.AdditionalRpcUrls`](../fundamentals/configuration.md#jsonrpc-additionalrpcurls). See the format below.
- **IPC socket.** See [IPC socket](#ipc-socket).

### `JsonRpc.AdditionalRpcUrls` format

Each entry has three or four parts separated by `|`:

```text
scheme://host:port|endpoints|modules[|no-auth]
```

| Part      | Rules                                                                                                                                                            |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL       | An absolute `http` or `https` URL with a nonzero port and no path beyond `/`.                                                                                    |
| endpoints | `;`-separated, case-insensitive: `http` and `https` mean HTTP, `ws` and `wss` mean WebSocket. Other values are ignored; at least one valid endpoint is required. |
| modules   | `;`-separated namespace names. Matching is case-insensitive.                                                                                                     |
| `no-auth` | Optional. An entry that lists `engine` requires a JWT unless you add this fourth part. Any other fourth value is a format error.                                 |

The shipped `mainnet` configuration uses an entry to open the Engine API on port 8551:

```text
http://localhost:8551|http;ws|net;eth;subscribe;engine;web3;client
```

The `client` name in this entry matches no namespace in Nethermind 2.3.0, so it enables no methods.

Nethermind skips an entry, logs why, and keeps running when:

- the entry has a format error;
- its port is already in use by another URL;
- it lists only `ws` endpoints and WebSockets are off (an entry with both `http` and `ws` keeps `http`);
- it lists `engine` while `JsonRpc.EnginePort` is set and `JsonRpc.EngineHost` is not blank, even if the Engine URL itself was skipped.

Pass several entries as a comma-separated list, for example `--JsonRpc.AdditionalRpcUrls "http://127.0.0.1:8547|http|eth;net,http://127.0.0.1:8548|ws|eth;subscribe"`.

## Namespaces

[`JsonRpc.EnabledModules`](../fundamentals/configuration.md#jsonrpc-enabledmodules) sets the namespaces on the default URL. Its default is `Eth`, `Subscribe`, `Trace`, `TxPool`, `Web3`, `Proof`, `Net`, `Parity`, `Health`, `Rpc`. Names are case-insensitive. To add `debug` and `admin` on the default URL, repeat the whole list:

```bash
--JsonRpc.EnabledModules "[Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,Debug,Admin]"
```

Calling a method whose namespace is off on that URL returns `-32601`. Over HTTP and WebSocket, the message names the namespace and the setting to change; IPC uses a different message. A namespace must also be available on the node: some exist only on certain chains or when a plugin is on.

| Namespace (`EnabledModules` value) | Method prefix                          | On by default   | Available when                                                                                 | Reference                                                                                                    |
| ---------------------------------- | -------------------------------------- | --------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `Admin`                            | `admin_`                               | No              | Always                                                                                         | [admin](./json-rpc-ns/admin.md)                                                                              |
| `Clique`                           | `clique_`                              | No              | The chain uses Clique                                                                          | [clique](./json-rpc-ns/clique.md)                                                                            |
| `Debug`                            | `debug_`                               | No              | Always                                                                                         | [debug](./json-rpc-ns/debug.md)                                                                              |
| `Engine`                           | `engine_`, `taikoAuth_`, `taikoDebug_` | Engine URL only | `Merge.Enabled` (default `true`) on a chain whose seal engine is BeaconChain, Clique or Ethash | [engine](./json-rpc-ns/engine.md), [Engine API](./engine-api.md)                                             |
| `Eth`                              | `eth_`, `taiko_`                       | Yes             | Always                                                                                         | [eth](./json-rpc-ns/eth.md)                                                                                  |
| `Evm`                              | `evm_`                                 | No              | Always                                                                                         | [evm](./json-rpc-ns/evm.md)                                                                                  |
| `Flashbots`                        | `flashbots_`                           | No              | `Flashbots.Enabled` (default `false`)                                                          | [flashbots](./json-rpc-ns/flashbots.md)                                                                      |
| `Health`                           | `health_`                              | Yes             | Always                                                                                         | [health](./json-rpc-ns/health.md)                                                                            |
| `LogIndex`                         | `logIndex_`                            | No              | Always                                                                                         | [logindex](./json-rpc-ns/logindex.md)                                                                        |
| `Net`                              | `net_`                                 | Yes             | Always                                                                                         | [net](./json-rpc-ns/net.md)                                                                                  |
| `Optimism`                         | `optimism_`                            | No              | OP Stack chains with `Optimism.ClEnabled` (default `false`)                                    | [optimism](./json-rpc-ns/optimism.md)                                                                        |
| `Ots`                              | `ots_`                                 | No              | `TraceStore.Enabled` (default `false`)                                                         | [ots](./json-rpc-ns/ots.md), [Otterscan API](./otterscan.md)                                                 |
| `Overlay`                          | `overlay_`                             | No              | Always                                                                                         | [overlay](./json-rpc-ns/overlay.md)                                                                          |
| `Parity`                           | `parity_`                              | Yes             | Always                                                                                         | [parity](./json-rpc-ns/parity.md)                                                                            |
| `Personal`                         | `personal_`                            | No              | Always                                                                                         | [personal](./json-rpc-ns/personal.md)                                                                        |
| `Proof`                            | `proof_`                               | Yes             | Always                                                                                         | [proof](./json-rpc-ns/proof.md)                                                                              |
| `Rbuilder`                         | `rbuilder_`                            | No              | `Flashbots.Enabled` (default `false`)                                                          | [rbuilder](./json-rpc-ns/rbuilder.md)                                                                        |
| `Rpc`                              | `rpc_`                                 | Yes             | Always                                                                                         | [rpc](./json-rpc-ns/rpc.md)                                                                                  |
| `Subscribe`                        | `eth_subscribe`, `eth_unsubscribe`     | Yes             | Always (WebSocket and IPC only)                                                                | [eth_subscribe](./json-rpc-ns/eth.md#eth_subscribe), [eth_unsubscribe](./json-rpc-ns/eth.md#eth_unsubscribe) |
| `Testing`                          | `testing_`                             | No              | As `Engine`                                                                                    | [testing](./json-rpc-ns/testing.md)                                                                          |
| `Trace`                            | `trace_`                               | Yes             | Always                                                                                         | [trace](./json-rpc-ns/trace.md), [Tracing](./tracing.md)                                                     |
| `TrustedInput`                     | `trustedinput_`                        | No              | `TrustedInput.Enabled` (default `false`)                                                       | [trustedinput](./json-rpc-ns/trustedinput.md)                                                                |
| `TxPool`                           | `txpool_`                              | Yes             | Always                                                                                         | [txpool](./json-rpc-ns/txpool.md)                                                                            |
| `Web3`                             | `web3_`                                | Yes             | Always                                                                                         | [web3](./json-rpc-ns/web3.md)                                                                                |
| `Xdc`                              | `XDPoS_`                               | No              | The chain uses XDPoS                                                                           | [xdc](./json-rpc-ns/xdc.md)                                                                                  |

Nethermind 2.3.0 declares 265 JSON-RPC methods across all plugins. `parity_setEngineSigner`, `parity_setEngineSignerSecret` and `parity_clearEngineSigner` also require an authenticated URL. Calling them elsewhere returns `-32600` with `The method '<name>' must be authenticated.`

## Engine API

The Engine API connects Nethermind to a consensus client. The consensus client calls it, not you. The shipped `mainnet` and `hoodi` configurations open it on port 8551 with JWT authentication. On chains whose chainspec or `Merge.TerminalTotalDifficulty` sets a terminal total difficulty, Nethermind stops at startup with exit code 100 if no URL and no IPC socket exposes the `Engine` namespace. For ports, methods, SSZ-REST and the built-in beacon node, see [Engine API](./engine-api.md).

## JWT authentication

URLs that expose the `Engine` namespace require a JSON Web Token in the `Authorization: Bearer <token>` header, unless their `AdditionalRpcUrls` entry ends in `no-auth`.

- The token is signed with a 32-byte secret, stored as 64 hex characters with an optional `0x` prefix.
- [`JsonRpc.JwtSecretFile`](../fundamentals/configuration.md#jsonrpc-jwtsecretfile) sets the secret file. If you leave it unset, Nethermind uses `jwt-secret` in `KeyStore.KeyStoreDirectory` (default `keystore`). With `--data-dir`, that is `<data-dir>/keystore/jwt-secret`; if it is missing and `keystore/jwt-secret` exists in the working directory, Nethermind moves that file there. Without `--data-dir`, an existing `keystore/jwt-secret` under the working directory is used; otherwise the file goes in `keystore/` under the Nethermind executable's directory. See [JWT secret](../get-started/running-node/consensus-clients.md#jwt-secret).
- If an authenticated URL is enabled and the file is missing or empty, Nethermind creates a random secret, writes it with mode `0600` on Unix, and logs `The authentication secret file '<path>' was not found or was empty, so it has been automatically created.`
- The token's `iat` (issued-at) claim must be within ±60 seconds of the node's clock. If the token has an `exp` claim, it is rejected once that time passes.

Give the consensus client the same file. Keep both clocks synchronized.

## Request limits and timeouts

| Setting                                   | Default                   | Effect                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JsonRpc.Timeout`                         | `20000` ms                | Time budget that long-running methods apply to each call: `eth_call`, `eth_estimateGas`, `eth_createAccessList`, `eth_simulateV1`, `eth_getLogs`, `debug_` and `trace_` traces, `ots_` and overlay methods, and some `admin_` methods. It applies on authenticated Engine URLs and IPC too. It is not a deadline for every method. A call it cancels fails with `-32016` and `<method> request was canceled due to enabled timeout.` It also bounds the wait for an `eth_call` slot (see `JsonRpc.EthCallMaxConcurrentRequests`). |
| `JsonRpc.MaxRequestBodySize`              | `30000000` bytes          | Request body limit. URLs that expose `Engine` use 134217728 bytes (128 MiB) instead.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `JsonRpc.MaxBatchSize`                    | `1024`                    | Larger batches fail with `-32005` `Batch size limit exceeded`. JWT-authenticated URLs and IPC are exempt.                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `JsonRpc.MaxBatchResponseBodySize`        | `33554432` bytes          | Once a batch response passes this size, the remaining entries return `-32005`.                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `JsonRpc.BatchProcessingConcurrency`      | `4`                       | Consecutive `eth_call`, `eth_estimateGas` and `eth_createAccessList` entries of one batch that run at a time.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `JsonRpc.MaxLogsPerResponse`              | `20000`                   | `eth_getLogs` above the limit returns `-32005`, unless log streaming is on (see [Logs](#logs)). `0` lifts the limit.                                                                                                                                                                                                                                                                                                                                                                                                              |
| `JsonRpc.RequestQueueLimit`               | `500`                     | Calls waiting, node-wide, for an exclusive module instance: `eth_getLogs`, `eth_newFilter`, `eth_newBlockFilter`, `eth_newPendingTransactionFilter`, `eth_uninstallFilter`, the non-sharable `debug_`, `trace_`, `proof_`, `overlay_` and `ots_` methods, and `eth_call`, `eth_estimateGas` and `eth_createAccessList` waiting on `EthCallMaxConcurrentRequests`. A call over the limit fails at once with `-32005` (HTTP 503 for a single HTTP request). `0` disables it.                                                        |
| `JsonRpc.MaxConcurrentSharedRequests`     | `10000`                   | In-flight sharable calls, node-wide, on the `eth`, `debug`, `trace`, `proof`, `overlay` and similar module pools, including `eth_call`, `eth_estimateGas`, `eth_createAccessList`, and `eth_sendRawTransactionSync` while it waits for inclusion. A call over it fails at once with `-32005`. Engine calls are not counted. `0` disables it.                                                                                                                                                                                      |
| `JsonRpc.EthCallMaxConcurrentRequests`    | 4 × logical cores         | `eth_call`, `eth_estimateGas` and `eth_createAccessList` that run at a time. Extra requests wait up to `JsonRpc.Timeout`, then fail with `-32017`. Waiting requests count toward `JsonRpc.RequestQueueLimit`; past it they fail at once with `-32005`.                                                                                                                                                                                                                                                                            |
| `JsonRpc.GasCap`                          | `100000000`               | Gas limit for transactions that RPC calls simulate: `eth_call`, `eth_estimateGas`, `eth_createAccessList`, `eth_simulateV1`, `debug_traceCall*`, `trace_call*`, simulate methods, and proof and overlay calls. It does not affect block execution. `0` or `null` removes the cap.                                                                                                                                                                                                                                                 |
| `JsonRpc.FeeHistoryMaxBlockCount`         | `1024`                    | Block count for `eth_feeHistory`. 1024 is also a hard upper bound.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `JsonRpc.MaxFilters`                      | `10000`                   | Filters installed with `eth_newFilter`, `eth_newBlockFilter` and `eth_newPendingTransactionFilter`. `0` lifts the limit.                                                                                                                                                                                                                                                                                                                                                                                                          |
| `JsonRpc.FiltersTimeout`                  | `900000` ms               | How long a filter may go unused before the periodic cleanup removes it.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `JsonRpc.MaxSubscriptions`                | `10000`                   | `eth_subscribe` and `admin_subscribe` subscriptions across all connections. Calls above it get `-32005`; IPC and authenticated connections are not refused. `0` lifts the limit.                                                                                                                                                                                                                                                                                                                                                  |
| `JsonRpc.MaxSubscriptionsPerConnection`   | `1000`                    | Subscriptions on one WebSocket or IPC connection, authenticated ones included. Calls above it get `-32005`. `0` lifts the limit.                                                                                                                                                                                                                                                                                                                                                                                                  |
| `JsonRpc.MaxSimulateBlocksCap`            | `256`                     | Blocks in one `eth_simulateV1` call.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `JsonRpc.RpcTxFeeCap`                     | `1000000000000000000` wei | Highest fee `eth_signTransaction` signs. `0` disables the cap.                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `JsonRpc.WebSocketsProcessingConcurrency` | `16`                      | Requests one WebSocket connection runs at a time. See below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `JsonRpc.IpcProcessingConcurrency`        | `16`                      | Requests one IPC connection runs at a time. See below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |

On public WebSocket and IPC connections, up to that many pipelined requests run at once and may be answered out of order: match responses by `id`. A batch is one message and is answered in order. Set the concurrency to `1` if your client relies on order, for example when it sends blob transactions with consecutive nonces. WebSocket URLs that are authenticated or serve `Engine` always run requests one at a time, and so does IPC when its namespaces (`IpcEnabledModules`, or `EnabledModules` if that is empty) include `Engine`.

### Slow readers

These limits protect the node from callers that read responses slowly. They apply to unauthenticated URLs only.

- [`JsonRpc.MinResponseDataRate`](../fundamentals/configuration.md#jsonrpc-minresponsedatarate) (default `65536` bytes per second). After a 10-second grace period, Nethermind closes the connection of an HTTP caller that reads more slowly. `0` disables it.
- [`JsonRpc.MaxUnsentResponsesSize`](../fundamentals/configuration.md#jsonrpc-maxunsentresponsessize) (default `536870912` bytes) and [`JsonRpc.MaxUnsentResponsesPerAddress`](../fundamentals/configuration.md#jsonrpc-maxunsentresponsesperaddress) (default `8`) cap written but unsent HTTP responses, in total and per remote address.
- [`JsonRpc.MaxUnsentWebSocketResponseSize`](../fundamentals/configuration.md#jsonrpc-maxunsentwebsocketresponsesize) (default `67108864` bytes) closes a WebSocket connection when an unsent response is larger, or when its send takes longer than `JsonRpc.Timeout` plus one second per 64 KiB, at most five minutes more.
- [`JsonRpc.BufferResponses`](../fundamentals/configuration.md#jsonrpc-bufferresponses) (default `false`) buffers each HTTP response so it is sent with `Content-Length` instead of chunked transfer encoding. This can slow large responses. Buffered responses are limited to 2 GB. Single responses on authenticated URLs are never buffered.

## Access control

| Setting                                                                                                   | Default               | Effect                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`JsonRpc.CorsOrigins`](../fundamentals/configuration.md#jsonrpc-corsorigins)                             | `*`                   | CORS origins. Also applies to WebSocket handshakes on every URL: an `Origin` the policy does not allow gets HTTP 403. A handshake with a missing or empty `Origin` is accepted.                                                                                                                                                                   |
| [`JsonRpc.AllowedHosts`](../fundamentals/configuration.md#jsonrpc-allowedhosts)                           | `*`                   | `Host` header names accepted on unauthenticated URLs, without scheme or port, for example `localhost` or `*.example.com`. Matching ignores port and case. Other names get HTTP 403 `invalid host specified`. IP addresses and a missing `Host` header always pass.                                                                                |
| [`JsonRpc.EngineAllowedHosts`](../fundamentals/configuration.md#jsonrpc-engineallowedhosts)               | `*`                   | The same rules for authenticated (Engine API) URLs.                                                                                                                                                                                                                                                                                               |
| [`JsonRpc.TrustedProxyNetworks`](../fundamentals/configuration.md#jsonrpc-trustedproxynetworks)           | `[]`                  | IPv4 CIDRs of reverse proxies. For the per-address unsent-response limits, Nethermind takes the right-most `X-Forwarded-For` address that is not itself a trusted proxy. Loopback proxies are always trusted. Your proxy must append its caller's address.                                                                                        |
| [`JsonRpc.AdditionalTrustedNetworks`](../fundamentals/configuration.md#jsonrpc-additionaltrustednetworks) | `[]`                  | Extra IPv4 CIDRs treated as trusted local sources. Loopback and the RFC 1918 ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) are always trusted. Malformed or IPv6 entries are ignored with a warning.                                                                                                                                   |
| [`JsonRpc.CallsFilterFilePath`](../fundamentals/configuration.md#jsonrpc-callsfilterfilepath)             | `Data/jsonrpc.filter` | A file with one regular expression per line. A method is allowed if any line matches its name, case-insensitively and anywhere in the name: `eth_call` also allows longer names that contain it, so use `^eth_call$` to pin one. A blank line allows everything. If the file does not exist (the default file is not shipped), no filter applies. |

To stop web pages from calling a node bound to a public interface, set both `AllowedHosts` and `CorsOrigins`. See also [Security](../fundamentals/security.md).

## Errors

Nethermind returns standard JSON-RPC 2.0 errors plus Ethereum-specific codes.

| Code     | Name                         | When                                                                                    |
| -------- | ---------------------------- | --------------------------------------------------------------------------------------- |
| `-32700` | ParseError                   | The request is not valid JSON.                                                          |
| `-32600` | InvalidRequest               | The request is malformed, or a method that needs authentication is called without it.   |
| `-32601` | MethodNotFound               | The method does not exist, or its namespace is off on this URL.                         |
| `-32602` | InvalidParams                | Wrong parameters.                                                                       |
| `-32603` | InternalError                | An internal failure.                                                                    |
| `-32000` | Default                      | Generic error, also used for invalid input, execution errors and rejected transactions. |
| `-32001` | StandardResourceNotFound     | The requested resource was not found.                                                   |
| `-32002` | ResourceUnavailable          | The resource exists but is not available.                                               |
| `-32005` | LimitExceeded                | A batch, log, response-size or concurrency limit was hit.                               |
| `-32015` | VMError                      | EVM error.                                                                              |
| `-32016` | Timeout                      | The call ran past its `JsonRpc.Timeout` budget.                                         |
| `-32017` | ModuleTimeout                | No instance of a pooled namespace was free in time.                                     |
| `-32020` | AccountLocked                | The account is locked.                                                                  |
| `-38010` | NonceTooLow                  | Transaction nonce is too low.                                                           |
| `-38011` | NonceTooHigh                 | Transaction nonce is too high.                                                          |
| `-38012` | FeeCapBelowBaseFee           | The fee cap is below the base fee.                                                      |
| `-38013` | IntrinsicGas                 | The gas limit is below the intrinsic gas.                                               |
| `-38014` | InsufficientFunds            | The sender cannot pay.                                                                  |
| `-38015` | BlockGasLimitReached         | The block gas limit was reached.                                                        |
| `-38020` | InvalidInputBlocksOutOfOrder | `eth_simulateV1`: blocks out of order.                                                  |
| `-38021` | BlockTimestampNotIncreased   | `eth_simulateV1`: timestamps do not increase.                                           |
| `-38022` | MovePrecompileSelfReference  | `eth_simulateV1`: a precompile moved onto itself.                                       |
| `-38024` | SenderIsNotEoa               | The sender is not an externally owned account.                                          |
| `-38025` | MaxInitCodeSizeExceeded      | Init code is too large.                                                                 |
| `-38026` | ClientLimitExceededError     | A client-side limit was exceeded.                                                       |
| `-39001` | UnknownBlockError            | The block is unknown.                                                                   |
| `3`      | ExecutionReverted            | Execution reverted.                                                                     |
| `4`      | TxSyncTimeout                | `eth_sendRawTransactionSync` timed out.                                                 |
| `4444`   | PrunedHistoryUnavailable     | The requested history was pruned.                                                       |
| `4445`   | UnavailableBeforeFork        | The data does not exist before a fork.                                                  |

For common RPC problems, see [Troubleshooting RPC](../troubleshooting/rpc.md).

## Methods flagged as not implemented

Twelve methods carry an `IsImplemented = false` flag in the 2.3.0 source. The flag has no effect at runtime: Nethermind still routes these methods, and their behavior varies.

| Method                                                                                       | Behavior in 2.3.0                                     |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `admin_setSolc`                                                                              | Deprecated no-op. Returns `true`.                     |
| `debug_getFromDb`                                                                            | Reads a value from a named database.                  |
| `engine_signalSuperchainV1`                                                                  | Handled by the Optimism engine module.                |
| `eth_coinbase`                                                                               | Returns `0x0000000000000000000000000000000000000000`. |
| `eth_maxPriorityFeePerGas`                                                                   | Returns the gas price oracle's estimate.              |
| `eth_snapshot`                                                                               | Returns the error `eth_snapshot not supported`.       |
| `optimism_outputAtBlock`, `optimism_rollupConfig`, `optimism_syncStatus`, `optimism_version` | Registered only when `Optimism.ClEnabled` is `true`.  |
| `personal_ecRecover`                                                                         | Recovers the signer of an EIP-191 message.            |
| `personal_sign`                                                                              | Signs with a wallet account.                          |

`debug_traceBlockFromFile`, `debug_dumpBlock`, `debug_gcStats`, `debug_memStats`, `debug_seedHash` and `personal_sendTransaction` are not defined in 2.3.0 and return `-32601`.

## Read configuration over RPC

[`debug_getConfigValue`](./json-rpc-ns/debug.md#debug_getconfigvalue) returns one configuration value. It needs the `Debug` namespace.

- `category` is case-insensitive and accepts the name with or without the `Config` suffix: `JsonRpc` and `JsonRpcConfig` both work.
- `name` is the key name, case-insensitive.
- If the CLI, an environment variable or the configuration file sets the key, the method returns that raw string. Otherwise it returns the effective value.
- It returns `null` for an unknown key and for keys marked sensitive.

```bash
cast rpc --rpc-url http://localhost:8545 debug_getConfigValue JsonRpc EnabledModules
```

## Requests

Nethermind supports JSON-RPC 2.0 batch requests. You can send requests with generic tools such as [curl](https://curl.se) and [Postman](https://www.postman.com), with [Cast](https://getfoundry.sh/cast/overview), or with libraries such as [Ethers.js](https://ethers.org) and [Viem](https://viem.sh).

<Tabs groupId="lib">
<TabItem value="cast" label="Cast">

The following example uses the [`eth_getBalance`](./json-rpc-ns/eth.md#eth_getbalance) method to check the balance of the specified account:

```bash
# Assuming Nethermind is running locally using the default port of 8545
cast rpc --rpc-url http://localhost:8545 eth_getBalance 0x00000000219ab540356cbb839cbe05303d7705fa latest

# Alternatively, use the dedicated balance command.
# Note that the output format differs from the one above.
cast balance 0x00000000219ab540356cbb839cbe05303d7705fa --ether --rpc-url http://localhost:8545
```

Similarly, use the [`eth_getBlockByNumber`](./json-rpc-ns/eth.md#eth_getblockbynumber) method to fetch the specified block data, including transactions:

```bash
# Assuming Nethermind is running locally using the default port of 8545
cast rpc --rpc-url http://localhost:8545 eth_getBlockByNumber latest true

# Alternatively, use the dedicated block command
cast block latest --rpc-url http://localhost:8545
```

For more information, see [Cast documentation](https://getfoundry.sh/cast/reference/cast).

</TabItem>
<TabItem value="ethers" label="Ethers.js">

:::note
Examples are based on Ethers.js v6.
:::

The following example uses the [`eth_getBalance`](./json-rpc-ns/eth.md#eth_getbalance) method to check the balance of the specified account:

```js
import { JsonRpcProvider, formatEther } from 'ethers';

// Assuming Nethermind is running locally using the default port of 8545
const provider = new JsonRpcProvider('http://localhost:8545');

// Use the low-level API to send the request
let balance = await provider.send('eth_getBalance', [
  '0x00000000219ab540356cbb839cbe05303d7705fa',
  'latest'
]);
console.log('Balance:', formatEther(balance));

// Use the high-level API to send the request.
// Note that the return type may differ from the one of the low-level API.
balance = await provider.getBalance('0x00000000219ab540356cbb839cbe05303d7705fa', 'latest');
console.log('Balance:', formatEther(balance));
```

Similarly, use the [`eth_getBlockByNumber`](./json-rpc-ns/eth.md#eth_getblockbynumber) method to fetch the specified block data, including transactions:

```js
import { JsonRpcProvider } from 'ethers';

// Assuming Nethermind is running locally using the default port of 8545
const provider = new JsonRpcProvider('http://localhost:8545');

// Use the low-level API to send the request
let block = await provider.send('eth_getBlockByNumber', ['latest', true]);
console.log('Block:', block);

// Use the high-level API to send the request.
// Note that the return type may differ from the one of the low-level API.
// Not all JSON-RPC methods have their respective high-level API.
block = await provider.getBlock('latest', true);
console.log('Block:', block);
```

For more information, see [Ethers.js documentation](https://docs.ethers.org/v6/).

</TabItem>
<TabItem value="viem" label="Viem">

:::note
Examples are based on Viem v2.
:::

The following example uses the [`eth_getBalance`](./json-rpc-ns/eth.md#eth_getbalance) method to check the balance of the specified account:

```js
import { createPublicClient, http, formatEther, hexToBigInt } from 'viem';
import { localhost } from 'viem/chains';

// Assuming Nethermind is running locally using the default port of 8545
const client = createPublicClient({
  chain: localhost,
  transport: http('http://localhost:8545')
});

// Use the low-level API to send the request
let balance = await client.request({
  method: 'eth_getBalance',
  params: ['0x00000000219ab540356cbb839cbe05303d7705fa', 'latest']
});
console.log('Balance:', formatEther(hexToBigInt(balance)));

// Use the high-level API to send the request.
// Note that the return type may differ from the one of the low-level API.
// Not all JSON-RPC methods have their respective high-level API.
balance = await client.getBalance({
  address: '0x00000000219ab540356cbb839cbe05303d7705fa',
  blockTag: 'latest'
});
console.log('Balance:', formatEther(balance));
```

Similarly, use the [`eth_getBlockByNumber`](./json-rpc-ns/eth.md#eth_getblockbynumber) method to fetch the specified block data, including transactions:

```js
import { createPublicClient, http } from 'viem';
import { localhost } from 'viem/chains';

// Assuming Nethermind is running locally using the default port of 8545
const client = createPublicClient({
  chain: localhost,
  transport: http('http://localhost:8545')
});

// Use the low-level API to send the request
let block = await client.request({
  method: 'eth_getBlockByNumber',
  params: ['latest', true]
});
console.log('Block:', block);

// Use the high-level API to send the request
block = await client.getBlock({
  blockTag: 'latest',
  includeTransactions: true
});
console.log('Block:', block);
```

For more information, see [Viem documentation](https://viem.sh/docs/getting-started).

</TabItem>
</Tabs>

## Streaming responses

Some methods can return a response far larger than the request: a block trace, or a log query over a wide range. Streaming writes those responses as Nethermind produces them, so memory stays bounded and the first bytes arrive sooner.

### Traces

[`JsonRpc.EnableTracingStreamMode`](../fundamentals/configuration.md#jsonrpc-enabletracingstreammode) streams `debug_trace*` and `trace_*` responses as the EVM executes. It is on by default. For `debug_trace*`, single-transaction traces stream only with the default struct-log output, and block traces stream with the default output or a native tracer (without `txHash`). JavaScript and `muxTracer` traces are always buffered. A `debug_trace*` call can override the setting for one request with the `streamMode` option:

```bash
cast rpc --rpc-url http://localhost:8545 debug_traceBlockByNumber latest '{"tracer":"callTracer","streamMode":false}'
```

On a flat archive node with the [per-transaction changeset index](../fundamentals/archive-nodes.md#per-transaction-changeset-index), a single-transaction trace starts at its target transaction instead of replaying the block before it, and whole-block traces run their transactions in parallel. See [Tracing](./tracing.md) for tracers and options.

### Logs

[`JsonRpc.EnableLogsStreamMode`](../fundamentals/configuration.md#jsonrpc-enablelogsstreammode) streams `eth_getLogs` and `eth_getFilterLogs` responses as matching logs are found. It is off by default because it changes what an unauthenticated caller receives when a query is too large: instead of a limit error, the streamed response ends early, as a valid partial array, at [`JsonRpc.MaxLogsPerResponse`](../fundamentals/configuration.md#jsonrpc-maxlogsperresponse) logs or at the body cap. The body cap is [`JsonRpc.MaxLogsResponseBodySize`](../fundamentals/configuration.md#jsonrpc-maxlogsresponsebodysize), which defaults to `MaxBatchResponseBodySize`; inside a batch, `MaxBatchResponseBodySize` wins when set. `MaxLogsResponseBodySize` has no effect unless log streaming is on. Authenticated calls have no log count or body cap.

To tell a cut-short array from a complete one, read the `_streamStatus` member that a streamed log response carries next to `result`. It is `complete` when every match was written and `truncated` when the response stopped at a cap. Other values are `timeout`, `cancelled` and `failed`. Treat anything but `complete` as partial, and split the block range.

_Last verified: Nethermind 2.3.0_

<!-- facts: RPC-0001, RPC-0002, RPC-0003, RPC-0004, RPC-0005, RPC-0006, RPC-0007, RPC-0008, RPC-0009, RPC-0010, RPC-0011, RPC-0012, RPC-0013, RPC-0014, RPC-0015, RPC-0016, RPC-0017, RPC-0018, RPC-0019, RPC-0020, RPC-0021, RPC-0022, RPC-0023, RPC-0024, RPC-0025, RPC-0026, RPC-0027, RPC-0028, RPC-0029, RPC-0030, RPC-0561, RPC-0576, RPC-0577, RPC-0578, RPC-0584, RPC-0595, RPC-0596, RPC-0597, RPC-0598, RPC-0599, RPC-0600, RPC-0601, RPC-0603, RPC-0605, RPC-0606, RPC-0607, RPC-0608, RPC-0609, RPC-0610, RPC-0611, RPC-0612, RPC-0614, RPC-0615, RPC-0616, RPC-0617, RPC-0618, RPC-0619, RPC-0620, RPC-0626, RPC-0628, RPC-0629, RPC-0631, RPC-0633, RPC-0634, RPC-0636, RPC-0637, RPC-0639, RPC-0640, RPC-0642, RPC-0643, RPC-0644, RPC-0646, RPC-0647, RPC-0648, RPC-0650, RPC-0651, RPC-0652, RPC-0653, RPC-0654, RPC-0655, RPC-0656, RPC-0657, RPC-0658, RPC-0659, RPC-0660, RPC-0661, RPC-0663, RPC-0666, RPC-0667, RPC-0668, RPC-0669, RPC-0670, RPC-0674, RPC-0676, RPC-0677, RPC-0678, RPC-0679, RPC-0680, RPC-0681, RPC-0686, RPC-0687, RPC-0688, RPC-0689, RPC-0690, RPC-0692, RPC-0693, RPC-0694, RPC-0695, RPC-0696, RPC-0697, RPC-0698, RPC-0699, RPC-0700, RPC-0701, RPC-0702, RPC-0703, RPC-0704, RPC-0705, RPC-0706, RPC-0707, RPC-0708, RPC-0709, RPC-0710, RPC-0711, RPC-0712, RPC-0713, RPC-0714, RPC-0715, RPC-0716, RPC-0717, RPC-0718, RPC-0719, RPC-0720, RPC-0721, RPC-0722, RPC-0723, RPC-0724, RPC-0725, RPC-0726, RPC-0727, RPC-0728, RPC-0729, RPC-0730, RPC-0731, RPC-0732, RPC-0733, RPC-0734, RPC-0735, RPC-0736, RPC-0737, RPC-0739, RPC-0740, RPC-0741, RPC-0742, RPC-0743, RPC-0744, RPC-0745, RPC-0105, RPC-0106, CFG-0197, CFG-0199, CFG-0200, CFG-0203, CFG-0202, CFG-0207, CFG-0212, CFG-0222, CFG-0224, CFG-0226, CFG-0228, CFG-0236, CFG-0243, CFG-0244, CFG-0245, CFG-0247, CFG-0253, CFG-0264, CFG-0523, OPS-0048, OPS-0049, OPS-0050, OPS-0051, OPS-0052, OPS-0053, OPS-0054, OPS-0055, PERF-0111, NEW-W1DevMonitoring-0010, NEW-W1DevMonitoring-0038, NEW-W1OpsValidators-0019, NEW-W1Fundamentals-0001, NEW-W3Interacting-0001, NEW-W3Interacting-0002, NEW-W3Interacting-0003, NEW-W3Interacting-0004, NEW-W3Interacting-0005, NEW-W3Interacting-0006, NEW-W3Interacting-0007, NEW-W3Interacting-0008, NEW-W3Interacting-0009, NEW-W3Interacting-0010, NEW-W3Interacting-0011, NEW-W3Interacting-0012, NEW-W3Interacting-0013, NEW-W3Interacting-0014, NEW-W3Interacting-0015, NEW-W3Interacting-0016, NEW-W3Interacting-0017, NEW-W3Interacting-0018, NEW-W3Interacting-0019, NEW-W3Interacting-0029, NEW-W3Interacting-0036, NEW-W3Interacting-0038, NEW-W3Interacting-0039, NEW-W3Interacting-0062, NEW-W3Interacting-0064, NEW-W3Interacting-0065, NEW-W3Interacting-0067, NEW-W3Interacting-0068, NEW-W2Engine-0024, NEW-W1GetStarted-0009, RPC-0613 -->
