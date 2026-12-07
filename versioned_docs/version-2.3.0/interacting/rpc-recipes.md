---
title: JSON-RPC recipes
description: Copy-paste curl recipes for common Nethermind JSON-RPC tasks, from reading blocks and balances to sending transactions, tracing and subscriptions.
sidebar_position: 7
---

These recipes call a Nethermind 2.3.0 node with `curl`. Each one is a single request you can paste into a terminal. The examples use Hoodi values, such as the beacon deposit contract at `0x00000000219ab540356cBB839Cbe05303d7705Fa`; replace them with your own addresses and hashes.

## Before you start

Run a node with JSON-RPC on. The shipped `hoodi` configuration turns it on at `http://127.0.0.1:8545`:

```bash
nethermind --config hoodi --data-dir /data/nethermind
```

Most recipes use namespaces that are on by default. The tracing recipe needs `Debug`, which is not. To add it, repeat the default list and append `Debug`:

```bash
nethermind --config hoodi --data-dir /data/nethermind \
  --JsonRpc.EnabledModules "[Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,Debug]"
```

For transports, URLs and limits, see [JSON-RPC server](./json-rpc-server.md). For every method, see the [eth namespace](./json-rpc-ns/eth.md) and the other namespace pages. Recipes that read state need the state of the block you ask for. Check sync progress with [`eth_syncing`](./json-rpc-ns/eth.md#eth_syncing) first:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_syncing","params":[]}'
```

## Get the latest block

[`eth_blockNumber`](./json-rpc-ns/eth.md#eth_blocknumber) returns the head block number as a hex string:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_blockNumber","params":[]}'
```

[`eth_getBlockByNumber`](./json-rpc-ns/eth.md#eth_getblockbynumber) returns the block. Set the second parameter to `true` for full transaction objects, or `false` (the default) for transaction hashes only:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_getBlockByNumber","params":["latest",false]}'
```

## Check a balance

[`eth_getBalance`](./json-rpc-ns/eth.md#eth_getbalance) returns the balance in wei, as hex:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_getBalance","params":["0x00000000219ab540356cBB839Cbe05303d7705Fa","latest"]}'
```

## Call a contract

[`eth_call`](./json-rpc-ns/eth.md#eth_call) runs a call without sending a transaction. `data` is the ABI-encoded call. This example calls `get_deposit_count()` (selector `0x621fd130`) on the Hoodi deposit contract:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_call","params":[{"to":"0x00000000219ab540356cBB839Cbe05303d7705Fa","data":"0x621fd130"},"latest"]}'
```

The result is the ABI-encoded return value. `eth_call` also takes a third parameter, a state override object.

## Estimate gas

[`eth_estimateGas`](./json-rpc-ns/eth.md#eth_estimategas) returns the gas a transaction would use:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_estimateGas","params":[{"to":"0x000000000000000000000000000000000000dEaD","value":"0x0"},"latest"]}'
```

[`JsonRpc.GasCap`](./json-rpc-server.md#request-limits-and-timeouts) (default `100000000`) caps the gas of `eth_call` and `eth_estimateGas`.

## Send a raw transaction

Sign the transaction with your wallet or a tool such as [Cast](https://getfoundry.sh/cast/reference/cast-mktx), then send the signed bytes with [`eth_sendRawTransaction`](./json-rpc-ns/eth.md#eth_sendrawtransaction):

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_sendRawTransaction","params":["<signed-transaction-hex>"]}'
```

The result is the transaction hash. To wait for the receipt in the same call, use [`eth_sendRawTransactionSync`](./json-rpc-ns/eth.md#eth_sendrawtransactionsync). Its optional second parameter is a timeout in milliseconds, sent as a hex string without leading zeros (`0x7530` is 30000); with the default `JsonRpc.StrictHexFormat`, a bare JSON number is rejected:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_sendRawTransactionSync","params":["<signed-transaction-hex>","0x7530"]}'
```

It returns the receipt once the transaction is in a block. Without a timeout it waits [`JsonRpc.RpcTxSyncDefaultTimeoutMs`](../fundamentals/configuration.md#jsonrpc-rpctxsyncdefaulttimeoutms) (default `20000`). A larger timeout is capped at [`JsonRpc.RpcTxSyncMaxTimeoutMs`](../fundamentals/configuration.md#jsonrpc-rpctxsyncmaxtimeoutms) (default `60000`). If the wait ends first, the call fails with error code `4` and the message `Transaction <hash> was added to the pool but not included within <ms>ms.`

## Get logs over a block range

[`eth_getLogs`](./json-rpc-ns/eth.md#eth_getlogs) returns the logs that match a filter. This example asks for `DepositEvent` logs of the Hoodi deposit contract over 256 blocks:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_getLogs","params":[{"fromBlock":"0x3d0900","toBlock":"0x3d09ff","address":"0x00000000219ab540356cBB839Cbe05303d7705Fa","topics":["0x649bbc62d0e31342afea4e5cd82d4049e7e1ee912fc0889aa790803be39038c5"]}]}'
```

If the result has more than [`JsonRpc.MaxLogsPerResponse`](../fundamentals/configuration.md#jsonrpc-maxlogsperresponse) logs (default `20000`), the call fails with `-32005` and `Too many logs requested. Max logs per response is 20000.` Split the range into smaller pieces. If the node has [log streaming](./json-rpc-server.md#logs) on, an unauthenticated call gets the first logs instead, with `"_streamStatus":"truncated"` next to `result`; treat any value other than `complete` as a partial answer.

## Get receipts

[`eth_getTransactionReceipt`](./json-rpc-ns/eth.md#eth_gettransactionreceipt) returns the receipt of one transaction:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_getTransactionReceipt","params":["<transaction-hash>"]}'
```

[`eth_getBlockReceipts`](./json-rpc-ns/eth.md#eth_getblockreceipts) returns all receipts of a block in one call:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_getBlockReceipts","params":["latest"]}'
```

## Trace a transaction

[`debug_traceTransaction`](./json-rpc-ns/debug.md#debug_tracetransaction) with `callTracer` returns the call tree of a transaction. Turn on the `Debug` namespace first, as shown in [Before you start](#before-you-start):

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"debug_traceTransaction","params":["<transaction-hash>",{"tracer":"callTracer"}]}'
```

Tracing re-executes the transaction on the state of the parent block. If the node no longer has that state, the call fails with `-32002` and `No state available for block <parent-block>`. To trace old transactions, see [Tracing](./tracing.md#limits).

[`trace_transaction`](./json-rpc-ns/trace.md#trace_transaction) returns Parity-style traces and is on by default:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"trace_transaction","params":["<transaction-hash>"]}'
```

## Subscribe to new blocks

Subscriptions need WebSocket or IPC; they are not available over HTTP. WebSocket is on by default at the same address as HTTP, and any path on that port reaches JSON-RPC. Connect with a WebSocket client such as [wscat](https://github.com/websockets/wscat):

```bash
wscat -c ws://localhost:8545
```

Then send [`eth_subscribe`](./json-rpc-ns/eth.md#eth_subscribe) with `newHeads`:

```json
{ "jsonrpc": "2.0", "id": 1, "method": "eth_subscribe", "params": ["newHeads"] }
```

The result is a subscription ID. The node then sends a message for each new head. To stop, send [`eth_unsubscribe`](./json-rpc-ns/eth.md#eth_unsubscribe) with that ID.

## Check node health

[`health_nodeStatus`](./json-rpc-ns/health.md) is on by default. It returns `healthy`, `messages`, `errors` and `isSyncing`:

```bash
curl -s http://localhost:8545 -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"health_nodeStatus","params":[]}'
```

For a plain HTTP check, for example from a load balancer, turn on [`HealthChecks.Enabled`](../fundamentals/configuration.md#healthchecks-enabled) (default `false`). Nethermind then serves the endpoint at [`HealthChecks.Slug`](../fundamentals/configuration.md#healthchecks-slug) (default `/health`) on the ports of URLs that enable the `Health` namespace:

```bash
curl -s http://localhost:8545/health
```

For the response format and thresholds, see [Health check](../monitoring/health-check.md).

_Last verified: Nethermind 2.3.0_

<!-- facts: RPC-0151, RPC-0152, RPC-0233, RPC-0234, RPC-0235, RPC-0236, RPC-0247, RPC-0248, RPC-0259, RPC-0260, RPC-0265, RPC-0266, RPC-0271, RPC-0272, RPC-0295, RPC-0296, RPC-0329, RPC-0330, RPC-0351, RPC-0352, RPC-0353, RPC-0354, RPC-0365, RPC-0366, RPC-0367, RPC-0368, RPC-0371, RPC-0372, RPC-0377, RPC-0378, RPC-0515, RPC-0516, RPC-0597, RPC-0598, RPC-0608, RPC-0656, RPC-0657, RPC-0659, RPC-0683, RPC-0684, RPC-0690, RPC-0691, CFG-0151, CFG-0159, CFG-0197, CFG-0222, CFG-0235, CFG-0257, CFG-0259, MISC-0104, MISC-0106, NEW-W1DevMonitoring-0014, NEW-W3Interacting-0023, NEW-W3Interacting-0039, NEW-W3Interacting-0052, NEW-W3Interacting-0053, NEW-W3Interacting-0058, NEW-W3Interacting-0059, NEW-W3Interacting-0061, NEW-W3Interacting-0065, NEW-W3Interacting-0070, RPC-0682 -->
