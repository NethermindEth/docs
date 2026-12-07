---
title: xdc namespace
sidebar_label: xdc
sidebar_position: 23
description: "Reference for the xdc JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### XDPoS_calculateBlockInfoByV1EpochNum

_Available on XDC networks only._

Calculates block information by V1 epoch number

<Tabs>
<TabItem value="params" label="Parameters">

1. `targetEpochNum`: _integer_ or _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_calculateBlockInfoByV1EpochNum",
      "params": [targetEpochNum]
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
  - `epochBlockHash`: optional _string_ (hash)
  - `epochConsensusVersion`: optional _string_
  - `epochFirstBlockNumber`: optional _string_ (hex integer)
  - `epochLastBlockNumber`: optional _string_ (hex integer)
  - `epochRound`: optional _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_getBlockInfoByEpochNum

_Available on XDC networks only._

Gets block information by epoch number (supports both V1 and V2)

<Tabs>
<TabItem value="params" label="Parameters">

1. `epochNumber`: _integer_ or _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getBlockInfoByEpochNum",
      "params": [epochNumber]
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
  - `epochBlockHash`: optional _string_ (hash)
  - `epochConsensusVersion`: optional _string_
  - `epochFirstBlockNumber`: optional _string_ (hex integer)
  - `epochLastBlockNumber`: optional _string_ (hex integer)
  - `epochRound`: optional _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_getBlockInfoByV2EpochNum

_Available on XDC networks only._

Gets block information by V2 epoch number

<Tabs>
<TabItem value="params" label="Parameters">

1. `epochNumber`: _integer_ or _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getBlockInfoByV2EpochNum",
      "params": [epochNumber]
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
  - `epochBlockHash`: optional _string_ (hash)
  - `epochConsensusVersion`: optional _string_
  - `epochFirstBlockNumber`: optional _string_ (hex integer)
  - `epochLastBlockNumber`: optional _string_ (hex integer)
  - `epochRound`: optional _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_getEpochNumbersBetween

_Available on XDC networks only._

Gets epoch numbers between two block numbers

<Tabs>
<TabItem value="params" label="Parameters">

1. `begin`: _string_ (hex integer)

2. `end`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getEpochNumbersBetween",
      "params": [begin, end]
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

`result`: array of _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_getLatestPoolStatus

_Available on XDC networks only._

Gets the current vote pool and timeout pool content and missing messages

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getLatestPoolStatus",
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
  - `timeout`: optional map of _object_
    - `currentNumber`: _integer_
    - `currentSigners`: optional array of _string_ (address)
    - `missingSigners`: optional array of _string_ (address)
  - `vote`: optional map of _object_
    - `currentNumber`: _integer_
    - `currentSigners`: optional array of _string_ (address)
    - `missingSigners`: optional array of _string_ (address)

</TabItem>
</Tabs>

### XDPoS_getMasternodesByNumber

_Available on XDC networks only._

Gets masternode information by block number

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockNumber`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getMasternodesByNumber",
      "params": [blockNumber]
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
  - `epoch`: _string_ (hex integer)
  - `masternodes`: optional array of _string_ (address)
  - `masternodesLen`: _integer_
  - `number`: _string_ (hex integer)
  - `penalty`: optional array of _string_ (address)
  - `penaltyLen`: _integer_
  - `round`: _string_ (hex integer)
  - `standbynodes`: optional array of _string_ (address)
  - `standbynodesLen`: _integer_

</TabItem>
</Tabs>

### XDPoS_getMissedRoundsInEpochByBlockNum

_Available on XDC networks only._

Gets missed rounds in epoch by block number (V2 consensus only)

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockNumber`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getMissedRoundsInEpochByBlockNum",
      "params": [blockNumber]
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
  - `epochBlockNumber`: optional _string_ (hex integer)
  - `epochRound`: _string_ (hex integer)
  - `missedRounds`: optional array of _object_
    - `currentBlockHash`: optional _string_ (hash)
    - `currentBlockNum`: optional _string_ (hex integer)
    - `miner`: optional _string_ (address)
    - `parentBlockHash`: optional _string_ (hash)
    - `parentBlockNum`: optional _string_ (hex integer)
    - `round`: _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_getRewardByAccount

_Available on XDC networks only._

Gets reward information for a specific account between block numbers

<Tabs>
<TabItem value="params" label="Parameters">

1. `account`: _string_ (address)

2. `begin`: _string_ (hex integer)

3. `end`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getRewardByAccount",
      "params": [account, begin, end]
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
  - `epochRewards`: optional array of _object_
    - `accountReward`: optional _string_ (hex integer)
    - `accountStatus`: optional _string_
    - `address`: optional _string_ (address)
    - `delegatedReward`: optional map of _string_ (hex integer)
    - `epochBlockNum`: _string_ (hex integer)
  - `total`: optional _object_
    - `address`: optional _string_ (address)
    - `endBlockNum`: _string_ (hex integer)
    - `startBlockNum`: _string_ (hex integer)
    - `totalAccountReward`: optional _string_ (hex integer)
    - `totalDelegatedReward`: optional map of _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_getSigners

_Available on XDC networks only._

Retrieves the list of authorized signers at the specified block

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParam`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getSigners",
      "params": [blockParam]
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

### XDPoS_getSignersAtHash

_Available on XDC networks only._

Retrieves the list of authorized signers at the specified block hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParam`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getSignersAtHash",
      "params": [blockParam]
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

### XDPoS_getSnapshot

_Available on XDC networks only._

Retrieves the state snapshot at a given block number

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParam`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getSnapshot",
      "params": [blockParam]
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
  - `hash`: _string_ (hash)
  - `number`: _string_ (hex integer)
  - `signers`: array of _string_ (address)

</TabItem>
</Tabs>

### XDPoS_getSnapshotAtHash

_Available on XDC networks only._

Retrieves the state snapshot at a given block hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParam`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getSnapshotAtHash",
      "params": [blockParam]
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
  - `hash`: _string_ (hash)
  - `number`: _string_ (hex integer)
  - `signers`: array of _string_ (address)

</TabItem>
</Tabs>

### XDPoS_getV2BlockByHash

_Available on XDC networks only._

Confirms V2 block committed status by hash

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockParam`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getV2BlockByHash",
      "params": [blockParam]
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
  - `committed`: _boolean_
  - `encodedRLP`: optional _string_
  - `error`: optional _string_
  - `hash`: optional _string_ (hash)
  - `miner`: optional _string_ (address)
  - `number`: optional _string_ (hex integer)
  - `parentHash`: optional _string_ (hash)
  - `round`: optional _string_ (hex integer)
  - `timestamp`: _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_getV2BlockByNumber

_Available on XDC networks only._

Gets V2 block information by block number

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockNumber`: _string_ (block number or hash or either of `earliest`, `finalized`, `latest`, `pending`, or `safe`), _object_ (EIP-1898 `{blockHash, requireCanonical}` or `{blockNumber}`), or _integer_ (block number, if `JsonRpc.StrictHexFormat` is `false`)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_getV2BlockByNumber",
      "params": [blockNumber]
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
  - `committed`: _boolean_
  - `encodedRLP`: optional _string_
  - `error`: optional _string_
  - `hash`: optional _string_ (hash)
  - `miner`: optional _string_ (address)
  - `number`: optional _string_ (hex integer)
  - `parentHash`: optional _string_ (hash)
  - `round`: optional _string_ (hex integer)
  - `timestamp`: _string_ (hex integer)

</TabItem>
</Tabs>

### XDPoS_networkInformation

_Available on XDC networks only._

Gets network configuration information

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "XDPoS_networkInformation",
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
  - `consensusConfigs`: optional _object_
    - `epoch`: _string_ (hex integer)
    - `gap`: _string_ (hex integer)
    - `period`: _string_ (hex integer)
    - `reward`: _string_ (hex integer)
    - `switchBlock`: _string_ (hex integer)
    - `switchEpoch`: _string_ (hex integer)
    - `v2Configs`: optional array of _object_
      - `certificateThreshold`: _number_
      - `limitPenaltyEpoch`: _string_ (hex integer)
      - `masternodeReward`: _string_ (hex integer)
      - `maxMasternodes`: _integer_
      - `maxObserverNodes`: _integer_
      - `maxProtectorNodes`: _integer_
      - `minePeriod`: _string_ (hex integer)
      - `minimumMinerBlockPerEpoch`: _string_ (hex integer)
      - `minimumSigningTx`: _string_ (hex integer)
      - `observerReward`: _string_ (hex integer)
      - `protectorReward`: _string_ (hex integer)
      - `switchRound`: _string_ (hex integer)
      - `timeoutPeriod`: _integer_
      - `timeoutSyncThreshold`: _integer_
  - `lendingAddress`: optional _string_ (address)
  - `networkId`: optional _string_ (hex integer)
  - `relayerRegistrationAddress`: optional _string_ (address)
  - `xdcValidatorAddress`: optional _string_ (address)
  - `xdcxListingAddress`: optional _string_ (address)
  - `xdczAddress`: optional _string_ (address)

</TabItem>
</Tabs>

