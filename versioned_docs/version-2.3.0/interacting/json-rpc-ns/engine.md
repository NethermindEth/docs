---
title: engine namespace
sidebar_label: engine
sidebar_position: 3
description: "Reference for the engine JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

The `engine` methods are served on the Engine API endpoint, set by `JsonRpc.EngineHost` and `JsonRpc.EnginePort`, on a `JsonRpc.AdditionalRpcUrls` entry with the `engine` module, and over IPC when `JsonRpc.IpcEnabledModules` includes `Engine`. HTTP and WebSocket requests need a JWT signed with the secret in `JsonRpc.JwtSecretFile`, unless their `AdditionalRpcUrls` entry ends in `no-auth`; IPC requests need none. See [JWT](../engine-api.md#jwt) for how to create the `$JWT` the request examples send.

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### engine_exchangeCapabilities

Returns the currently supported list of Engine API methods.

<Tabs>
<TabItem value="params" label="Parameters">

1. `methods`: array of _string_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_exchangeCapabilities",
      "params": [methods]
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

`result`: array of _string_

</TabItem>
</Tabs>

### engine_exchangeTransitionConfigurationV1

Returns PoS transition configuration.

<Tabs>
<TabItem value="params" label="Parameters">

1. `beaconTransitionConfiguration`: _object_
    - `terminalBlockHash`: _string_ (hash)
    - `terminalBlockNumber`: _string_ (hex integer)
    - `terminalTotalDifficulty`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_exchangeTransitionConfigurationV1",
      "params": [beaconTransitionConfiguration]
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
  - `terminalBlockHash`: _string_ (hash)
  - `terminalBlockNumber`: _string_ (hex integer)
  - `terminalTotalDifficulty`: optional _string_ (hex integer)

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV1

Applies fork choice and starts building a new block if payload attributes are present.

The version of `payloadAttributes` is that of the newest field present: `withdrawals` 2, `parentBeaconBlockRoot` 3, `slotNumber` or `targetGasLimit` 4, `inclusionListTransactions` 5, else 1. It must be the version of the fork at its `timestamp` (1 Paris, 2 Shanghai, 3 Cancun to Osaka, 4 Amsterdam, 5 Bogota), and every field of that version is required: `timestamp`, `prevRandao` and `suggestedFeeRecipient` in all of them. This method accepts version 1.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV1",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV1 (OP Stack)

_The OP Stack variant of [`engine_forkchoiceUpdatedV1`](#engine_forkchoiceupdatedv1), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `eiP1559Params`: _string_ (hex data)
    - `gasLimit`: _string_ (hex integer)
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `minBaseFee`: _string_ (hex integer)
    - `noTxPool`: _boolean_
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV1",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV1 (Taiko)

_The Taiko variant of [`engine_forkchoiceUpdatedV1`](#engine_forkchoiceupdatedv1), registered in its place on Taiko networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blockMetadata`: _object_
      - `batchID`: _string_ (hex integer)
      - `beneficiary`: _string_ (address)
      - `extraData`: _string_ (hex data)
      - `gasLimit`: _string_ (hex integer)
      - `mixHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
      - `txList`: _string_ (hex data)
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `l1Origin`: _object_
      - `blockId`: _string_ (hex integer)
      - `buildPayloadArgsId`: array of _integer_
      - `isForcedInclusion`: _boolean_
      - `isPreconfBlock`: _boolean_
      - `l1BlockHash`: _string_ (hash)
      - `l1BlockHeight`: _string_ (hex integer)
      - `l2BlockHash`: _string_ (hash)
      - `signature`: _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV1",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV2

Applies fork choice and starts building a new block if payload attributes are present.

The version of `payloadAttributes` is that of the newest field present: `withdrawals` 2, `parentBeaconBlockRoot` 3, `slotNumber` or `targetGasLimit` 4, `inclusionListTransactions` 5, else 1. It must be the version of the fork at its `timestamp` (1 Paris, 2 Shanghai, 3 Cancun to Osaka, 4 Amsterdam, 5 Bogota), and every field of that version is required: `timestamp`, `prevRandao` and `suggestedFeeRecipient` in all of them. This method accepts versions 1 and 2.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV2",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV2 (OP Stack)

_The OP Stack variant of [`engine_forkchoiceUpdatedV2`](#engine_forkchoiceupdatedv2), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `eiP1559Params`: _string_ (hex data)
    - `gasLimit`: _string_ (hex integer)
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `minBaseFee`: _string_ (hex integer)
    - `noTxPool`: _boolean_
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV2",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV2 (Taiko)

_The Taiko variant of [`engine_forkchoiceUpdatedV2`](#engine_forkchoiceupdatedv2), registered in its place on Taiko networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blockMetadata`: _object_
      - `batchID`: _string_ (hex integer)
      - `beneficiary`: _string_ (address)
      - `extraData`: _string_ (hex data)
      - `gasLimit`: _string_ (hex integer)
      - `mixHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
      - `txList`: _string_ (hex data)
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `l1Origin`: _object_
      - `blockId`: _string_ (hex integer)
      - `buildPayloadArgsId`: array of _integer_
      - `isForcedInclusion`: _boolean_
      - `isPreconfBlock`: _boolean_
      - `l1BlockHash`: _string_ (hash)
      - `l1BlockHeight`: _string_ (hex integer)
      - `l2BlockHash`: _string_ (hash)
      - `signature`: _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV2",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV3

Applies fork choice and starts building a new block if payload attributes are present.

The version of `payloadAttributes` is that of the newest field present: `withdrawals` 2, `parentBeaconBlockRoot` 3, `slotNumber` or `targetGasLimit` 4, `inclusionListTransactions` 5, else 1. It must be the version of the fork at its `timestamp` (1 Paris, 2 Shanghai, 3 Cancun to Osaka, 4 Amsterdam, 5 Bogota), and every field of that version is required: `timestamp`, `prevRandao` and `suggestedFeeRecipient` in all of them. This method accepts version 3.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV3",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV3 (OP Stack)

_The OP Stack variant of [`engine_forkchoiceUpdatedV3`](#engine_forkchoiceupdatedv3), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `eiP1559Params`: _string_ (hex data)
    - `gasLimit`: _string_ (hex integer)
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `minBaseFee`: _string_ (hex integer)
    - `noTxPool`: _boolean_
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV3",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV3 (Taiko)

_The Taiko variant of [`engine_forkchoiceUpdatedV3`](#engine_forkchoiceupdatedv3), registered in its place on Taiko networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blockMetadata`: _object_
      - `batchID`: _string_ (hex integer)
      - `beneficiary`: _string_ (address)
      - `extraData`: _string_ (hex data)
      - `gasLimit`: _string_ (hex integer)
      - `mixHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
      - `txList`: _string_ (hex data)
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `l1Origin`: _object_
      - `blockId`: _string_ (hex integer)
      - `buildPayloadArgsId`: array of _integer_
      - `isForcedInclusion`: _boolean_
      - `isPreconfBlock`: _boolean_
      - `l1BlockHash`: _string_ (hash)
      - `l1BlockHeight`: _string_ (hex integer)
      - `l2BlockHash`: _string_ (hash)
      - `signature`: _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV3",
      "params": [forkchoiceState, payloadAttributes]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV4

Applies fork choice and starts building a new block if payload attributes are present.

The version of `payloadAttributes` is that of the newest field present: `withdrawals` 2, `parentBeaconBlockRoot` 3, `slotNumber` or `targetGasLimit` 4, `inclusionListTransactions` 5, else 1. It must be the version of the fork at its `timestamp` (1 Paris, 2 Shanghai, 3 Cancun to Osaka, 4 Amsterdam, 5 Bogota), and every field of that version is required: `timestamp`, `prevRandao` and `suggestedFeeRecipient` in all of them. This method accepts version 4.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.

3. `custodyColumns`: _string_ (16-byte hex data, a bitfield of 128 cells: bit `i` is bit `i % 8` of byte `i / 8`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV4",
      "params": [forkchoiceState, payloadAttributes, custodyColumns]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_forkchoiceUpdatedV5

Applies fork choice and starts building a new block if payload attributes are present.

The version of `payloadAttributes` is that of the newest field present: `withdrawals` 2, `parentBeaconBlockRoot` 3, `slotNumber` or `targetGasLimit` 4, `inclusionListTransactions` 5, else 1. It must be the version of the fork at its `timestamp` (1 Paris, 2 Shanghai, 3 Cancun to Osaka, 4 Amsterdam, 5 Bogota), and every field of that version is required: `timestamp`, `prevRandao` and `suggestedFeeRecipient` in all of them. This method accepts version 5, in which `inclusionListTransactions` may be empty.

<Tabs>
<TabItem value="params" label="Parameters">

1. `forkchoiceState`: _object_
    - `finalizedBlockHash`: _string_ (hash)
    - `headBlockHash`: _string_ (hash)
    - `safeBlockHash`: _string_ (hash)

2. `payloadAttributes`: _object_
    - `inclusionListTransactions`: array of _string_ (hex data)
    - `parentBeaconBlockRoot`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `suggestedFeeRecipient`: _string_ (address)
    - `targetGasLimit`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

   Optional, defaults to `null`.

3. `custodyColumns`: _string_ (16-byte hex data, a bitfield of 128 cells: bit `i` is bit `i % 8` of byte `i / 8`)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_forkchoiceUpdatedV5",
      "params": [forkchoiceState, payloadAttributes, custodyColumns]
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
  - `payloadId`: _string_ or `null`
  - `payloadStatus`: _object_
    - `inclusionListSatisfied`: _boolean_ or `null`
    - `latestValidHash`: _string_ (hash) or `null`
    - `status`: _string_
    - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_getBlobsV1

Returns requested blobs and proofs.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blobVersionedHashes`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getBlobsV1",
      "params": [blobVersionedHashes]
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
  - `blob`: _string_ (hex data)
  - `proof`: _string_ (hex data)

A blob missing from the pool is a `null` item.

</TabItem>
</Tabs>

### engine_getBlobsV2

Returns requested blobs and proofs.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blobVersionedHashes`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getBlobsV2",
      "params": [blobVersionedHashes]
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
  - `blob`: _string_ (hex data)
  - `proofs`: array of _string_ (hex data)

`result` is `null` when any requested blob is missing from the pool, or while the node is behind the chain head.

</TabItem>
</Tabs>

### engine_getBlobsV3

Returns requested blobs and proofs.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blobVersionedHashes`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getBlobsV3",
      "params": [blobVersionedHashes]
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
  - `blob`: _string_ (hex data)
  - `proofs`: array of _string_ (hex data)

`result` is `null` while the node is behind the chain head. A blob missing from the pool is a `null` item.

</TabItem>
</Tabs>

### engine_getBlobsV4

Returns requested blob cells and proofs.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blobVersionedHashes`: array of _string_ (hex data)

2. `indicesBitarray`: _string_ (16-byte hex data, a bitfield of 128 cells: bit `i` is bit `i % 8` of byte `i / 8`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getBlobsV4",
      "params": [blobVersionedHashes, indicesBitarray]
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
  - `blob_cells`: optional array of (_string_ (hex data) or `null`)
  - `proofs`: optional array of (_string_ (hex data) or `null`)

`result` is `null` while the node is syncing. A blob with no cells in the pool is a `null` item. In each item, `blob_cells` and `proofs` follow the set bits of `indicesBitarray` in increasing order, with `null` for a requested cell that is unavailable and for its proof.

</TabItem>
</Tabs>

### engine_getClientVersionV1

Returns the client version specification.

<Tabs>
<TabItem value="params" label="Parameters">

1. `clientVersionV1`: _object_
    - `code`: _string_
    - `commit`: _string_
    - `name`: _string_
    - `version`: _string_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getClientVersionV1",
      "params": [clientVersionV1]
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
  - `code`: _string_
  - `commit`: _string_
  - `name`: _string_
  - `version`: _string_

</TabItem>
</Tabs>

### engine_getInclusionListV1

Builds an inclusion list from the local mempool.

<Tabs>
<TabItem value="params" label="Parameters">

1. `parentBlockHash`: _string_ (hash)

   Optional, defaults to `null`.


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getInclusionListV1",
      "params": [parentBlockHash]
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

`result`: array of _string_ (hex data)

</TabItem>
</Tabs>

### engine_getPayloadBodiesByHashV1

Returns an array of execution payload bodies for the list of provided block hashes.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHashes`: array of _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadBodiesByHashV1",
      "params": [blockHashes]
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
  - `transactions`: array of _string_ (hex data)
  - `withdrawals`: array of _object_ or `null`
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)

A block that is not known, or whose body is not stored, is a `null` item.

</TabItem>
</Tabs>

### engine_getPayloadBodiesByHashV2

Returns an array of execution payload bodies for the list of provided block hashes.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockHashes`: array of _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadBodiesByHashV2",
      "params": [blockHashes]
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
  - `blockAccessList`: _string_ (hex data) or `null`
  - `transactions`: array of _string_ (hex data)
  - `withdrawals`: array of _object_ or `null`
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)

A block that is not known, or whose body is not stored, is a `null` item.

</TabItem>
</Tabs>

### engine_getPayloadBodiesByRangeV1

Returns an array of execution payload bodies for the provided number range

<Tabs>
<TabItem value="params" label="Parameters">

1. `start`: _string_ (hex integer)

2. `count`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadBodiesByRangeV1",
      "params": [start, count]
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
  - `transactions`: array of _string_ (hex data)
  - `withdrawals`: array of _object_ or `null`
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)

A number without a canonical block, or a block whose body is not stored, is a `null` item.

</TabItem>
</Tabs>

### engine_getPayloadBodiesByRangeV2

Returns an array of execution payload bodies for the provided number range

<Tabs>
<TabItem value="params" label="Parameters">

1. `start`: _string_ (hex integer)

2. `count`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadBodiesByRangeV2",
      "params": [start, count]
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
  - `blockAccessList`: _string_ (hex data) or `null`
  - `transactions`: array of _string_ (hex data)
  - `withdrawals`: array of _object_ or `null`
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)

A number without a canonical block, or a block whose body is not stored, is a `null` item.

</TabItem>
</Tabs>

### engine_getPayloadV1

Returns the most recent version of an execution payload with respect to the transaction set contained by the mempool.

Returns a payload built for a block before Cancun. Otherwise it fails with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV1",
      "params": [payloadId]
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
  - `baseFeePerGas`: _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessList`: optional _string_ (hex data)
  - `blockHash`: _string_ (hash)
  - `blockNumber`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `feeRecipient`: _string_ (address)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `logsBloom`: _string_ (hex data)
  - `parentHash`: _string_ (hash)
  - `prevRandao`: _string_ (hash)
  - `receiptsRoot`: _string_ (hash)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: _string_ (hash)
  - `timestamp`: _string_ (hex integer)
  - `transactions`: array of _string_ (hex data)
  - `withdrawals`: optional array of _object_
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)

</TabItem>
</Tabs>

### engine_getPayloadV1 (OP Stack)

_The OP Stack variant of [`engine_getPayloadV1`](#engine_getpayloadv1), registered in its place on OP Stack networks._

Returns the most recent version of an execution payload with respect to the transaction set contained by the mempool.

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV1",
      "params": [payloadId]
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
  - `baseFeePerGas`: _string_ (hex integer)
  - `blobGasUsed`: optional _string_ (hex integer)
  - `blockAccessList`: optional _string_ (hex data)
  - `blockHash`: _string_ (hash)
  - `blockNumber`: _string_ (hex integer)
  - `excessBlobGas`: optional _string_ (hex integer)
  - `extraData`: _string_ (hex data)
  - `feeRecipient`: _string_ (address)
  - `gasLimit`: _string_ (hex integer)
  - `gasUsed`: _string_ (hex integer)
  - `logsBloom`: _string_ (hex data)
  - `parentHash`: _string_ (hash)
  - `prevRandao`: _string_ (hash)
  - `receiptsRoot`: _string_ (hash)
  - `slotNumber`: optional _string_ (hex integer)
  - `stateRoot`: _string_ (hash)
  - `timestamp`: _string_ (hex integer)
  - `transactions`: array of _string_ (hex data)
  - `withdrawals`: optional array of _object_
    - `address`: _string_ (address)
    - `amount`: _string_ (hex integer)
    - `index`: _string_ (hex integer)
    - `validatorIndex`: _string_ (hex integer)

</TabItem>
</Tabs>

### engine_getPayloadV2

Returns the most recent version of an execution payload and fees with respect to the transaction set contained by the mempool.

Returns a payload built for a block before Cancun. Otherwise it fails with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV2",
      "params": [payloadId]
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
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: optional _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: optional _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

</TabItem>
</Tabs>

### engine_getPayloadV2 (OP Stack)

_The OP Stack variant of [`engine_getPayloadV2`](#engine_getpayloadv2), registered in its place on OP Stack networks._

Returns the most recent version of an execution payload with respect to the transaction set contained by the mempool.

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV2",
      "params": [payloadId]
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
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: optional _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: optional _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

</TabItem>
</Tabs>

### engine_getPayloadV3

Returns the most recent version of an execution payload and fees with respect to the transaction set contained by the mempool.

Returns a payload built for a block from Cancun and before Prague. Otherwise it fails with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV3",
      "params": [payloadId]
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
  - `blobsBundle`: _object_
    - `blobs`: array of _string_ (hex data)
    - `commitments`: array of _string_ (hex data)
    - `proofs`: array of _string_ (hex data)
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: optional _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: optional _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
  - `shouldOverrideBuilder`: _boolean_

</TabItem>
</Tabs>

### engine_getPayloadV3 (OP Stack)

_The OP Stack variant of [`engine_getPayloadV3`](#engine_getpayloadv3), registered in its place on OP Stack networks._

Returns the most recent version of an execution payload with respect to the transaction set contained by the mempool.

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV3",
      "params": [payloadId]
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
  - `blobsBundle`: _object_
    - `blobs`: array of _string_ (hex data)
    - `commitments`: array of _string_ (hex data)
    - `proofs`: array of _string_ (hex data)
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: optional _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
  - `parentBeaconBlockRoot`: _string_ (hash)
  - `shouldOverrideBuilder`: _boolean_

</TabItem>
</Tabs>

### engine_getPayloadV4

Returns the most recent version of an execution payload and fees with respect to the transaction set contained by the mempool.

Returns a payload built for a block from Prague and before Osaka. Otherwise it fails with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV4",
      "params": [payloadId]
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
  - `blobsBundle`: _object_
    - `blobs`: array of _string_ (hex data)
    - `commitments`: array of _string_ (hex data)
    - `proofs`: array of _string_ (hex data)
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: optional _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: optional _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
  - `executionRequests`: optional array of _string_ (hex data)
  - `shouldOverrideBuilder`: _boolean_

</TabItem>
</Tabs>

### engine_getPayloadV4 (OP Stack)

_The OP Stack variant of [`engine_getPayloadV4`](#engine_getpayloadv4), registered in its place on OP Stack networks._

Returns the most recent version of an execution payload and fees with respect to the transaction set contained by the mempool.

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV4",
      "params": [payloadId]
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
  - `blobsBundle`: _object_
    - `blobs`: array of _string_ (hex data)
    - `commitments`: array of _string_ (hex data)
    - `proofs`: array of _string_ (hex data)
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: optional _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
  - `executionRequests`: optional array of _string_ (hex data)
  - `parentBeaconBlockRoot`: _string_ (hash)
  - `shouldOverrideBuilder`: _boolean_

</TabItem>
</Tabs>

### engine_getPayloadV5

Returns the most recent version of an execution payload and fees with respect to the transaction set contained by the mempool.

Returns a payload built for a block from Osaka and before Amsterdam. Otherwise it fails with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV5",
      "params": [payloadId]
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
  - `blobsBundle`: _object_
    - `blobs`: array of _string_ (hex data)
    - `commitments`: array of _string_ (hex data)
    - `proofs`: array of _string_ (hex data)
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: optional _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: optional _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: optional _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
  - `executionRequests`: optional array of _string_ (hex data)
  - `shouldOverrideBuilder`: _boolean_

</TabItem>
</Tabs>

### engine_getPayloadV6

Returns the most recent version of an execution payload and fees with respect to the transaction set contained by the mempool.

Returns a payload built for a block from Amsterdam (EIP-7928 block-level access lists). Otherwise it fails with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadId`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_getPayloadV6",
      "params": [payloadId]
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
  - `blobsBundle`: _object_
    - `blobs`: array of _string_ (hex data)
    - `commitments`: array of _string_ (hex data)
    - `proofs`: array of _string_ (hex data)
  - `blockValue`: _string_ (hex integer)
  - `executionPayload`: optional _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: optional _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data) or `null`
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: optional _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer) or `null`
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: optional array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
  - `executionRequests`: optional array of _string_ (hex data)
  - `shouldOverrideBuilder`: _boolean_

</TabItem>
</Tabs>

### engine_newPayloadV1

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

Accepts an `executionPayload` without `withdrawals`, `blobGasUsed`, `excessBlobGas` and `blockAccessList`, for a block before Shanghai. Wrong fields and a block of another fork fail with `-32602` (Invalid params).

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV1",
      "params": [executionPayload]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV1 (OP Stack)

_The OP Stack variant of [`engine_newPayloadV1`](#engine_newpayloadv1), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV1",
      "params": [executionPayload]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV1 (Taiko)

_The Taiko variant of [`engine_newPayloadV1`](#engine_newpayloadv1), registered in its place on Taiko networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `headerDifficulty`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `txHash`: _string_ (hash)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
    - `withdrawalsHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV1",
      "params": [executionPayload]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV2

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

Accepts an `executionPayload` for a block before Cancun: without `withdrawals` before Shanghai, with `withdrawals` from Shanghai. `blobGasUsed`, `excessBlobGas` and `blockAccessList` must be absent. Wrong fields fail with `-32602` (Invalid params), and a block of another fork with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV2",
      "params": [executionPayload]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV2 (OP Stack)

_The OP Stack variant of [`engine_newPayloadV2`](#engine_newpayloadv2), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV2",
      "params": [executionPayload]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV2 (Taiko)

_The Taiko variant of [`engine_newPayloadV2`](#engine_newpayloadv2), registered in its place on Taiko networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `headerDifficulty`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `txHash`: _string_ (hash)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
    - `withdrawalsHash`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV2",
      "params": [executionPayload]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV3

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

The `executionPayload` needs `withdrawals`, `blobGasUsed` and `excessBlobGas`, each present and not `null`; `blockAccessList` and `slotNumber` must be absent. `parentBeaconBlockRoot` must not be `null`. For a block from Cancun and before Prague. Wrong fields fail with `-32602` (Invalid params), and a block of another fork with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV3",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV3 (OP Stack)

_The OP Stack variant of [`engine_newPayloadV3`](#engine_newpayloadv3), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV3",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV3 (Taiko)

_The Taiko variant of [`engine_newPayloadV3`](#engine_newpayloadv3), registered in its place on Taiko networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `headerDifficulty`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `transactionsHash`: _string_ (hash)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
    - `withdrawalsHash`: _string_ (hash)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV3",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV4

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

The `executionPayload` needs `withdrawals`, `blobGasUsed` and `excessBlobGas`, each present and not `null`; `blockAccessList` may only be empty and `slotNumber` must be absent. `parentBeaconBlockRoot` must not be `null`, and `executionRequests` is required. For a block from Prague and before Amsterdam. Wrong fields fail with `-32602` (Invalid params), and a block of another fork with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV4",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV4 (OP Stack)

_The OP Stack variant of [`engine_newPayloadV4`](#engine_newpayloadv4), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
    - `withdrawalsRoot`: _string_ (hash)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV4",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV5

Verifies the payload according to the execution environment rules and returns the verification status and hash of the last valid block.

The `executionPayload` needs `withdrawals`, `blobGasUsed`, `excessBlobGas`, `blockAccessList` and `slotNumber`, each present and not `null`. `parentBeaconBlockRoot` must not be `null`, and `executionRequests` is required. For a block from Amsterdam and before Bogota. Wrong fields fail with `-32602` (Invalid params), and a block of another fork with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV5",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadV6

Verifies the payload according to the execution environment rules and returns the verification status (including inclusion-list compliance) and hash of the last valid block.

The `executionPayload` needs the fields of `engine_newPayloadV5`, for a block from Bogota. Wrong fields fail with `-32602` (Invalid params), and a block of another fork with `-38005` (Unsupported fork).

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)

5. `inclusionListTransactions`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadV6",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests, inclusionListTransactions]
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
  - `inclusionListSatisfied`: _boolean_ or `null`
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`

</TabItem>
</Tabs>

### engine_newPayloadWithWitnessV4

Verifies the payload according to the execution environment rules and returns the verification status, hash of the last valid block, and the execution witness when the payload is valid.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadWithWitnessV4",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`
  - `witness`: optional _object_
    - `codes`: array of _string_ (hex data)
    - `headers`: array of _string_ (hex data)
    - `keys`: array of _string_ (hex data)
    - `state`: array of _string_ (hex data)

</TabItem>
</Tabs>

### engine_newPayloadWithWitnessV4 (OP Stack)

_The OP Stack variant of [`engine_newPayloadWithWitnessV4`](#engine_newpayloadwithwitnessv4), registered in its place on OP Stack networks._

Verifies the payload according to the execution environment rules and returns the verification status, hash of the last valid block, and the execution witness when the payload is valid.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)
    - `withdrawalsRoot`: _string_ (hash)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadWithWitnessV4",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`
  - `witness`: optional _object_
    - `codes`: array of _string_ (hex data)
    - `headers`: array of _string_ (hex data)
    - `keys`: array of _string_ (hex data)
    - `state`: array of _string_ (hex data)

</TabItem>
</Tabs>

### engine_newPayloadWithWitnessV5

Verifies the payload according to the execution environment rules and returns the verification status, hash of the last valid block, and the execution witness when the payload is valid.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadWithWitnessV5",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`
  - `witness`: optional _object_
    - `codes`: array of _string_ (hex data)
    - `headers`: array of _string_ (hex data)
    - `keys`: array of _string_ (hex data)
    - `state`: array of _string_ (hex data)

</TabItem>
</Tabs>

### engine_newPayloadWithWitnessV6

Verifies the payload according to the execution environment rules and returns the verification status, hash of the last valid block, and the execution witness when the payload is valid.

<Tabs>
<TabItem value="params" label="Parameters">

1. `executionPayload`: _object_
    - `baseFeePerGas`: _string_ (hex integer)
    - `blobGasUsed`: _string_ (hex integer)
    - `blockAccessList`: _string_ (hex data)
    - `blockHash`: _string_ (hash)
    - `blockNumber`: _string_ (hex integer)
    - `excessBlobGas`: _string_ (hex integer)
    - `extraData`: _string_ (hex data)
    - `feeRecipient`: _string_ (address)
    - `gasLimit`: _string_ (hex integer)
    - `gasUsed`: _string_ (hex integer)
    - `logsBloom`: _string_ (hex data)
    - `parentHash`: _string_ (hash)
    - `prevRandao`: _string_ (hash)
    - `receiptsRoot`: _string_ (hash)
    - `slotNumber`: _string_ (hex integer)
    - `stateRoot`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
    - `transactions`: array of _string_ (hex data)
    - `withdrawals`: array of _object_
      - `address`: _string_ (address)
      - `amount`: _string_ (hex integer)
      - `index`: _string_ (hex integer)
      - `validatorIndex`: _string_ (hex integer)

2. `blobVersionedHashes`: array of _string_ (hash)

3. `parentBeaconBlockRoot`: _string_ (hash)

4. `executionRequests`: array of _string_ (hex data)

5. `inclusionListTransactions`: array of _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_newPayloadWithWitnessV6",
      "params": [executionPayload, blobVersionedHashes, parentBeaconBlockRoot, executionRequests, inclusionListTransactions]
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
  - `latestValidHash`: _string_ (hash) or `null`
  - `status`: _string_
  - `validationError`: _string_ or `null`
  - `witness`: optional _object_
    - `codes`: array of _string_ (hex data)
    - `headers`: array of _string_ (hex data)
    - `keys`: array of _string_ (hex data)
    - `state`: array of _string_ (hex data)

</TabItem>
</Tabs>

### engine_signalSuperchainV1

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

_Available on OP Stack networks only._

Signals which protocol version is recommended and required.

<Tabs>
<TabItem value="params" label="Parameters">

1. `signal`: _object_
    - `recommended`: _string_ (32-byte hex data)
    - `required`: _string_ (32-byte hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "engine_signalSuperchainV1",
      "params": [signal]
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
  - `protocolVersion`: _string_ (32-byte hex data)

</TabItem>
</Tabs>

### taikoAuth_lastBlockIDByBatchID

_Available on Taiko networks only._

Returns the ID of the last block for the given batch.

<Tabs>
<TabItem value="params" label="Parameters">

1. `batchId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_lastBlockIDByBatchID",
      "params": [batchId]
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

### taikoAuth_lastCertainBlockIDByBatchID

_Available on Taiko networks only._

Returns the ID of the last block for the given batch from the database only, without blockchain traversal fallback.

<Tabs>
<TabItem value="params" label="Parameters">

1. `batchId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_lastCertainBlockIDByBatchID",
      "params": [batchId]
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

### taikoAuth_lastCertainL1OriginByBatchID

_Available on Taiko networks only._

Returns the L1 origin of the last block for the given batch from the database only, without blockchain traversal fallback.

<Tabs>
<TabItem value="params" label="Parameters">

1. `batchId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_lastCertainL1OriginByBatchID",
      "params": [batchId]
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

### taikoAuth_lastL1OriginByBatchID

_Available on Taiko networks only._

Returns the L1 origin of the last block for the given batch.

<Tabs>
<TabItem value="params" label="Parameters">

1. `batchId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_lastL1OriginByBatchID",
      "params": [batchId]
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

### taikoAuth_setBatchToLastBlock

_Available on Taiko networks only._

Sets the mapping from batch ID to the last block ID in this batch.

<Tabs>
<TabItem value="params" label="Parameters">

1. `batchId`: _string_ (hex integer)

2. `blockId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_setBatchToLastBlock",
      "params": [batchId, blockId]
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

### taikoAuth_setHeadL1Origin

_Available on Taiko networks only._

Updates head L1 origin.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockId`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_setHeadL1Origin",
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

`result`: _string_ (hex integer)

</TabItem>
</Tabs>

### taikoAuth_setL1OriginSignature

_Available on Taiko networks only._

Sets the L1 origin signature for the given block ID.

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockId`: _string_ (hex integer)

2. `signature`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_setL1OriginSignature",
      "params": [blockId, signature]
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

### taikoAuth_txPoolContent

_Available on Taiko networks only._

Retrieves the transaction pool content with the given upper limits.

<Tabs>
<TabItem value="params" label="Parameters">

1. `beneficiary`: _string_ (address)

2. `baseFee`: _string_ (hex integer)

3. `blockMaxGasLimit`: _string_ (hex integer)

4. `maxBytesPerTxList`: _string_ (hex integer)

5. `localAccounts`: array of _string_ (address)

6. `maxTransactionsLists`: _integer_


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_txPoolContent",
      "params": [beneficiary, baseFee, blockMaxGasLimit, maxBytesPerTxList, localAccounts, maxTransactionsLists]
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
  - `bytesLength`: _integer_
  - `estimatedGasUsed`: _integer_
  - `txList`: array of _object_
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

### taikoAuth_txPoolContentWithMinTip

_Available on Taiko networks only._

Retrieves the transaction pool content with the given upper limits including minimum tip.

<Tabs>
<TabItem value="params" label="Parameters">

1. `beneficiary`: _string_ (address)

2. `baseFee`: _string_ (hex integer)

3. `blockMaxGasLimit`: _string_ (hex integer)

4. `maxBytesPerTxList`: _string_ (hex integer)

5. `localAccounts`: array of _string_ (address)

6. `maxTransactionsLists`: _integer_

7. `minTip`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_txPoolContentWithMinTip",
      "params": [beneficiary, baseFee, blockMaxGasLimit, maxBytesPerTxList, localAccounts, maxTransactionsLists, minTip]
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
  - `bytesLength`: _integer_
  - `estimatedGasUsed`: _integer_
  - `txList`: array of _object_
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

### taikoAuth_updateL1Origin

_Available on Taiko networks only._

Updates L1 origin.

<Tabs>
<TabItem value="params" label="Parameters">

1. `l1Origin`: _object_
    - `blockId`: _string_ (hex integer)
    - `buildPayloadArgsId`: array of _integer_
    - `isForcedInclusion`: _boolean_
    - `isPreconfBlock`: _boolean_
    - `l1BlockHash`: _string_ (hash)
    - `l1BlockHeight`: _string_ (hex integer)
    - `l2BlockHash`: _string_ (hash)
    - `signature`: _string_ (hex data)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoAuth_updateL1Origin",
      "params": [l1Origin]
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

### taikoDebug_clearTxPoolForReorg

_Available on Taiko networks only._

Clears txpool state after chain reorg for testing/debugging purposes. Returns true on success.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8551 \
  -H "Authorization: Bearer $JWT" \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "taikoDebug_clearTxPoolForReorg",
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

`result`: _boolean_

</TabItem>
</Tabs>

