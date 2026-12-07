---
title: parity namespace
sidebar_label: parity
sidebar_position: 13
description: "Reference for the parity JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### parity_clearEngineSigner

_Requires an authenticated connection: the Engine API port with `parity` added to `JsonRpc.EngineEnabledModules` and a [JWT](../engine-api.md#jwt), or IPC with `parity` enabled. An `AdditionalRpcUrls` entry listing both `engine` and `parity` also works with a JWT, unless it ends in `no-auth`; such an entry is skipped while `JsonRpc.EnginePort` is set and `JsonRpc.EngineHost` is not blank._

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
      "method": "parity_clearEngineSigner",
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

### parity_enode

Returns the node enode URI.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "parity_enode",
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

### parity_getBlockReceipts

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
      "method": "parity_getBlockReceipts",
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

### parity_netPeers

Returns connected peers. Peers with non-empty protocols have completed handshake.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "parity_netPeers",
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
  - `active`: _integer_
  - `connected`: _integer_
  - `max`: _integer_
  - `peers`: array of _object_
    - `caps`: array of _string_
    - `id`: _string_
    - `name`: _string_
    - `network`: _object_
      - `localAddress`: _string_
      - `remoteAddress`: _string_
    - `protocols`: map of _object_
      - `difficulty`: optional _string_ (hex integer)
      - `head`: _string_ (hash)
      - `version`: _integer_

</TabItem>
</Tabs>

### parity_pendingTransactions

Returns a list of transactions currently in the queue. If address is provided, returns transactions only with given sender address.

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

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
      "method": "parity_pendingTransactions",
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

`result`: array of _object_
  - `blockHash`: _string_ (hash) or `null`
  - `blockNumber`: _string_ (hex integer) or `null`
  - `chainId`: optional _string_ (hex integer)
  - `condition`: _object_ or `null`
  - `creates`: _string_ (address) or `null`
  - `from`: _string_ (address)
  - `gas`: optional _string_ (hex integer)
  - `gasPrice`: optional _string_ (hex integer)
  - `hash`: _string_ (hash)
  - `input`: _string_ (hex data)
  - `nonce`: optional _string_ (hex integer)
  - `publicKey`: _string_ (hex data)
  - `r`: _string_ (hex data) or `null`
  - `raw`: _string_ (hex data)
  - `s`: _string_ (hex data) or `null`
  - `standardV`: _string_ (hex integer)
  - `to`: _string_ (address) or `null`
  - `transactionIndex`: _string_ (hex integer) or `null`
  - `v`: _string_ (hex integer)
  - `value`: optional _string_ (hex integer)

</TabItem>
</Tabs>

### parity_setEngineSigner

_Requires an authenticated connection: the Engine API port with `parity` added to `JsonRpc.EngineEnabledModules` and a [JWT](../engine-api.md#jwt), or IPC with `parity` enabled. An `AdditionalRpcUrls` entry listing both `engine` and `parity` also works with a JWT, unless it ends in `no-auth`; such an entry is skipped while `JsonRpc.EnginePort` is set and `JsonRpc.EngineHost` is not blank._

<Tabs>
<TabItem value="params" label="Parameters">

1. `address`: _string_ (address)

2. `password`: _string_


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
      "method": "parity_setEngineSigner",
      "params": [address, password]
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

### parity_setEngineSignerSecret

_Requires an authenticated connection: the Engine API port with `parity` added to `JsonRpc.EngineEnabledModules` and a [JWT](../engine-api.md#jwt), or IPC with `parity` enabled. An `AdditionalRpcUrls` entry listing both `engine` and `parity` also works with a JWT, unless it ends in `no-auth`; such an entry is skipped while `JsonRpc.EnginePort` is set and `JsonRpc.EngineHost` is not blank._

<Tabs>
<TabItem value="params" label="Parameters">

1. `privateKey`: _string_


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
      "method": "parity_setEngineSignerSecret",
      "params": [privateKey]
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

