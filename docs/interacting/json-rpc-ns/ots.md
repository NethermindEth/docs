---
title: ots namespace
sidebar_label: ots
sidebar_position: 11
description: "Reference for the ots JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

The `ots` methods are registered by the TraceStore plugin, so they exist only when `TraceStore.Enabled` is `true`: otherwise a call fails with `-32601` and `rpc_modules` does not list `ots`. See [Otterscan](../otterscan.md#enable).

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### ots_getApiLevel

Returns 0: only the account-history OTS subset is implemented.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "ots_getApiLevel",
      "params": []
    }'
```

</TabItem>
<TabItem value="response" label="Response">

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": result
}
```

`result`: _integer_

</TabItem>
</Tabs>

### ots_searchTransactionsAfter

Searches stored call involvement forwards, returning whole blocks of matches in descending order. Missing traces are an error.

Each block the search reads needs stored traces, with `TraceStore.TraceTypes` including `Trace`: otherwise it fails with `-32002`, as it does for blocks processed before TraceStore was enabled.

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

2. `blockNumber`: _string_ (hex integer)

3. `pageSize`: _integer_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "ots_searchTransactionsAfter",
      "params": [address, blockNumber, pageSize]
    }'
```

</TabItem>
<TabItem value="response" label="Response">

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": result
}
```

`result`: _object_
  - `firstPage`: _boolean_
  - `lastPage`: _boolean_
  - `receipts`: array of _object_
    - `blobGasPrice`: optional _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockGasUsed`: optional _string_ (hex integer)
    - `blockHash`: optional _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `contractAddress`: _string_ (address) or `null`
    - `cumulativeGasUsed`: _string_ (hex integer)
    - `effectiveGasPrice`: optional _string_ (hex integer)
    - `executionGasUsed`: optional _string_ (hex integer)
    - `frameReceipts`: optional array of _object_
      - `executionGasUsed`: _string_ (hex integer)
      - `gasUsed`: _string_ (hex integer)
      - `logs`: optional array of _object_
        - `address`: _string_ (address)
        - `blockHash`: _string_ (hash)
        - `blockNumber`: optional _string_ (hex integer)
        - `blockTimestamp`: optional _string_ (hex integer)
        - `data`: _string_ (hex data)
        - `logIndex`: optional _string_ (hex integer)
        - `removed`: optional _boolean_
        - `topics`: array of _string_ (hash)
        - `transactionHash`: _string_ (hash)
        - `transactionIndex`: optional _string_ (hex integer)
      - `stateGasUsed`: _string_ (hex integer)
      - `status`: _integer_
    - `from`: _string_ (address)
    - `gasUsed`: _string_ (hex integer)
    - `logs`: optional array of _object_
      - `address`: _string_ (address)
      - `blockHash`: _string_ (hash)
      - `blockNumber`: optional _string_ (hex integer)
      - `blockTimestamp`: optional _string_ (hex integer)
      - `data`: _string_ (hex data)
      - `logIndex`: optional _string_ (hex integer)
      - `removed`: optional _boolean_
      - `topics`: array of _string_ (hash)
      - `transactionHash`: _string_ (hash)
      - `transactionIndex`: optional _string_ (hex integer)
    - `logsBloom`: optional _string_ (hex data)
    - `payer`: optional _string_ (address)
    - `root`: optional _string_ (hash)
    - `status`: optional _string_ (hex integer)
    - `storageGasUsed`: optional _string_ (hex integer)
    - `timestamp`: _integer_
    - `to`: _string_ (address) or `null`
    - `transactionHash`: _string_ (hash)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
  - `txs`: array of _object_
    - `accessList`: array of _object_ or `null`
      _(not in types `0x0` or `0x7e`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: optional array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: optional _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data) or `null`
      _(types `0x3` and `0x6` only)_
    - `blobs`: optional array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash) or `null`
    - `blockNumber`: _string_ (hex integer) or `null`
    - `blockTimestamp`: _string_ (hex integer) or `null`
    - `chainId`: optional _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `commitments`: optional array of _string_ (hex data)
      _(type `0x3` only)_
    - `depositReceiptVersion`: optional _string_ (hex integer)
      _(type `0x7e` only)_
    - `frames`: optional array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: optional _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: optional _string_ (hex integer)
      - `target`: optional _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: optional _string_ (address) or `null`
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `hash`: _string_ (hash) or `null`
    - `input`: optional _string_ (hex data) or `null`
    - `isSystemTx`: optional _boolean_
      _(type `0x7e` only)_
    - `maxFee`: optional _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: optional _string_ (hex integer) or `null`
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer) or `null`
      _(not in types `0x0`, `0x1`, or `0x7e`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer) or `null`
      _(not in types `0x0`, `0x1`, or `0x7e`)_
    - `mint`: optional _string_ (hex integer)
      _(type `0x7e` only)_
    - `nonce`: optional _string_ (hex integer) or `null`
    - `nonceKeys`: optional array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: optional array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `s`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `signatures`: optional array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: optional _string_ (address)
    - `sourceHash`: optional _string_ (hash)
      _(type `0x7e` only)_
    - `to`: _string_ (address) or `null`
    - `transactionIndex`: _string_ (hex integer) or `null`
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), `0x6` (Frame), and `0x7e` (Deposit, OP Stack networks only))_
    - `v`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `value`: optional _string_ (hex integer) or `null`
    - `yParity`: _string_ (hex integer) or `null`
      _(not in types `0x0` or `0x7e`)_

</TabItem>
</Tabs>

### ots_searchTransactionsBefore

Searches stored call involvement backwards, returning whole blocks of matches in descending order. Missing traces are an error.

Each block the search reads needs stored traces, with `TraceStore.TraceTypes` including `Trace`: otherwise it fails with `-32002`, as it does for blocks processed before TraceStore was enabled.

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

2. `blockNumber`: _string_ (hex integer)

3. `pageSize`: _integer_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "ots_searchTransactionsBefore",
      "params": [address, blockNumber, pageSize]
    }'
```

</TabItem>
<TabItem value="response" label="Response">

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": result
}
```

`result`: _object_
  - `firstPage`: _boolean_
  - `lastPage`: _boolean_
  - `receipts`: array of _object_
    - `blobGasPrice`: optional _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockGasUsed`: optional _string_ (hex integer)
    - `blockHash`: optional _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `contractAddress`: _string_ (address) or `null`
    - `cumulativeGasUsed`: _string_ (hex integer)
    - `effectiveGasPrice`: optional _string_ (hex integer)
    - `executionGasUsed`: optional _string_ (hex integer)
    - `frameReceipts`: optional array of _object_
      - `executionGasUsed`: _string_ (hex integer)
      - `gasUsed`: _string_ (hex integer)
      - `logs`: optional array of _object_
        - `address`: _string_ (address)
        - `blockHash`: _string_ (hash)
        - `blockNumber`: optional _string_ (hex integer)
        - `blockTimestamp`: optional _string_ (hex integer)
        - `data`: _string_ (hex data)
        - `logIndex`: optional _string_ (hex integer)
        - `removed`: optional _boolean_
        - `topics`: array of _string_ (hash)
        - `transactionHash`: _string_ (hash)
        - `transactionIndex`: optional _string_ (hex integer)
      - `stateGasUsed`: _string_ (hex integer)
      - `status`: _integer_
    - `from`: _string_ (address)
    - `gasUsed`: _string_ (hex integer)
    - `logs`: optional array of _object_
      - `address`: _string_ (address)
      - `blockHash`: _string_ (hash)
      - `blockNumber`: optional _string_ (hex integer)
      - `blockTimestamp`: optional _string_ (hex integer)
      - `data`: _string_ (hex data)
      - `logIndex`: optional _string_ (hex integer)
      - `removed`: optional _boolean_
      - `topics`: array of _string_ (hash)
      - `transactionHash`: _string_ (hash)
      - `transactionIndex`: optional _string_ (hex integer)
    - `logsBloom`: optional _string_ (hex data)
    - `payer`: optional _string_ (address)
    - `root`: optional _string_ (hash)
    - `status`: optional _string_ (hex integer)
    - `storageGasUsed`: optional _string_ (hex integer)
    - `timestamp`: _integer_
    - `to`: _string_ (address) or `null`
    - `transactionHash`: _string_ (hash)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
  - `txs`: array of _object_
    - `accessList`: array of _object_ or `null`
      _(not in types `0x0` or `0x7e`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: optional array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: optional _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data) or `null`
      _(types `0x3` and `0x6` only)_
    - `blobs`: optional array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash) or `null`
    - `blockNumber`: _string_ (hex integer) or `null`
    - `blockTimestamp`: _string_ (hex integer) or `null`
    - `chainId`: optional _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `commitments`: optional array of _string_ (hex data)
      _(type `0x3` only)_
    - `depositReceiptVersion`: optional _string_ (hex integer)
      _(type `0x7e` only)_
    - `frames`: optional array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: optional _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: optional _string_ (hex integer)
      - `target`: optional _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: optional _string_ (address) or `null`
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `hash`: _string_ (hash) or `null`
    - `input`: optional _string_ (hex data) or `null`
    - `isSystemTx`: optional _boolean_
      _(type `0x7e` only)_
    - `maxFee`: optional _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: optional _string_ (hex integer) or `null`
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer) or `null`
      _(not in types `0x0`, `0x1`, or `0x7e`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer) or `null`
      _(not in types `0x0`, `0x1`, or `0x7e`)_
    - `mint`: optional _string_ (hex integer)
      _(type `0x7e` only)_
    - `nonce`: optional _string_ (hex integer) or `null`
    - `nonceKeys`: optional array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: optional array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `s`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `signatures`: optional array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: optional _string_ (address)
    - `sourceHash`: optional _string_ (hash)
      _(type `0x7e` only)_
    - `to`: _string_ (address) or `null`
    - `transactionIndex`: _string_ (hex integer) or `null`
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), `0x6` (Frame), and `0x7e` (Deposit, OP Stack networks only))_
    - `v`: _string_ (hex integer) or `null`
      _(not in type `0x7e`)_
    - `value`: optional _string_ (hex integer) or `null`
    - `yParity`: _string_ (hex integer) or `null`
      _(not in types `0x0` or `0x7e`)_

</TabItem>
</Tabs>

### ots_traceTransaction

Returns stored calls, creations and selfdestructs, excluding precompiles. Includes reverted calls; this is not a list of committed ETH transfers.

The transaction's block needs stored traces, with `TraceStore.TraceTypes` including `Trace`: otherwise it fails with `-32002`, as it does for blocks processed before TraceStore was enabled.

<Tabs>
<TabItem value="params" label="Parameters">

1. `transactionHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "ots_traceTransaction",
      "params": [transactionHash]
    }'
```

</TabItem>
<TabItem value="response" label="Response">

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": result
}
```

`result`: array of _object_
  - `depth`: _integer_
  - `from`: _string_ (address)
  - `input`: _string_ (hex data)
  - `output`: _string_ (hex data)
  - `to`: _string_ (address)
  - `type`: _string_
  - `value`: _string_ (hex integer) or `null`

</TabItem>
</Tabs>

