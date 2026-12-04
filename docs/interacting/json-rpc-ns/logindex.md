---
title: logindex namespace
sidebar_label: logindex
sidebar_position: 8
description: "Reference for the logindex JSON-RPC namespace in Nethermind 2.3.0: methods, parameters, request examples, and response formats."
---

import Tabs from "@theme/Tabs";
import TabItem from "@theme/TabItem";

The log index is built only when `LogIndex.Enabled` (default `false`) is `true`: otherwise `logIndex_blockNumbers` fails with `-32002`.

Request examples show parameter names as placeholders: replace each with its JSON value. See [JSON-RPC recipes](../rpc-recipes.md) for complete requests.

### logIndex_blockNumbers

Retrieves log index block numbers for the given filter, limited to the indexed range reported by logIndex_status.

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
      "method": "logIndex_blockNumbers",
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

`result`: array of _string_ (hex integer)

</TabItem>
</Tabs>

### logIndex_status

Retrieves log index status.

<Tabs>
<TabItem value="request" label="Request" default>

```bash
curl localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  --data '{
      "jsonrpc": "2.0",
      "id": 0,
      "method": "logIndex_status",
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
    - `fromBlock`: optional _string_ (hex integer)
    - `toBlock`: optional _string_ (hex integer)
  - `dbSize`: _string_
  - `isRunning`: _boolean_
  - `lastError`: optional _string_
  - `lastUpdate`: optional _string_ (date-time)
  - `target`: _object_
    - `fromBlock`: optional _string_ (hex integer)
    - `toBlock`: optional _string_ (hex integer)

</TabItem>
</Tabs>

