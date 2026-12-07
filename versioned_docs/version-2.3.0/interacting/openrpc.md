---
title: OpenRPC document
description: Download the OpenRPC document of the Nethermind 2.3.0 JSON-RPC API, read its extensions, and use it with the playground and client generators.
sidebar_position: 6
---

The Nethermind JSON-RPC API is published as an [OpenRPC](https://spec.open-rpc.org) document. It describes every method that Nethermind 2.3.0 and its bundled plugins declare: parameters, result types and the namespace each method belongs to. Tools can read it to browse the API, generate clients and check requests.

The node does not serve this document. Nethermind 2.3.0 has no `rpc_discover` method; the only `rpc_` method is `rpc_modules`, and calling `rpc_discover` returns `-32601`. Download the file from this site instead.

## Download

The document is at [`/openrpc/nethermind-2.3.0.json`](pathname:///openrpc/nethermind-2.3.0.json):

```bash
curl -fsSLO https://docs.nethermind.io/openrpc/nethermind-2.3.0.json
```

| Field                | Value                                            |
| -------------------- | ------------------------------------------------ |
| `openrpc`            | `1.3.2`                                          |
| `info.title`         | `Nethermind JSON-RPC API`                        |
| `info.version`       | `2.3.0`                                          |
| `info.license`       | `LGPL-3.0-only`                                  |
| `servers`            | One entry, `JSON-RPC` at `http://localhost:8545` |
| `methods`            | 265 methods                                      |
| `components.schemas` | 211 shared schemas, each with a `title`          |

Each method has one tag, the name of its module. Use the tag to find what you must add to [`JsonRpc.EnabledModules`](./json-rpc-server.md#namespaces): a method tagged `debug` needs the `Debug` module. For modules that only exist under a condition, such as `ots`, `clique` and `flashbots`, the tag's description says when their methods are registered. Every method sets `paramStructure` to `by-position`, so send parameters as a JSON array. A parameter with a default value in the source is marked `"required": false`, and its schema carries the default.

The document lists every declared method, not what your node serves. A method is served only when its plugin is loaded and its module is on for the URL you call. To see the modules your node serves, call `rpc_modules`.

## Nethermind extensions

The document adds fields that start with `x-nethermind-`:

| Field                                  | Where                                                                                | Meaning                                                                                                                                                      |
| -------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `x-nethermind-chain`                   | 49 methods: 5 `OP Stack`, 17 `Taiko`, 27 `XDC`                                       | The method exists only on that chain. See [Chain-specific RPC extensions](./rpc-chain-extensions.md).                                                        |
| `x-nethermind-variants`                | 13 methods, 19 variants                                                              | A chain declares its own version of this method. Each entry has `x-nethermind-chain` and that version's `params` and `result`.                               |
| `x-nethermind-transports`              | `eth_subscribe`, `eth_unsubscribe`, `admin_subscribe`, `admin_unsubscribe`           | The method is served only on the listed transports: `["ws","ipc"]`.                                                                                          |
| `x-nethermind-requires-authentication` | `parity_setEngineSigner`, `parity_setEngineSignerSecret`, `parity_clearEngineSigner` | The method must be called on an authenticated URL.                                                                                                           |
| `x-nethermind-implemented`             | 12 methods, always `false`                                                           | The method's declaration carries `IsImplemented = false`. See [Methods flagged as not implemented](./json-rpc-server.md#methods-flagged-as-not-implemented). |

OpenRPC needs unique method names, so a chain-specific version of a standard method cannot be a method of its own. The document keeps the standard signature and lists the OP Stack and Taiko `engine_*` versions and the XDC `eth_getAccountInfo` under `x-nethermind-variants`.

List the methods of one module, or all methods of one chain, with `jq`:

```bash
jq -r '.methods[] | select(.tags[0].name == "debug") | .name' nethermind-2.3.0.json
jq -r '.methods[] | select(."x-nethermind-chain" == "Taiko") | .name' nethermind-2.3.0.json
```

## Use the document

### Browse it in the OpenRPC playground

Open the [OpenRPC playground](https://playground.open-rpc.org/?schemaUrl=https://docs.nethermind.io/openrpc/nethermind-2.3.0.json) with the document loaded to browse the methods, their parameters and their result schemas.

### Generate a client

The [OpenRPC generator](https://github.com/open-rpc/generator) can build client code from the document after one preparation step. The document has recursive schemas: `ParityTraceAction` refers to itself, and `ParityVmTrace` and `ParityVmOperationTrace` refer to each other. `@open-rpc/generator` 2.1.1 cannot process them. It stops with `Invalid OpenRPC document` and `RangeError: Maximum call stack size exceeded`.

Replace the two recursive references with a plain object schema first:

```bash
jq '.components.schemas.ParityTraceAction |= walk(if type == "object" and ."$ref" == "#/components/schemas/ParityTraceAction" then {type: "object"} else . end)
  | .components.schemas.ParityVmOperationTrace |= walk(if type == "object" and ."$ref" == "#/components/schemas/ParityVmTrace" then {type: "object"} else . end)' \
  nethermind-2.3.0.json > nethermind-2.3.0-acyclic.json
```

Then generate the client, for example in TypeScript:

```bash
npx @open-rpc/generator@2.1.1 generate \
  -t client \
  -l typescript \
  -n nethermindClient \
  -d ./nethermind-2.3.0-acyclic.json \
  -o ./generated
```

Each shared schema has a `title`, so the generator names its types after them, for example `ParityVmTrace` and `LegacyTransactionForRpc`. `TransactionForRpc` becomes a union of the per-type transaction types. Inline schemas have no title and get generated names, for example `StringPyUYpUFP`. Nested trace actions and VM sub-traces come out as plain objects.

The document's only server is `http://localhost:8545`. If your node listens elsewhere, point the client at your node's URL. The variants under `x-nethermind-variants` are extensions, so do not expect a generator to produce them.

### Check requests

The `params` and `result` schemas are JSON Schema. You can validate the requests your application sends, or the responses it gets, against them in tests. Hex strings in schemas carry patterns, for example `^0x[0-9a-fA-F]{40}$` for addresses. Transactions are described per type: `TransactionForRpc` is an `anyOf` of seven schemas, from `LegacyTransactionForRpc` to `DepositTransactionForRpc`. When Nethermind reads a type differently from how it writes it, parameters use a separate schema whose name ends in `Input`, for example `TransactionForRpcInput` for `debug_traceCall` and `ExecutionPayloadV3Input` for `engine_newPayloadV3`.

## How the document is generated

The Nethermind docs generator (DocGen) builds the document from the `[JsonRpcMethod]` declarations in the Nethermind assemblies. Each method's description, parameters and flags come from the source, so the document matches the code of the release.

```mermaid
flowchart LR
  A["Nethermind 2.3.0 assemblies<br/>[JsonRpcMethod] declarations"] --> B["DocGen --openrpc"]
  B --> C["static/openrpc/nethermind-2.3.0.json"]
  B --> D["JSON-RPC namespace pages"]
```

The `--openrpc` option is not part of the DocGen at the `2.3.0` tag, whose options are `--config`, `--dbsize`, `--dbsize-src`, `--jsonrpc` and `--metrics`. This document was generated with a DocGen branch cut from `2.3.0` that adds the option. It writes `static/openrpc/nethermind-<version>.json` in the docs directory. Methods that share a name are grouped: the declaration outside the chain-specific assemblies becomes the method, and the OP Stack, Taiko and XDC declarations of the same name become its `x-nethermind-variants`.

_Last verified: Nethermind 2.3.0_

<!-- facts: RPC-0001, RPC-0021, RPC-0457, RPC-0608, TOOL-0028, TOOL-0030, TOOL-0031, TOOL-0032, TOOL-0033, TOOL-0034, NEW-W3Interacting-0049, NEW-W3Interacting-0051, NEW-W3Interacting-0075, NEW-W3Interacting-0077 -->
