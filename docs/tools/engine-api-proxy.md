---
title: Engine API proxy
description: Inspect Engine API traffic and configure payload validation with the source EngineApiProxy tool.
sidebar_position: 4
---

EngineApiProxy sits between a consensus client and an execution client. It intercepts `engine_forkchoiceUpdated`, `engine_newPayload`, and `engine_getPayload` calls and can validate blocks.

## Build and inspect the command

Run from the root of the `2.3.0` source checkout, using the repository SDK. See [building from source](../developers/building-from-source.md).

```bash
dotnet build tools/EngineApiProxy/EngineApiProxy.csproj -c Release
dotnet run --project tools/EngineApiProxy/EngineApiProxy.csproj -c Release -- --help
```

## Options

| Option                  | Purpose                                                      |
| ----------------------- | ------------------------------------------------------------ |
| `--ec-endpoint`, `-e`   | Execution-client API endpoint                                |
| `--cl-endpoint`, `-c`   | Optional consensus-client API endpoint                       |
| `--port`, `-p`          | Listen port for consensus-client requests; default `8551`    |
| `--log-level`, `-l`     | Logging level                                                |
| `--log-file`            | Optional log destination                                     |
| `--mask-sensitive-data` | Hide endpoint addresses and local paths in logs              |
| `--validate-all-blocks` | Validate even when the consensus client does not request it  |
| `--fee-recipient`       | Fee recipient for generated payload attributes               |
| `--validation-mode`     | `ForkChoiceUpdated`, `NewPayload`, `Merged`, or `Lighthouse` |
| `--request-timeout`     | HTTP request timeout in seconds                              |
| `--get-payload-method`  | Engine API method for fetching validation payloads           |
| `--new-payload-method`  | Engine API method for submitting validation payloads         |

The listening option is `--port`, not `--listen-port`. When running a proxy beside an execution client's Engine listener, choose a separate proxy port.

See [Engine API](../interacting/engine-api.md) for the node-facing API reference.

See the [developer tools index](index.md) for related tools.

_Last verified: Nethermind 2.3.0_

<!-- facts: TOOL-0035, TOOL-0036, TOOL-0037, TOOL-0038, TOOL-0039, TOOL-0040, TOOL-0041, TOOL-0042, TOOL-0043, TOOL-0044, TOOL-0045, TOOL-0046, TOOL-0047, TOOL-0048, TOOL-0197, TOOL-0191 -->
