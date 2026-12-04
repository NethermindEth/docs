---
title: txpool namespace
sidebar_label: txpool
sidebar_position: 21
description: "Reference for the txpool JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### txpool_content

Returns tx pool content.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "txpool_content",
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

`result`: _object_ with `pending` and `queued`, each a map of sender address to a map of nonce (decimal, or hash for an EIP-8250 keyed transaction) to _object_ (transaction)

</TabItem>
</Tabs>

### txpool_contentFrom

Returns tx pool content for a specific sender address.

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "txpool_contentFrom",
      "params": [address]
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
  - `pending`: map of _object_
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
  - `queued`: map of _object_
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

### txpool_inspect

Returns a detailed info on tx pool transactions.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "txpool_inspect",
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

`result`: _object_ with `pending` and `queued`, each a map of sender address to a map of nonce (decimal, or hash for an EIP-8250 keyed transaction) to _string_ (`sender: value wei + gas × gasPrice gas`)

</TabItem>
</Tabs>

### txpool_status

Returns a tx pool status.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "txpool_status",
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

`result`: _object_
  - `pending`: _string_ (hex integer)
  - `queued`: _string_ (hex integer)

</TabItem>
</Tabs>

