---
title: eth namespace
sidebar_label: eth
sidebar_position: 4
description: "Reference for the eth JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### eth_accounts

Returns a list of addresses owned by the client

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_accounts",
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

`result`: array of _string_ (address)

</TabItem>
</Tabs>

### eth_baseFee

Returns the base fee of the next block in wei

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_baseFee",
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

`result`: _string_ (hex integer)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_blobBaseFee

Returns the base fee per blob gas in wei

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_blobBaseFee",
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

`result`: _string_ (hex integer)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_blockNumber

Returns current block number

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_blockNumber",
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_call

Executes a tx call (does not create a transaction). A non-null `input` takes precedence over `data`. Blob versioned hashes are decoded as byte arrays; invalid lengths are rejected during Blob transaction conversion, not JSON decoding. For duplicate fields, the last value is used, except for transaction type selection: it uses the first non-null `type` and every non-null occurrence of the fields that select a type, even when a later duplicate is `null` (see the `type` field).

<Tabs>
<TabItem value="params" label="Parameters">

1. `transactionCall`: _object_
    - `accessList`: array of _object_
      _(not in type `0x0`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data)
      _(types `0x3` and `0x6` only)_
    - `blobs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `blockTimestamp`: _string_ (hex integer)
    - `chainId`: _string_ (hex integer)
    - `commitments`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `data`: _string_ (hex data)
      _(input only, never written)_
    - `frames`: array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: _string_ (hex integer)
      - `target`: _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: _string_ (address)
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer)
    - `hash`: _string_ (hash)
    - `input`: _string_ (hex data)
    - `maxFee`: _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: _string_ (hex integer)
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `nonce`: _string_ (hex integer)
    - `nonceKeys`: array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer)
    - `s`: _string_ (hex integer)
    - `signatures`: array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: _string_ (address)
    - `to`: _string_ (address)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), and `0x6` (Frame). On input, a `type` above `0x4` that is one of these selects it. A lower, unknown or absent `type` is ignored, and the non-null fields present select it: `accessList` selects `0x1`; `maxFeePerGas` and `maxPriorityFeePerGas` select `0x2`; `blobVersionedHashes`, `blobs`, and `maxFeePerBlobGas` select `0x3`; `authorizationList` selects `0x4`; `frames` selects `0x6`. When they select several types, the highest applies. Each of these fields present must be a field of the applied type. Without any of them, `gasPrice` selects `0x0`, else `0x2` applies. For a repeated key, the selection uses the first non-null `type` and every non-null occurrence of these fields and `gasPrice`, even when a later duplicate is `null`, though the last value is the one read)_
    - `v`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
    - `yParity`: _string_ (hex integer)
      _(not in type `0x0`)_

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.

3. `stateOverride`: map of _object_
  - `balance`: _string_ (hex integer)
  - `code`: _string_ (hex data)
  - `movePrecompileToAddress`: _string_ (address)
  - `nonce`: _string_ (hex integer)
  - `state`: map of _string_ (hash)
  - `stateDiff`: map of _string_ (hash)

   Optional, defaults to `null`.

4. `blockOverride`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `beaconRoot`: _string_ (hash)
    - `blobBaseFee`: _string_ (hex integer)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `prevRandao`: _string_ (hash)
    - `time`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_call",
      "params": [transactionCall, blockParameter, stateOverride, blockOverride]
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

`result`: _string_ (hex data)

</TabItem>
</Tabs>

### eth_capabilities

Returns the node's historical data availability for routing and capability discovery.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_capabilities",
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
  - `blocks`: _object_
    - `deleteStrategy`: optional _object_
      - `retentionBlocks`: _string_ (hex integer)
      - `type`: _string_
    - `disabled`: _boolean_
    - `oldestBlock`: optional _string_ (hex integer)
  - `head`: _object_
    - `hash`: _string_ (hash)
    - `number`: _string_ (hex integer)
  - `logs`: _object_
    - `deleteStrategy`: optional _object_
      - `retentionBlocks`: _string_ (hex integer)
      - `type`: _string_
    - `disabled`: _boolean_
    - `oldestBlock`: optional _string_ (hex integer)
  - `receipts`: _object_
    - `deleteStrategy`: optional _object_
      - `retentionBlocks`: _string_ (hex integer)
      - `type`: _string_
    - `disabled`: _boolean_
    - `oldestBlock`: optional _string_ (hex integer)
  - `state`: _object_
    - `deleteStrategy`: optional _object_
      - `retentionBlocks`: _string_ (hex integer)
      - `type`: _string_
    - `disabled`: _boolean_
    - `oldestBlock`: optional _string_ (hex integer)
  - `stateproofs`: _object_
    - `deleteStrategy`: optional _object_
      - `retentionBlocks`: _string_ (hex integer)
      - `type`: _string_
    - `disabled`: _boolean_
    - `oldestBlock`: optional _string_ (hex integer)
  - `tx`: _object_
    - `deleteStrategy`: optional _object_
      - `retentionBlocks`: _string_ (hex integer)
      - `type`: _string_
    - `disabled`: _boolean_
    - `oldestBlock`: optional _string_ (hex integer)

</TabItem>
</Tabs>

### eth_chainId

Returns ChainID

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_chainId",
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_coinbase

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

Returns miner's coinbase

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_coinbase",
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

`result`: _string_ (address)

</TabItem>
</Tabs>

### eth_config

Provides configuration data for the current and next fork

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_config",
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
  - `current`: _object_
    - `activationBlock`: optional _integer_
    - `activationTime`: optional _integer_
    - `active`: optional _boolean_
    - `blobSchedule`: optional _object_
      - `baseFeeUpdateFraction`: _integer_
      - `max`: _integer_
      - `target`: _integer_
    - `chainId`: _string_ (hex integer)
    - `forkId`: _string_ (hex data)
    - `precompiles`: map of _string_ (address)
    - `systemContracts`: map of _string_ (address)
  - `last`: _object_ or `null`
    - `activationBlock`: optional _integer_
    - `activationTime`: optional _integer_
    - `active`: optional _boolean_
    - `blobSchedule`: optional _object_
      - `baseFeeUpdateFraction`: _integer_
      - `max`: _integer_
      - `target`: _integer_
    - `chainId`: _string_ (hex integer)
    - `forkId`: _string_ (hex data)
    - `precompiles`: map of _string_ (address)
    - `systemContracts`: map of _string_ (address)
  - `next`: _object_ or `null`
    - `activationBlock`: optional _integer_
    - `activationTime`: optional _integer_
    - `active`: optional _boolean_
    - `blobSchedule`: optional _object_
      - `baseFeeUpdateFraction`: _integer_
      - `max`: _integer_
      - `target`: _integer_
    - `chainId`: _string_ (hex integer)
    - `forkId`: _string_ (hex data)
    - `precompiles`: map of _string_ (address)
    - `systemContracts`: map of _string_ (address)

</TabItem>
</Tabs>

### eth_createAccessList

Creates an [EIP2930](https://eips.ethereum.org/EIPS/eip-2930) type AccessList for the given transaction. A non-null `input` takes precedence over `data`. Blob versioned hashes are decoded as byte arrays; invalid lengths are rejected during Blob transaction conversion, not JSON decoding. For duplicate fields, the last value is used, except for transaction type selection: it uses the first non-null `type` and every non-null occurrence of the fields that select a type, even when a later duplicate is `null` (see the `type` field).

<Tabs>
<TabItem value="params" label="Parameters">

1. `transactionCall`: _object_
    - `accessList`: array of _object_
      _(not in type `0x0`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data)
      _(types `0x3` and `0x6` only)_
    - `blobs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `blockTimestamp`: _string_ (hex integer)
    - `chainId`: _string_ (hex integer)
    - `commitments`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `data`: _string_ (hex data)
      _(input only, never written)_
    - `frames`: array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: _string_ (hex integer)
      - `target`: _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: _string_ (address)
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer)
    - `hash`: _string_ (hash)
    - `input`: _string_ (hex data)
    - `maxFee`: _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: _string_ (hex integer)
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `nonce`: _string_ (hex integer)
    - `nonceKeys`: array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer)
    - `s`: _string_ (hex integer)
    - `signatures`: array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: _string_ (address)
    - `to`: _string_ (address)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), and `0x6` (Frame). On input, a `type` above `0x4` that is one of these selects it. A lower, unknown or absent `type` is ignored, and the non-null fields present select it: `accessList` selects `0x1`; `maxFeePerGas` and `maxPriorityFeePerGas` select `0x2`; `blobVersionedHashes`, `blobs`, and `maxFeePerBlobGas` select `0x3`; `authorizationList` selects `0x4`; `frames` selects `0x6`. When they select several types, the highest applies. Each of these fields present must be a field of the applied type. Without any of them, `gasPrice` selects `0x0`, else `0x2` applies. For a repeated key, the selection uses the first non-null `type` and every non-null occurrence of these fields and `gasPrice`, even when a later duplicate is `null`, though the last value is the one read)_
    - `v`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
    - `yParity`: _string_ (hex integer)
      _(not in type `0x0`)_

   Transaction's details

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`. (optional)

3. `stateOverride`: map of _object_
  - `balance`: _string_ (hex integer)
  - `code`: _string_ (hex data)
  - `movePrecompileToAddress`: _string_ (address)
  - `nonce`: _string_ (hex integer)
  - `state`: map of _string_ (hash)
  - `stateDiff`: map of _string_ (hash)

   Optional, defaults to `null`. (optional)

4. `optimize`: _boolean_

   Optional, defaults to `true`. (optional)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_createAccessList",
      "params": [transactionCall, blockParameter, stateOverride, optimize]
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
  - `accessList`: array of _object_
    - `address`: _string_ (address)
    - `storageKeys`: array of _string_ (32-byte hex data)
  - `error`: optional _string_
  - `gasUsed`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_estimateGas

Executes a tx call and returns gas used (does not create a transaction). A non-null `input` takes precedence over `data`. Blob versioned hashes are decoded as byte arrays; invalid lengths are rejected during Blob transaction conversion, not JSON decoding. For duplicate fields, the last value is used, except for transaction type selection: it uses the first non-null `type` and every non-null occurrence of the fields that select a type, even when a later duplicate is `null` (see the `type` field).

<Tabs>
<TabItem value="params" label="Parameters">

1. `transactionCall`: _object_
    - `accessList`: array of _object_
      _(not in type `0x0`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data)
      _(types `0x3` and `0x6` only)_
    - `blobs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `blockTimestamp`: _string_ (hex integer)
    - `chainId`: _string_ (hex integer)
    - `commitments`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `data`: _string_ (hex data)
      _(input only, never written)_
    - `frames`: array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: _string_ (hex integer)
      - `target`: _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: _string_ (address)
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer)
    - `hash`: _string_ (hash)
    - `input`: _string_ (hex data)
    - `maxFee`: _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: _string_ (hex integer)
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `nonce`: _string_ (hex integer)
    - `nonceKeys`: array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer)
    - `s`: _string_ (hex integer)
    - `signatures`: array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: _string_ (address)
    - `to`: _string_ (address)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), and `0x6` (Frame). On input, a `type` above `0x4` that is one of these selects it. A lower, unknown or absent `type` is ignored, and the non-null fields present select it: `accessList` selects `0x1`; `maxFeePerGas` and `maxPriorityFeePerGas` select `0x2`; `blobVersionedHashes`, `blobs`, and `maxFeePerBlobGas` select `0x3`; `authorizationList` selects `0x4`; `frames` selects `0x6`. When they select several types, the highest applies. Each of these fields present must be a field of the applied type. Without any of them, `gasPrice` selects `0x0`, else `0x2` applies. For a repeated key, the selection uses the first non-null `type` and every non-null occurrence of these fields and `gasPrice`, even when a later duplicate is `null`, though the last value is the one read)_
    - `v`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
    - `yParity`: _string_ (hex integer)
      _(not in type `0x0`)_

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.

3. `stateOverride`: map of _object_
  - `balance`: _string_ (hex integer)
  - `code`: _string_ (hex data)
  - `movePrecompileToAddress`: _string_ (address)
  - `nonce`: _string_ (hex integer)
  - `state`: map of _string_ (hash)
  - `stateDiff`: map of _string_ (hash)

   Optional, defaults to `null`.

4. `blockOverride`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `beaconRoot`: _string_ (hash)
    - `blobBaseFee`: _string_ (hex integer)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `prevRandao`: _string_ (hash)
    - `time`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_estimateGas",
      "params": [transactionCall, blockParameter, stateOverride, blockOverride]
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_feeHistory

Returns block fee history.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockCount`: _string_ (hex integer)

2. `newestBlock`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

3. `rewardPercentiles`: array of _number_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_feeHistory",
      "params": [blockCount, newestBlock, rewardPercentiles]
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
  - `baseFeePerBlobGas`: array of _string_ (hex integer)
  - `baseFeePerGas`: array of _string_ (hex integer)
  - `blobGasUsedRatio`: array of _number_
  - `gasUsedRatio`: array of _number_
  - `oldestBlock`: _string_ (hex integer)
  - `reward`: optional array of array of _string_ (hex integer)

</TabItem>
</Tabs>

### eth_fillTransaction

Fills in the missing fields of a transaction (nonce, gas, fees and chain id) and returns the unsigned transaction, ready to be signed and submitted. Conflicting non-null `input` and `data` are rejected before transaction-field validation. Blob versioned hashes are decoded as byte arrays; invalid lengths are rejected during Blob transaction conversion, not JSON decoding. For duplicate fields, the last value is used, except for transaction type selection: it uses the first non-null `type` and every non-null occurrence of the fields that select a type, even when a later duplicate is `null` (see the `type` field).

<Tabs>
<TabItem value="params" label="Parameters">

1. `rpcTx`: _object_
    - `accessList`: array of _object_
      _(not in type `0x0`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data)
      _(types `0x3` and `0x6` only)_
    - `blobs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `blockTimestamp`: _string_ (hex integer)
    - `chainId`: _string_ (hex integer)
    - `commitments`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `data`: _string_ (hex data)
      _(input only, never written)_
    - `frames`: array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: _string_ (hex integer)
      - `target`: _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: _string_ (address)
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer)
    - `hash`: _string_ (hash)
    - `input`: _string_ (hex data)
    - `maxFee`: _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: _string_ (hex integer)
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `nonce`: _string_ (hex integer)
    - `nonceKeys`: array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer)
    - `s`: _string_ (hex integer)
    - `signatures`: array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: _string_ (address)
    - `to`: _string_ (address)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), and `0x6` (Frame). On input, a `type` above `0x4` that is one of these selects it. A lower, unknown or absent `type` is ignored, and the non-null fields present select it: `accessList` selects `0x1`; `maxFeePerGas` and `maxPriorityFeePerGas` select `0x2`; `blobVersionedHashes`, `blobs`, and `maxFeePerBlobGas` select `0x3`; `authorizationList` selects `0x4`; `frames` selects `0x6`. When they select several types, the highest applies. Each of these fields present must be a field of the applied type. Without any of them, `gasPrice` selects `0x0`, else `0x2` applies. For a repeated key, the selection uses the first non-null `type` and every non-null occurrence of these fields and `gasPrice`, even when a later duplicate is `null`, though the last value is the one read)_
    - `v`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
    - `yParity`: _string_ (hex integer)
      _(not in type `0x0`)_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_fillTransaction",
      "params": [rpcTx]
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
  - `tx`: _object_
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

### eth_gasPrice

Returns miner's gas price

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_gasPrice",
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getAccount

Retrieves Accounts via Address and Blocknumber

<Tabs>
<TabItem value="params" label="Parameters">

1. `accountAddress`: _string_ (address)

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getAccount",
      "params": [accountAddress, blockParameter]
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
  - `balance`: _string_ (hex integer)
  - `codeHash`: _string_ (hash)
  - `nonce`: _string_ (hex integer)
  - `storageRoot`: _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getAccountInfo

Retrieves Account with code and no storageRoot via Address and Blocknumber

<Tabs>
<TabItem value="params" label="Parameters">

1. `accountAddress`: _string_ (address)

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getAccountInfo",
      "params": [accountAddress, blockParameter]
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
  - `balance`: _string_ (hex integer)
  - `code`: _string_ (hex data)
  - `nonce`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getAccountInfo (XDC)

_The XDC variant of [`eth_getAccountInfo`](#eth_getaccountinfo), registered in its place on XDC networks._

Returns balance, nonce, code hash and size, and storage root for an account.

<Tabs>
<TabItem value="params" label="Parameters">

1. `accountAddress`: _string_ (address)

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getAccountInfo",
      "params": [accountAddress, blockParameter]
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
  - `address`: _string_ (address)
  - `balance`: _string_ (hex integer)
  - `codeHash`: _string_ (hash)
  - `codeSize`: _string_ (hex integer)
  - `nonce`: _string_ (hex integer)
  - `storageHash`: _string_ (hash)

</TabItem>
</Tabs>

### eth_getBalance

Returns account balance

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBalance",
      "params": [address, blockParameter]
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getBlockAccessList

Returns the block access list for a given block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockAccessList",
      "params": [blockParameter]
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
  - `address`: _string_ (address)
  - `balanceChanges`: array of _object_
    - `index`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
  - `codeChanges`: array of _object_
    - `code`: _string_ (hex data)
    - `codeHash`: optional _string_ (hash)
    - `index`: _string_ (hex integer)
  - `nonceChanges`: array of _object_
    - `index`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
  - `storageChanges`: array of _object_
    - `changes`: array of _object_
      - `index`: _string_ (hex integer)
      - `value`: _string_ (hash)
    - `key`: _string_ (hash)
  - `storageReads`: array of _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getBlockByHash

Retrieves a block by hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)

2. `returnFullTransactionObjects`: _boolean_

   Optional, defaults to `false`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockByHash",
      "params": [blockHash, returnFullTransactionObjects]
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
  - `author`: optional _string_ (address)
  - `baseFeePerGas`: optional _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessListHash`: optional _string_ (hash)
  - `difficulty`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `hash`: _string_ (hash) or `null`
  - `logsBloom`: _string_ (hex data) or `null`
  - `miner`: _string_ (address) or `null`
  - `mixHash`: optional _string_ (hash)
  - `nonce`: _string_ (8-byte hex data) or `null`
  - `number`: _string_ (hex integer) or `null`
  - `parentBeaconBlockRoot`: optional _string_ (hash)
  - `parentHash`: _string_ (hash)
  - `receiptsRoot`: _string_ (hash)
  - `requestsHash`: optional _string_ (hash)
  - `sha3Uncles`: _string_ (hash)
  - `signature`: optional _string_ (hex data)
  - `size`: _string_ (hex integer)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: _string_ (hash)
  - `step`: optional _integer_
  - `timestamp`: _string_ (hex integer)
  - `totalDifficulty`: optional _string_ (hex integer)
  - `transactions`: optional array of _string_ (hash), or array of _object_ (transaction, same as `result` in `eth_getTransactionByHash`) when full transactions are requested
  - `transactionsRoot`: _string_ (hash)
  - `uncles`: array of _string_ (hash)
  - `withdrawals`: optional array of _object_
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)
  - `withdrawalsRoot`: optional _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getBlockByNumber

Retrieves a block by number

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

2. `returnFullTransactionObjects`: _boolean_

   Optional, defaults to `false`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockByNumber",
      "params": [blockParameter, returnFullTransactionObjects]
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
  - `author`: optional _string_ (address)
  - `baseFeePerGas`: optional _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessListHash`: optional _string_ (hash)
  - `difficulty`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `hash`: _string_ (hash) or `null`
  - `logsBloom`: _string_ (hex data) or `null`
  - `miner`: _string_ (address) or `null`
  - `mixHash`: optional _string_ (hash)
  - `nonce`: _string_ (8-byte hex data) or `null`
  - `number`: _string_ (hex integer) or `null`
  - `parentBeaconBlockRoot`: optional _string_ (hash)
  - `parentHash`: _string_ (hash)
  - `receiptsRoot`: _string_ (hash)
  - `requestsHash`: optional _string_ (hash)
  - `sha3Uncles`: _string_ (hash)
  - `signature`: optional _string_ (hex data)
  - `size`: _string_ (hex integer)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: _string_ (hash)
  - `step`: optional _integer_
  - `timestamp`: _string_ (hex integer)
  - `totalDifficulty`: optional _string_ (hex integer)
  - `transactions`: optional array of _string_ (hash), or array of _object_ (transaction, same as `result` in `eth_getTransactionByHash`) when full transactions are requested
  - `transactionsRoot`: _string_ (hash)
  - `uncles`: array of _string_ (hash)
  - `withdrawals`: optional array of _object_
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)
  - `withdrawalsRoot`: optional _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getBlockFinalityByHash

_Available on XDC networks only._

Returns the percentage of masternodes that signed the block identified by hash. Not V2 finality; see XDPoS_getV2BlockByHash for that.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockFinalityByHash",
      "params": [blockHash]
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

### eth_getBlockFinalityByNumber

_Available on XDC networks only._

Returns the percentage of masternodes that signed the given block. Not V2 finality; see XDPoS_getV2BlockByNumber for that.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockFinalityByNumber",
      "params": [blockParameter]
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

### eth_getBlockReceipts

Get receipts from all transactions from particular block, more efficient than fetching the receipts one-by-one.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockReceipts",
      "params": [blockParameter]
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
  - `to`: _string_ (address) or `null`
  - `transactionHash`: _string_ (hash)
  - `transactionIndex`: _string_ (hex integer)
  - `type`: _string_ (transaction type)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getBlockSignersByHash

_Available on XDC networks only._

Returns the masternodes that signed the block identified by hash.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockSignersByHash",
      "params": [blockHash]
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

`result`: array of _string_ (address)

</TabItem>
</Tabs>

### eth_getBlockSignersByNumber

_Available on XDC networks only._

Returns the masternodes that signed the given block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockSignersByNumber",
      "params": [blockParameter]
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

`result`: array of _string_ (address)

</TabItem>
</Tabs>

### eth_getBlockTransactionCountByHash

Returns number of transactions in the block block hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockTransactionCountByHash",
      "params": [blockHash]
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

`result`: _string_ (hex integer)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getBlockTransactionCountByNumber

Returns number of transactions in the block by block number

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getBlockTransactionCountByNumber",
      "params": [blockParameter]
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

`result`: _string_ (hex integer)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getCandidateStatus

_Available on XDC networks only._

Returns the status and stake of one masternode candidate in the given epoch.

<Tabs>
<TabItem value="params" label="Parameters">

1. `coinbase`: _string_ (address)

2. `epoch`: _object_
    - `epochNumber`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getCandidateStatus",
      "params": [coinbase, epoch]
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
  - `capacity`: _string_ (decimal integer)
  - `epoch`: _string_ (hex integer)
  - `status`: _string_
  - `success`: _boolean_

</TabItem>
</Tabs>

### eth_getCandidates

_Available on XDC networks only._

Returns the status and stake of every masternode candidate in the given epoch.

<Tabs>
<TabItem value="params" label="Parameters">

1. `epoch`: _object_
    - `epochNumber`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getCandidates",
      "params": [epoch]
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
  - `candidates`: optional map of _object_
    - `capacity`: _string_ (decimal integer)
    - `status`: _string_
  - `epoch`: _string_ (hex integer)
  - `success`: _boolean_

</TabItem>
</Tabs>

### eth_getCode

Returns account code at given address and block

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getCode",
      "params": [address, blockParameter]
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

`result`: _string_ (hex data)

</TabItem>
</Tabs>

### eth_getFilterChanges

Reads filter changes

<Tabs>
<TabItem value="params" label="Parameters">

1. `filterId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getFilterChanges",
      "params": [filterId]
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

</TabItem>
</Tabs>

### eth_getFilterLogs

Reads filter changes

<Tabs>
<TabItem value="params" label="Parameters">

1. `filterId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getFilterLogs",
      "params": [filterId]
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
  - `address`: _string_ (address)
  - `blockHash`: _string_ (hash)
  - `blockNumber`: _string_ (hex integer)
  - `blockTimestamp`: _string_ (hex integer)
  - `data`: _string_ (hex data)
  - `logIndex`: _string_ (hex integer)
  - `removed`: _boolean_
  - `topics`: array of _string_ (hash)
  - `transactionHash`: _string_ (hash)
  - `transactionIndex`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getHeaderByHash

Retrieves a block header by hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getHeaderByHash",
      "params": [blockHash]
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
  - `author`: optional _string_ (address)
  - `baseFeePerGas`: optional _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessListHash`: optional _string_ (hash)
  - `difficulty`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `hash`: _string_ (hash) or `null`
  - `logsBloom`: _string_ (hex data) or `null`
  - `miner`: _string_ (address) or `null`
  - `mixHash`: optional _string_ (hash)
  - `nonce`: _string_ (8-byte hex data) or `null`
  - `number`: _string_ (hex integer) or `null`
  - `parentBeaconBlockRoot`: optional _string_ (hash)
  - `parentHash`: optional _string_ (hash)
  - `receiptsRoot`: optional _string_ (hash)
  - `requestsHash`: optional _string_ (hash)
  - `sha3Uncles`: optional _string_ (hash)
  - `signature`: optional _string_ (hex data)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: optional _string_ (hash)
  - `step`: optional _integer_
  - `timestamp`: _string_ (hex integer)
  - `transactionsRoot`: optional _string_ (hash)
  - `withdrawalsRoot`: optional _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getHeaderByNumber

Retrieves a block header by number

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getHeaderByNumber",
      "params": [blockParameter]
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
  - `author`: optional _string_ (address)
  - `baseFeePerGas`: optional _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessListHash`: optional _string_ (hash)
  - `difficulty`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `hash`: _string_ (hash) or `null`
  - `logsBloom`: _string_ (hex data) or `null`
  - `miner`: _string_ (address) or `null`
  - `mixHash`: optional _string_ (hash)
  - `nonce`: _string_ (8-byte hex data) or `null`
  - `number`: _string_ (hex integer) or `null`
  - `parentBeaconBlockRoot`: optional _string_ (hash)
  - `parentHash`: optional _string_ (hash)
  - `receiptsRoot`: optional _string_ (hash)
  - `requestsHash`: optional _string_ (hash)
  - `sha3Uncles`: optional _string_ (hash)
  - `signature`: optional _string_ (hex data)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: optional _string_ (hash)
  - `step`: optional _integer_
  - `timestamp`: _string_ (hex integer)
  - `transactionsRoot`: optional _string_ (hash)
  - `withdrawalsRoot`: optional _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getLogs

Reads logs

<Tabs>
<TabItem value="params" label="Parameters">

1. `filter`: _object_
    - `address`: _string_ (address), array of _string_ (address), or `null`
    - `blockHash`: _string_ (hash, not allowed with `fromBlock` or `toBlock`)
    - `fromBlock`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`) or _integer_ (block number)
    - `toBlock`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`) or _integer_ (block number)
    - `topics`: array of (_string_ (hash), array of _string_ (hash), or `null`)
    - `useIndex`: _boolean_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getLogs",
      "params": [filter]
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
  - `address`: _string_ (address)
  - `blockHash`: _string_ (hash)
  - `blockNumber`: _string_ (hex integer)
  - `blockTimestamp`: _string_ (hex integer)
  - `data`: _string_ (hex data)
  - `logIndex`: _string_ (hex integer)
  - `removed`: _boolean_
  - `topics`: array of _string_ (hash)
  - `transactionHash`: _string_ (hash)
  - `transactionIndex`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getOwnerByCoinbase

_Available on XDC networks only._

Returns the masternode owner for a coinbase address at the given block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `coinbase`: _string_ (address)

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getOwnerByCoinbase",
      "params": [coinbase, blockParameter]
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

`result`: _string_ (address)

</TabItem>
</Tabs>

### eth_getProof

https://github.com/ethereum/EIPs/issues/1186

<Tabs>
<TabItem value="params" label="Parameters">

1. `accountAddress`: _string_ (address)

2. `storageKeys`: array of _string_ (hex storage slot), or a _string_ holding that array as JSON

3. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getProof",
      "params": [accountAddress, storageKeys, blockParameter]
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
  - `accountProof`: array of _string_ (hex data)
  - `address`: _string_ (address)
  - `balance`: _string_ (hex integer)
  - `codeHash`: _string_ (hash)
  - `nonce`: _string_ (hex integer)
  - `storageHash`: _string_ (hash)
  - `storageProof`: array of _object_
    - `key`: optional _string_ (hex data)
    - `proof`: array of _string_ (hex data)
    - `value`: optional _string_ (hex data)

</TabItem>
</Tabs>

### eth_getRawTransactionByBlockHashAndIndex

Retrieves a transaction RLP by block hash and index

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)

2. `positionIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getRawTransactionByBlockHashAndIndex",
      "params": [blockHash, positionIndex]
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

`result`: _string_ (hex data)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getRawTransactionByBlockNumberAndIndex

Retrieves a transaction RLP by block number and index

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

2. `positionIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getRawTransactionByBlockNumberAndIndex",
      "params": [blockParameter, positionIndex]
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

`result`: _string_ (hex data)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getRawTransactionByHash

Retrieves a transaction RLP by hash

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
      "method": "eth_getRawTransactionByHash",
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

`result`: _string_ (hex data)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getRewardByHash

_Available on XDC networks only._

Returns epoch reward distribution for the block identified by hash.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getRewardByHash",
      "params": [blockHash]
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
  - `rewards`: map of map of _string_
  - `rewardsObserver`: map of map of _string_
  - `rewardsProtector`: map of map of _string_
  - `signers`: map of _object_
    - `reward`: _string_
    - `sign`: _string_ (hex integer)
  - `signersObserver`: map of _object_
    - `reward`: _string_
    - `sign`: _string_ (hex integer)
  - `signersProtector`: map of _object_
    - `reward`: _string_
    - `sign`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getStakerROI

_Available on XDC networks only._

Estimates the annual return, in percent, for staking on the network.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getStakerROI",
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

`result`: _number_

</TabItem>
</Tabs>

### eth_getStakerROIMasternode

_Available on XDC networks only._

Estimates the annual return, in percent, for staking on a specific masternode.

<Tabs>
<TabItem value="params" label="Parameters">

1. `masternode`: _string_ (address)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getStakerROIMasternode",
      "params": [masternode]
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

`result`: _number_

</TabItem>
</Tabs>

### eth_getStorageAt

Returns storage data at address. storage_index

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

2. `positionIndex`: _string_ (hex storage slot)

3. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getStorageAt",
      "params": [address, positionIndex, blockParameter]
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

`result`: _string_ (hex data)

</TabItem>
</Tabs>

### eth_getStorageValues

Returns storage values for multiple slots across multiple accounts in a single request. Total slot count across all addresses must not exceed 1024.

<Tabs>
<TabItem value="params" label="Parameters">

1. `requests`: map of address to array of _string_ (hex storage slot), 1 to 1024 slots in total

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getStorageValues",
      "params": [requests, blockParameter]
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

`result`: map of address to array of _string_ (32-byte hex data)

</TabItem>
</Tabs>

### eth_getTokenStats

_Available on XDC networks only._

Returns the minted and burned token totals as of the given epoch.

<Tabs>
<TabItem value="params" label="Parameters">

1. `epoch`: _object_
    - `epochNumber`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getTokenStats",
      "params": [epoch]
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
  - `blockHash`: optional _string_ (hash)
  - `blockNumber`: _string_ (hex integer)
  - `epochNum`: _string_ (hex integer)
  - `minted`: _string_ (hex integer)
  - `upgradeEpochNum`: _string_ (hex integer)
  - `v1`: optional _object_
    - `minted`: _string_ (hex integer)
  - `v2`: optional _object_
    - `burned`: _string_ (hex integer)
    - `minted`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getTransactionAndReceiptProof

_Available on XDC networks only._

Returns Merkle proofs for a transaction and its receipt.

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
      "method": "eth_getTransactionAndReceiptProof",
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

`result`: _object_
  - `blockHash`: _string_ (hash)
  - `key`: _string_
  - `receiptProofKeys`: array of _string_
  - `receiptProofValues`: array of _string_
  - `receiptRoot`: _string_ (hash)
  - `txProofKeys`: array of _string_
  - `txProofValues`: array of _string_
  - `txRoot`: _string_ (hash)

</TabItem>
</Tabs>

### eth_getTransactionByBlockHashAndIndex

Retrieves a transaction by block hash and index

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)

2. `positionIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getTransactionByBlockHashAndIndex",
      "params": [blockHash, positionIndex]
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

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getTransactionByBlockNumberAndIndex

Retrieves a transaction by block number and index

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

2. `positionIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getTransactionByBlockNumberAndIndex",
      "params": [blockParameter, positionIndex]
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

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getTransactionByHash

Retrieves a transaction by hash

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
      "method": "eth_getTransactionByHash",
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

`result`: _object_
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

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getTransactionCount

Returns account nonce (number of transactions from the account since genesis) at the given block number

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getTransactionCount",
      "params": [address, blockParameter]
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_getTransactionReceipt

Retrieves a transaction receipt by tx hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `txHashData`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getTransactionReceipt",
      "params": [txHashData]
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
  - `to`: _string_ (address) or `null`
  - `transactionHash`: _string_ (hash)
  - `transactionIndex`: _string_ (hex integer)
  - `type`: _string_ (transaction type)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getUncleByBlockHashAndIndex

Retrieves an uncle block header by block hash and uncle index

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHashData`: _string_ (hash)

2. `positionIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getUncleByBlockHashAndIndex",
      "params": [blockHashData, positionIndex]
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
  - `author`: optional _string_ (address)
  - `baseFeePerGas`: optional _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessListHash`: optional _string_ (hash)
  - `difficulty`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `hash`: _string_ (hash) or `null`
  - `logsBloom`: _string_ (hex data) or `null`
  - `miner`: _string_ (address) or `null`
  - `mixHash`: optional _string_ (hash)
  - `nonce`: _string_ (8-byte hex data) or `null`
  - `number`: _string_ (hex integer) or `null`
  - `parentBeaconBlockRoot`: optional _string_ (hash)
  - `parentHash`: _string_ (hash)
  - `receiptsRoot`: _string_ (hash)
  - `requestsHash`: optional _string_ (hash)
  - `sha3Uncles`: _string_ (hash)
  - `signature`: optional _string_ (hex data)
  - `size`: _string_ (hex integer)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: _string_ (hash)
  - `step`: optional _integer_
  - `timestamp`: _string_ (hex integer)
  - `totalDifficulty`: optional _string_ (hex integer)
  - `transactions`: optional array of _string_ (hash), or array of _object_ (transaction, same as `result` in `eth_getTransactionByHash`) when full transactions are requested
  - `transactionsRoot`: _string_ (hash)
  - `uncles`: array of _string_ (hash)
  - `withdrawals`: optional array of _object_
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)
  - `withdrawalsRoot`: optional _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getUncleByBlockNumberAndIndex

Retrieves an uncle block header by block number and uncle index

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

2. `positionIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getUncleByBlockNumberAndIndex",
      "params": [blockParameter, positionIndex]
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
  - `author`: optional _string_ (address)
  - `baseFeePerGas`: optional _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessListHash`: optional _string_ (hash)
  - `difficulty`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `hash`: _string_ (hash) or `null`
  - `logsBloom`: _string_ (hex data) or `null`
  - `miner`: _string_ (address) or `null`
  - `mixHash`: optional _string_ (hash)
  - `nonce`: _string_ (8-byte hex data) or `null`
  - `number`: _string_ (hex integer) or `null`
  - `parentBeaconBlockRoot`: optional _string_ (hash)
  - `parentHash`: _string_ (hash)
  - `receiptsRoot`: _string_ (hash)
  - `requestsHash`: optional _string_ (hash)
  - `sha3Uncles`: _string_ (hash)
  - `signature`: optional _string_ (hex data)
  - `size`: _string_ (hex integer)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: _string_ (hash)
  - `step`: optional _integer_
  - `timestamp`: _string_ (hex integer)
  - `totalDifficulty`: optional _string_ (hex integer)
  - `transactions`: optional array of _string_ (hash), or array of _object_ (transaction, same as `result` in `eth_getTransactionByHash`) when full transactions are requested
  - `transactionsRoot`: _string_ (hash)
  - `uncles`: array of _string_ (hash)
  - `withdrawals`: optional array of _object_
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)
  - `withdrawalsRoot`: optional _string_ (hash)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getUncleCountByBlockHash

Returns number of uncles in the block by block hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getUncleCountByBlockHash",
      "params": [blockHash]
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

`result`: _string_ (hex integer)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_getUncleCountByBlockNumber

Returns number of uncles in the block by block number

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_getUncleCountByBlockNumber",
      "params": [blockParameter]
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

`result`: _string_ (hex integer)

`result` may be `null` in a successful response.

</TabItem>
</Tabs>

### eth_maxPriorityFeePerGas

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_maxPriorityFeePerGas",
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_newBlockFilter

Creates an update filter

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_newBlockFilter",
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_newFilter

Creates an update filter

<Tabs>
<TabItem value="params" label="Parameters">

1. `filter`: _object_
    - `address`: _string_ (address), array of _string_ (address), or `null`
    - `blockHash`: _string_ (hash, not allowed with `fromBlock` or `toBlock`)
    - `fromBlock`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`) or _integer_ (block number)
    - `toBlock`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`) or _integer_ (block number)
    - `topics`: array of (_string_ (hash), array of _string_ (hash), or `null`)
    - `useIndex`: _boolean_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_newFilter",
      "params": [filter]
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_newPendingTransactionFilter

Creates an update filter

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_newPendingTransactionFilter",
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_pendingTransactions

Returns the pending transactions list

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_pendingTransactions",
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

`result`: array of _object_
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

### eth_protocolVersion

Returns ETH protocol version

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_protocolVersion",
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

`result`: _string_

</TabItem>
</Tabs>

### eth_sendRawTransaction

Send a raw transaction to the tx pool and broadcasting

<Tabs>
<TabItem value="params" label="Parameters">

1. `transaction`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_sendRawTransaction",
      "params": [transaction]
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

`result`: _string_ (hash)

</TabItem>
</Tabs>

### eth_sendRawTransactionSync

Submits a raw transaction and waits for inclusion in a block, returning the receipt or a timeout error.

<Tabs>
<TabItem value="params" label="Parameters">

1. `transaction`: _string_ (hex data)

2. `timeoutMs`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_sendRawTransactionSync",
      "params": [transaction, timeoutMs]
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
  - `to`: _string_ (address) or `null`
  - `transactionHash`: _string_ (hash)
  - `transactionIndex`: _string_ (hex integer)
  - `type`: _string_ (transaction type)

</TabItem>
</Tabs>

### eth_sendTransaction

Send a transaction to the tx pool and broadcasting. Conflicting non-null `input` and `data` are rejected before transaction-field validation. Blob versioned hashes are decoded as byte arrays; invalid lengths are rejected during Blob transaction conversion, not JSON decoding. For duplicate fields, the last value is used, except for transaction type selection: it uses the first non-null `type` and every non-null occurrence of the fields that select a type, even when a later duplicate is `null` (see the `type` field).

<Tabs>
<TabItem value="params" label="Parameters">

1. `rpcTx`: _object_
    - `accessList`: array of _object_
      _(not in type `0x0`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data)
      _(types `0x3` and `0x6` only)_
    - `blobs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `blockTimestamp`: _string_ (hex integer)
    - `chainId`: _string_ (hex integer)
    - `commitments`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `data`: _string_ (hex data)
      _(input only, never written)_
    - `frames`: array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: _string_ (hex integer)
      - `target`: _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: _string_ (address)
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer)
    - `hash`: _string_ (hash)
    - `input`: _string_ (hex data)
    - `maxFee`: _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: _string_ (hex integer)
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `nonce`: _string_ (hex integer)
    - `nonceKeys`: array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer)
    - `s`: _string_ (hex integer)
    - `signatures`: array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: _string_ (address)
    - `to`: _string_ (address)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), and `0x6` (Frame). On input, a `type` above `0x4` that is one of these selects it. A lower, unknown or absent `type` is ignored, and the non-null fields present select it: `accessList` selects `0x1`; `maxFeePerGas` and `maxPriorityFeePerGas` select `0x2`; `blobVersionedHashes`, `blobs`, and `maxFeePerBlobGas` select `0x3`; `authorizationList` selects `0x4`; `frames` selects `0x6`. When they select several types, the highest applies. Each of these fields present must be a field of the applied type. Without any of them, `gasPrice` selects `0x0`, else `0x2` applies. For a repeated key, the selection uses the first non-null `type` and every non-null occurrence of these fields and `gasPrice`, even when a later duplicate is `null`, though the last value is the one read)_
    - `v`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
    - `yParity`: _string_ (hex integer)
      _(not in type `0x0`)_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_sendTransaction",
      "params": [rpcTx]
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

`result`: _string_ (hash)

</TabItem>
</Tabs>

### eth_sign

Returns an EIP-191 signature over the provided message

<Tabs>
<TabItem value="params" label="Parameters">

1. `addressData`: _string_ (address)

2. `message`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_sign",
      "params": [addressData, message]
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

`result`: _string_ (hex data)

</TabItem>
</Tabs>

### eth_signTransaction

Signs the transaction using the unlocked sender account and returns the RLP-encoded signed transaction together with the parsed object. Conflicting non-null `input` and `data` are rejected before transaction-field validation. Blob versioned hashes are decoded as byte arrays; invalid lengths are rejected during Blob transaction conversion, not JSON decoding. For duplicate fields, the last value is used, except for transaction type selection: it uses the first non-null `type` and every non-null occurrence of the fields that select a type, even when a later duplicate is `null` (see the `type` field).

Disabled unless `JsonRpc.EnableEthSignTransaction` (default `false`) is `true`: otherwise it fails with `-32601`. The transaction must set `gas`, `nonce`, and its fees: `gasPrice`, or `maxFeePerGas` and `maxPriorityFeePerGas`. A frame transaction may instead set `maxFee` and `maxPriorityFeePerGas`, without `maxFeePerGas` or `maxFeePerBlobGas`.

<Tabs>
<TabItem value="params" label="Parameters">

1. `rpcTx`: _object_
    - `accessList`: array of _object_
      _(not in type `0x0`)_
      - `address`: _string_ (address)
      - `storageKeys`: array of _string_ (32-byte hex data)
    - `authorizationList`: array of _object_
      _(type `0x4` only)_
      - `address`: _string_ (address)
      - `chainId`: _string_ (hex integer)
      - `nonce`: _string_ (hex integer)
      - `r`: _string_ (hex integer)
      - `s`: _string_ (hex integer)
      - `yParity`: _string_ (hex integer)
    - `blobVersionedHashes`: array of _string_ (hex data)
      _(types `0x3` and `0x6` only)_
    - `blobs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `blockTimestamp`: _string_ (hex integer)
    - `chainId`: _string_ (hex integer)
    - `commitments`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `data`: _string_ (hex data)
      _(input only, never written)_
    - `frames`: array of _object_
      _(type `0x6` only)_
      - `data`: _string_ (hex data)
      - `executionGas`: _string_ (hex integer)
      - `flags`: _integer_
      - `mode`: _integer_
      - `stateGas`: _string_ (hex integer)
      - `target`: _string_ (address)
      - `value`: _string_ (hex integer)
    - `from`: _string_ (address)
    - `gas`: _string_ (hex integer)
    - `gasPrice`: _string_ (hex integer)
    - `hash`: _string_ (hash)
    - `input`: _string_ (hex data)
    - `maxFee`: _string_ (hex integer)
      _(type `0x6` only)_
    - `maxFeePerBlobGas`: _string_ (hex integer)
      _(types `0x3` and `0x6` only)_
    - `maxFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `maxPriorityFeePerGas`: _string_ (hex integer)
      _(not in types `0x0` or `0x1`)_
    - `nonce`: _string_ (hex integer)
    - `nonceKeys`: array of _string_ (hex integer)
      _(type `0x6` only)_
    - `proofs`: array of _string_ (hex data)
      _(type `0x3` only)_
    - `r`: _string_ (hex integer)
    - `s`: _string_ (hex integer)
    - `signatures`: array of _object_
      _(type `0x6` only)_
      - `msg`: _string_ (hex data)
      - `scheme`: _integer_
      - `signature`: _string_ (hex data)
      - `signer`: _string_ (address)
    - `to`: _string_ (address)
    - `transactionIndex`: _string_ (hex integer)
    - `type`: _string_ (transaction type)
      _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), and `0x6` (Frame). On input, a `type` above `0x4` that is one of these selects it. A lower, unknown or absent `type` is ignored, and the non-null fields present select it: `accessList` selects `0x1`; `maxFeePerGas` and `maxPriorityFeePerGas` select `0x2`; `blobVersionedHashes`, `blobs`, and `maxFeePerBlobGas` select `0x3`; `authorizationList` selects `0x4`; `frames` selects `0x6`. When they select several types, the highest applies. Each of these fields present must be a field of the applied type. Without any of them, `gasPrice` selects `0x0`, else `0x2` applies. For a repeated key, the selection uses the first non-null `type` and every non-null occurrence of these fields and `gasPrice`, even when a later duplicate is `null`, though the last value is the one read)_
    - `v`: _string_ (hex integer)
    - `value`: _string_ (hex integer)
    - `yParity`: _string_ (hex integer)
      _(not in type `0x0`)_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_signTransaction",
      "params": [rpcTx]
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
  - `raw`: _string_ (hex data)
  - `tx`: _object_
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

### eth_simulateV1

Executes a simulation across multiple blocks (does not create a transaction or block). A non-null `input` takes precedence over `data`. Blob versioned hashes are decoded as byte arrays; invalid lengths are rejected during Blob transaction conversion, not JSON decoding. For duplicate fields, the last value is used, except for transaction type selection: it uses the first non-null `type` and every non-null occurrence of the fields that select a type, even when a later duplicate is `null` (see the `type` field).

<Tabs>
<TabItem value="params" label="Parameters">

1. `payload`: _object_
    - `blockStateCalls`: array of _object_
      - `blockOverrides`: _object_
        - `baseFeePerGas`: _string_ (hex integer)
        - `beaconRoot`: _string_ (hash)
        - `blobBaseFee`: _string_ (hex integer)
        - `feeRecipient`: _string_ (address)
        - `gasLimit`: _string_ (hex integer)
        - `number`: _string_ (hex integer)
        - `prevRandao`: _string_ (hash)
        - `time`: _string_ (hex integer)
        - `withdrawals`: array of _object_
          - `address`: _string_ (address)
          - `amount`: _string_ (hex integer)
          - `index`: _string_ (hex integer)
          - `validatorIndex`: _string_ (hex integer)
      - `calls`: array of _object_
        - `accessList`: array of _object_
          _(not in types `0x0` or `0x7e`)_
          - `address`: _string_ (address)
          - `storageKeys`: array of _string_ (32-byte hex data)
        - `authorizationList`: array of _object_
          _(type `0x4` only)_
          - `address`: _string_ (address)
          - `chainId`: _string_ (hex integer)
          - `nonce`: _string_ (hex integer)
          - `r`: _string_ (hex integer)
          - `s`: _string_ (hex integer)
          - `yParity`: _string_ (hex integer)
        - `blobVersionedHashes`: array of _string_ (hex data)
          _(types `0x3` and `0x6` only)_
        - `blobs`: array of _string_ (hex data)
          _(type `0x3` only)_
        - `blockHash`: _string_ (hash)
        - `blockNumber`: _string_ (hex integer)
        - `blockTimestamp`: _string_ (hex integer)
        - `chainId`: _string_ (hex integer)
          _(not in type `0x7e`)_
        - `commitments`: array of _string_ (hex data)
          _(type `0x3` only)_
        - `data`: _string_ (hex data)
          _(not in type `0x7e`; input only, never written)_
        - `depositReceiptVersion`: _string_ (hex integer)
          _(type `0x7e` only)_
        - `frames`: array of _object_
          _(type `0x6` only)_
          - `data`: _string_ (hex data)
          - `executionGas`: _string_ (hex integer)
          - `flags`: _integer_
          - `mode`: _integer_
          - `stateGas`: _string_ (hex integer)
          - `target`: _string_ (address)
          - `value`: _string_ (hex integer)
        - `from`: _string_ (address)
        - `gas`: _string_ (hex integer)
        - `gasPrice`: _string_ (hex integer)
          _(not in type `0x7e`)_
        - `hash`: _string_ (hash)
        - `input`: _string_ (hex data)
        - `isSystemTx`: _boolean_
          _(type `0x7e` only)_
        - `maxFee`: _string_ (hex integer)
          _(type `0x6` only)_
        - `maxFeePerBlobGas`: _string_ (hex integer)
          _(types `0x3` and `0x6` only)_
        - `maxFeePerGas`: _string_ (hex integer)
          _(not in types `0x0`, `0x1`, or `0x7e`)_
        - `maxPriorityFeePerGas`: _string_ (hex integer)
          _(not in types `0x0`, `0x1`, or `0x7e`)_
        - `mint`: _string_ (hex integer)
          _(type `0x7e` only)_
        - `nonce`: _string_ (hex integer)
        - `nonceKeys`: array of _string_ (hex integer)
          _(type `0x6` only)_
        - `proofs`: array of _string_ (hex data)
          _(type `0x3` only)_
        - `r`: _string_ (hex integer)
          _(not in type `0x7e`)_
        - `s`: _string_ (hex integer)
          _(not in type `0x7e`)_
        - `signatures`: array of _object_
          _(type `0x6` only)_
          - `msg`: _string_ (hex data)
          - `scheme`: _integer_
          - `signature`: _string_ (hex data)
          - `signer`: _string_ (address)
        - `sourceHash`: _string_ (hash)
          _(type `0x7e` only)_
        - `to`: _string_ (address)
        - `transactionIndex`: _string_ (hex integer)
        - `type`: _string_ (transaction type)
          _(one of `0x0` (Legacy), `0x1` (AccessList), `0x2` (EIP1559), `0x3` (Blob), `0x4` (SetCode), `0x6` (Frame), and `0x7e` (Deposit, OP Stack networks only). On input, a `type` above `0x4` that is one of these selects it. A lower, unknown or absent `type` is ignored, and the non-null fields present select it: `accessList` selects `0x1`; `maxFeePerGas` and `maxPriorityFeePerGas` select `0x2`; `blobVersionedHashes`, `blobs`, and `maxFeePerBlobGas` select `0x3`; `authorizationList` selects `0x4`; `frames` selects `0x6`. When they select several types, the highest applies. Each of these fields present must be a field of the applied type. Without any of them, `gasPrice` selects `0x0`, else `0x2` applies. For a repeated key, the selection uses the first non-null `type` and every non-null occurrence of these fields and `gasPrice`, even when a later duplicate is `null`, though the last value is the one read)_
        - `v`: _string_ (hex integer)
          _(not in type `0x7e`)_
        - `value`: _string_ (hex integer)
        - `yParity`: _string_ (hex integer)
          _(not in types `0x0` or `0x7e`)_
      - `stateOverrides`: map of _object_
        - `balance`: _string_ (hex integer)
        - `code`: _string_ (hex data)
        - `movePrecompileToAddress`: _string_ (address)
        - `nonce`: _string_ (hex integer)
        - `state`: map of _string_ (hash)
        - `stateDiff`: map of _string_ (hash)
    - `returnFullTransactionObjects`: _boolean_
    - `returnFullTransactions`: _boolean_
    - `traceTransfers`: _boolean_
    - `validation`: _boolean_

2. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_simulateV1",
      "params": [payload, blockParameter]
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
  - `author`: optional _string_ (address)
  - `baseFeePerGas`: optional _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessListHash`: optional _string_ (hash)
  - `calls`: array of _object_
    - `error`: optional _object_
      - `code`: _integer_
      - `data`: optional _string_ (hex data)
      - `message`: optional _string_
    - `frameResults`: optional array of _object_
      - `executionGasUsed`: _string_ (hex integer)
      - `gasUsed`: _string_ (hex integer)
      - `logs`: array of _object_
        - `address`: _string_ (address)
        - `blockHash`: _string_ (hash)
        - `blockNumber`: _string_ (hex integer)
        - `blockTimestamp`: _string_ (hex integer)
        - `data`: _string_ (hex data)
        - `logIndex`: _string_ (hex integer)
        - `removed`: _boolean_
        - `topics`: array of _string_ (hash)
        - `transactionHash`: _string_ (hash)
        - `transactionIndex`: _string_ (hex integer)
      - `returnData`: _string_ (hex data)
      - `stateGasUsed`: _string_ (hex integer)
      - `status`: _string_ (hex integer)
    - `gasUsed`: optional _string_ (hex integer)
    - `logs`: array of _object_
      - `address`: _string_ (address)
      - `blockHash`: _string_ (hash)
      - `blockNumber`: _string_ (hex integer)
      - `blockTimestamp`: _string_ (hex integer)
      - `data`: _string_ (hex data)
      - `logIndex`: _string_ (hex integer)
      - `removed`: _boolean_
      - `topics`: array of _string_ (hash)
      - `transactionHash`: _string_ (hash)
      - `transactionIndex`: _string_ (hex integer)
    - `maxUsedGas`: optional _string_ (hex integer)
    - `returnData`: optional _string_ (hex data)
    - `status`: _string_ (hex integer)
  - `difficulty`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `hash`: _string_ (hash) or `null`
  - `logsBloom`: _string_ (hex data) or `null`
  - `miner`: _string_ (address) or `null`
  - `mixHash`: optional _string_ (hash)
  - `nonce`: _string_ (8-byte hex data) or `null`
  - `number`: _string_ (hex integer) or `null`
  - `parentBeaconBlockRoot`: optional _string_ (hash)
  - `parentHash`: _string_ (hash)
  - `receiptsRoot`: _string_ (hash)
  - `requestsHash`: optional _string_ (hash)
  - `sha3Uncles`: _string_ (hash)
  - `signature`: optional _string_ (hex data)
  - `size`: _string_ (hex integer)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: _string_ (hash)
  - `step`: optional _integer_
  - `timestamp`: _string_ (hex integer)
  - `totalDifficulty`: optional _string_ (hex integer)
  - `transactions`: optional array of _string_ (hash), or array of _object_ (transaction, same as `result` in `eth_getTransactionByHash`) when full transactions are requested
  - `transactionsRoot`: _string_ (hash)
  - `uncles`: array of _string_ (hash)
  - `withdrawals`: optional array of _object_
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)
  - `withdrawalsRoot`: optional _string_ (hash)

</TabItem>
</Tabs>

### eth_snapshot

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

Returns full state snapshot

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_snapshot",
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

`result`: _string_ (hex data)

</TabItem>
</Tabs>

### eth_subscribe

Starts a subscription to a particular event over WebSockets. A JSON-RPC notification with event payload and subscription id is sent to a client for every event matching the subscription topic.

:::info
This method is enabled by adding `subscribe` to [`JsonRpc.EnabledModules`](../../fundamentals/configuration.md#jsonrpc-enabledmodules).
:::

<Tabs>
<TabItem value="params" label="Parameters">

1. `subscriptionName`: _string_

2. `args`: depends on `subscriptionName`:

   - For `logs`, `filter`: _object_
     - `address`: _string_ (address)
     - `fromBlock`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`)
     - `toBlock`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`)
     - `topics`: array of _string_ (hex data)

   - For `newHeads` and `newPendingTransactions`, `includeTransactions`: _boolean_ or _object_ (optional)
     - `true` or `false`, or an object `{"includeTransactions": true}` or `{"includeTransactions": false}`. The default is `false`. See the subscription topics below for the effect.

</TabItem>
<TabItem value="request" label="Request" default>

```bash
wscat -c localhost:8545
```

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "method": "eth_subscribe",
  "params": [subscriptionName, args]
}
```

</TabItem>
<TabItem value="response" label="Response">

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "result": "0x..." // subscription id
}
```

`result`: _string_

</TabItem>
<TabItem value="notif" label="Notification">

```json
{
  "jsonrpc": "2.0",
  "method": "eth_subscription",
  "params": {
    "subscription": "0x...", // subscription id
    "result": payload
  }
}
```

See specific subcription topic below for `payload` details.

</TabItem>
</Tabs>

#### Subscription topics

<details>
<summary className="nd-details-heading">

##### newHeads

</summary>

Subscribes to incoming block headers. Fires a notification each time a new header is appended to the chain, including chain reorganizations.

Notification `payload`: _object_

- `author`: _string_ (address)
- `baseFeePerGas`: _string_ (hex integer)
- `blobGasUsed`: _string_ (hex integer)
- `difficulty`: _string_ (hex integer)
- `excessBlobGas`: _string_ (hex integer)
- `extraData`: _string_ (hex data)
- `gasLimit`: _string_ (hex integer)
- `gasUsed`: _string_ (hex integer)
- `hash`: _string_ (hash)
- `logsBloom`: _string_ (hex data)
- `miner`: _string_ (address)
- `mixHash`: _string_ (hash)
- `nonce`: _string_ (hex data)
- `number`: _string_ (hex integer)
- `parentBeaconBlockRoot`: _string_ (hash)
- `parentHash`: _string_ (hash)
- `receiptsRoot`: _string_ (hash)
- `sha3Uncles`: _string_ (hash)
- `signature`: _string_ (hex data)
- `size`: _string_ (hex integer)
- `stateRoot`: _string_ (hash)
- `step`: _string_ (hex integer)
- `timestamp`: _string_ (hex integer)
- `totalDifficulty`: _string_ (hex integer)
- `transactions`: array of _string_ (hash). If `includeTransactions` is `true`, array of _object_ (full transactions, as in `eth_getBlockByHash` with full transactions)
- `transactionsRoot`: _string_ (hash)
- `uncles`: array of _string_ (hash)
- `withdrawals`: array of _object_
  - `address`: _string_ (address)
  - `amount`: _string_ (hex integer)
  - `index`: _string_ (hex integer)
  - `validatorIndex`: _string_ (hex integer)
- `withdrawalsRoot`: _string_ (hash)

</details>

<details>
<summary className="nd-details-heading">

##### logs

</summary>

Subscribes to incoming logs filtered by the given options. In case of a chain reorganization, previously sent logs on the old chain will be re-sent with the `removed` field set to `true`.

Notification `payload`: _object_

- `address`: _string_ (address)
- `blockHash`: _string_ (hash)
- `blockNumber`: _string_ (hex integer)
- `data`: _string_ (hex data)
- `logIndex`: _string_ (hex integer)
- `removed`: _boolean_
- `topics`: array of _string_ (hash)
- `transactionHash`: _string_ (hash)
- `transactionIndex`: _string_ (hex integer)
- `transactionLogIndex`: _string_ (hex integer)

</details>

<details>
<summary className="nd-details-heading">

##### newPendingTransactions

</summary>

Subscribes to incoming pending transactions. By default, returns the transaction hash. If `includeTransactions` is `true`, returns the full transaction.

Notification `payload`:

- by default: _string_ (hash)
- if `includeTransactions` is `true`: _object_ (the same fields as `eth_getTransactionByHash` returns for a pending transaction)

</details>

<details>
<summary className="nd-details-heading">

##### droppedPendingTransactions

</summary>

Subscribes to transactions evicted from the transaction pool. Returns the transaction hash.

Notification `payload`: _string_ (hash)

</details>

<details>
<summary className="nd-details-heading">

##### syncing

</summary>

Subscribes to syncing events. Returns `false` (once) if the node is synced or an object with statistics (once) when the node starts syncing.

Notification `payload`:

- if synced: _boolean_
- if syncing: _object_
  - `currentBlock`: _string_ (hex integer)
  - `highestBlock`: _string_ (hex integer)
  - `isSyncing`: _boolean_
  - `startingBlock`: _string_ (hex integer)

</details>
### eth_syncing

Returns syncing status

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_syncing",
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

`result`: `false` when not syncing, else _object_
  - `currentBlock`: _string_ (hex integer)
  - `healedBytecodes`: _string_ (hex integer)
  - `healedTrienodes`: _string_ (hex integer)
  - `highestBlock`: _string_ (hex integer)
  - `startingBlock`: _string_ (hex integer)
  - `syncedAccounts`: _string_ (hex integer)
  - `syncedBytecodes`: _string_ (hex integer)
  - `syncedStorage`: _string_ (hex integer)
  - `warpChunksAmount`: _string_ (hex integer)
  - `warpChunksProcessed`: _string_ (hex integer)

</TabItem>
</Tabs>

### eth_uninstallFilter

Creates an update filter

<Tabs>
<TabItem value="params" label="Parameters">

1. `filterId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "eth_uninstallFilter",
      "params": [filterId]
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

`result`: _boolean_

</TabItem>
</Tabs>

### eth_unsubscribe

Unsubscribes from a subscription.

:::info
This method is enabled by adding `subscribe` to [`JsonRpc.EnabledModules`](../../fundamentals/configuration.md#jsonrpc-enabledmodules).
:::

<Tabs>
<TabItem value="params" label="Parameters">

1. `subscriptionId`: *string*


</TabItem>
<TabItem value="request" label="Request" default>

```bash
wscat -c localhost:8545
```

```json
{
  "jsonrpc": "2.0",
  "id": 0,
  "method": "eth_unsubscribe",
  "params": [subscriptionId]
}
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

`result`: *boolean* (`true` if unsubscribed successfully; otherwise, `false`)

</TabItem>
</Tabs>
### taiko_getSyncMode

_Available on Taiko networks only._

Returns the node sync mode.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taiko_getSyncMode",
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

`result`: _string_

</TabItem>
</Tabs>

### taiko_getTdxGuestInfo

_Available on Taiko networks only._

Returns the TDX guest information for instance registration.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taiko_getTdxGuestInfo",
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
  - `issuerType`: _string_
  - `metadata`: optional _object_
  - `nonce`: _string_
  - `publicKey`: _string_
  - `quote`: _string_

</TabItem>
</Tabs>

### taiko_headL1Origin

_Available on Taiko networks only._

Returns the latest L2 block's corresponding L1 origin.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taiko_headL1Origin",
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
  - `blockId`: _string_ (hex integer)
  - `buildPayloadArgsId`: optional array of _integer_
  - `isForcedInclusion`: _boolean_
  - `isPreconfBlock`: _boolean_
  - `l1BlockHash`: _string_ (hash)
  - `l1BlockHeight`: optional _string_ (hex integer)
  - `l2BlockHash`: optional _string_ (hash)
  - `signature`: optional _string_ (hex data)

</TabItem>
</Tabs>

### taiko_l1OriginByID

_Available on Taiko networks only._

Returns the L2 block's corresponding L1 origin.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taiko_l1OriginByID",
      "params": [blockId]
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
  - `blockId`: _string_ (hex integer)
  - `buildPayloadArgsId`: optional array of _integer_
  - `isForcedInclusion`: _boolean_
  - `isPreconfBlock`: _boolean_
  - `l1BlockHash`: _string_ (hash)
  - `l1BlockHeight`: optional _string_ (hex integer)
  - `l2BlockHash`: optional _string_ (hash)
  - `signature`: optional _string_ (hex data)

</TabItem>
</Tabs>

### taiko_tdxBootstrap

_Available on Taiko networks only._

Bootstraps the TDX service (generates key, gets initial quote).

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taiko_tdxBootstrap",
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
  - `issuerType`: _string_
  - `metadata`: optional _object_
  - `nonce`: _string_
  - `publicKey`: _string_
  - `quote`: _string_

</TabItem>
</Tabs>

### taiko_tdxSignBlockHeader

_Available on Taiko networks only._

Returns TDX signed block header for the specified block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParameter`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taiko_tdxSignBlockHeader",
      "params": [blockParameter]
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
  - `blockHash`: _string_ (hash)
  - `header`: _object_
    - `baseFeePerGas`: optional _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessListHash`: optional _string_ (hash)
    - `difficulty`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `hash`: _string_ (hash) or `null`
    - `logsBloom`: _string_ (hex data) or `null`
    - `miner`: optional _string_ (address)
    - `mixHash`: optional _string_ (hash)
    - `nonce`: optional _string_ (hex data)
    - `number`: _string_ (hex integer)
    - `parentBeaconBlockRoot`: optional _string_ (hash)
    - `parentHash`: optional _string_ (hash)
    - `receiptsRoot`: optional _string_ (hash)
    - `requestsHash`: optional _string_ (hash)
    - `sha3Uncles`: optional _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: optional _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactionsRoot`: optional _string_ (hash)
    - `withdrawalsRoot`: optional _string_ (hash)
  - `signature`: _string_ (hex data)
  - `stateRoot`: _string_ (hash)

</TabItem>
</Tabs>

