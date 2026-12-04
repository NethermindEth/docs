---
title: testing namespace
sidebar_label: testing
sidebar_position: 18
description: "Reference for the testing JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

The `testing` methods are registered by the Merge plugin, which loads only when `Merge.Enabled` is `true` (the default) and the chain specification's seal engine is `BeaconChain`, `Clique`, or `Ethash`.

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### testing_buildBlockV1

Building a block from provided transactions, under provided rules.

<Tabs>
<TabItem value="params" label="Parameters">

1. `parentBlockHash`: _string_ (hash)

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

3. `txRlps`: array of _string_ (hex data)

4. `extraData`: _string_ (hex data)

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
      "method": "testing_buildBlockV1",
      "params": [parentBlockHash, payloadAttributes, txRlps, extraData]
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

</TabItem>
</Tabs>

### testing_commitBlockV1

Build a block from provided transactions on top of the current chain head, commit it directly to the canonical chain via TryUpdateMainChain, and return the committed block hash. Skips the main BlockchainProcessor (so BlockProcessor.BlockProcessed and its subscribers such as FilterManager do not fire); use engine_newPayload for production-fidelity ingestion. Concurrent invocations are serialized inside the implementation, so callers do not need their own mutex; serialization order between simultaneous calls is unspecified.

<Tabs>
<TabItem value="params" label="Parameters">

1. `payloadAttributes`: _object_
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

2. `txRlps`: array of _string_ (hex data)

3. `extraData`: _string_ (hex data)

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
      "method": "testing_commitBlockV1",
      "params": [payloadAttributes, txRlps, extraData]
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

