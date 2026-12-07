---
title: optimism namespace
sidebar_label: optimism
sidebar_position: 10
description: "Reference for the optimism JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

The `optimism` methods are registered only on OP Stack networks with `Optimism.ClEnabled` set to `true`.

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### optimism_outputAtBlock

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

_Available on OP Stack networks only._

Get the output root at a specific block

<Tabs>
<TabItem value="params" label="Parameters">

1. `blockNumber`: _string_ (hex integer)


</TabItem>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "optimism_outputAtBlock",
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
  - `blockRef`: _object_
    - `hash`: _string_ (hash)
    - `l1Origin`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `sequenceNumber`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
  - `outputRoot`: _string_ (hash)
  - `stateRoot`: _string_ (hash)
  - `status`: _object_
    - `current_l1`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
    - `current_l1_finalized`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
    - `finalized_l1`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
    - `finalized_l2`: _object_
      - `hash`: _string_ (hash)
      - `l1Origin`: _object_
        - `hash`: _string_ (hash)
        - `number`: _string_ (hex integer)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `sequenceNumber`: _string_ (hex integer)
      - `timestamp`: _string_ (hex integer)
    - `head_l1`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
    - `pending_safe_l2`: _object_
      - `hash`: _string_ (hash)
      - `l1Origin`: _object_
        - `hash`: _string_ (hash)
        - `number`: _string_ (hex integer)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `sequenceNumber`: _string_ (hex integer)
      - `timestamp`: _string_ (hex integer)
    - `queued_unsafe_l2`: _object_
      - `hash`: _string_ (hash)
      - `l1Origin`: _object_
        - `hash`: _string_ (hash)
        - `number`: _string_ (hex integer)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `sequenceNumber`: _string_ (hex integer)
      - `timestamp`: _string_ (hex integer)
    - `safe_l1`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `timestamp`: _string_ (hex integer)
    - `safe_l2`: _object_
      - `hash`: _string_ (hash)
      - `l1Origin`: _object_
        - `hash`: _string_ (hash)
        - `number`: _string_ (hex integer)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `sequenceNumber`: _string_ (hex integer)
      - `timestamp`: _string_ (hex integer)
    - `unsafe_l2`: _object_
      - `hash`: _string_ (hash)
      - `l1Origin`: _object_
        - `hash`: _string_ (hash)
        - `number`: _string_ (hex integer)
      - `number`: _string_ (hex integer)
      - `parentHash`: _string_ (hash)
      - `sequenceNumber`: _string_ (hex integer)
      - `timestamp`: _string_ (hex integer)
  - `version`: _string_ (hex data)
  - `withdrawalStorageRoot`: _string_ (hash)

</TabItem>
</Tabs>

### optimism_rollupConfig

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

_Available on OP Stack networks only._

Get the rollup configuration parameters.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "optimism_rollupConfig",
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
  - `batch_inbox_address`: _string_ (address)
  - `block_time`: _string_ (hex integer)
  - `canyon_time`: optional _string_ (hex integer)
  - `chain_op_config`: _object_
    - `eip1559Denominator`: _string_ (hex integer)
    - `eip1559DenominatorCanyon`: optional _string_ (hex integer)
    - `eip1559Elasticity`: _string_ (hex integer)
  - `channel_timeout`: _string_ (hex integer)
  - `delta_time`: optional _string_ (hex integer)
  - `deposit_contract_address`: _string_ (address)
  - `ecotone_time`: optional _string_ (hex integer)
  - `fjord_time`: optional _string_ (hex integer)
  - `genesis`: _object_
    - `l1`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `l2`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `l2_time`: _string_ (hex integer)
    - `system_config`: _object_
      - `batcherAddr`: _string_ (address)
      - `eip1559Params`: _string_ (hex data)
      - `gasLimit`: _string_ (hex integer)
      - `operatorFeeParams`: _string_ (hex data)
      - `overhead`: _string_ (hex data)
      - `scalar`: _string_ (hex data)
  - `granite_time`: optional _string_ (hex integer)
  - `holocene_time`: optional _string_ (hex integer)
  - `isthmus_time`: optional _string_ (hex integer)
  - `jovian_time`: optional _string_ (hex integer)
  - `l1_chain_id`: _string_ (hex integer)
  - `l1_system_config_address`: _string_ (address)
  - `l2_chain_id`: _string_ (hex integer)
  - `max_sequencer_drift`: _string_ (hex integer)
  - `regolith_time`: optional _string_ (hex integer)
  - `seq_window_size`: _string_ (hex integer)

</TabItem>
</Tabs>

### optimism_syncStatus

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

_Available on OP Stack networks only._

Get the synchronization status.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "optimism_syncStatus",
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
  - `current_l1`: _object_
    - `hash`: _string_ (hash)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
  - `current_l1_finalized`: _object_
    - `hash`: _string_ (hash)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
  - `finalized_l1`: _object_
    - `hash`: _string_ (hash)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
  - `finalized_l2`: _object_
    - `hash`: _string_ (hash)
    - `l1Origin`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `sequenceNumber`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
  - `head_l1`: _object_
    - `hash`: _string_ (hash)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
  - `pending_safe_l2`: _object_
    - `hash`: _string_ (hash)
    - `l1Origin`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `sequenceNumber`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
  - `queued_unsafe_l2`: _object_
    - `hash`: _string_ (hash)
    - `l1Origin`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `sequenceNumber`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
  - `safe_l1`: _object_
    - `hash`: _string_ (hash)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `timestamp`: _string_ (hex integer)
  - `safe_l2`: _object_
    - `hash`: _string_ (hash)
    - `l1Origin`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `sequenceNumber`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)
  - `unsafe_l2`: _object_
    - `hash`: _string_ (hash)
    - `l1Origin`: _object_
      - `hash`: _string_ (hash)
      - `number`: _string_ (hex integer)
    - `number`: _string_ (hex integer)
    - `parentHash`: _string_ (hash)
    - `sequenceNumber`: _string_ (hex integer)
    - `timestamp`: _string_ (hex integer)

</TabItem>
</Tabs>

### optimism_version

:::caution Not implemented
Nethermind declares this method but marks it as not implemented.
:::

_Available on OP Stack networks only._

Get the software version.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "optimism_version",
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

