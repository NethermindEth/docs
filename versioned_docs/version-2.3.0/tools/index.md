---
title: Developer tools
description: Source tools for RPC replay, blob transactions, discovery, stateless inputs, documentation, and diagnostics.
sidebar_position: 1
---

The `tools/` source tree contains developer executables and a diagnostic plugin. Use the `2.3.0` checkout and the repository SDK; these projects inherit target framework `net11.0`. See [building from source](../developers/building-from-source.md) for setup.

| Tool                                        | Use                                                                   |
| ------------------------------------------- | --------------------------------------------------------------------- |
| [Kute](kute.md)                             | Send recorded JSON-RPC traffic and replay state-reading traces        |
| [SendBlobs](send-blobs.md)                  | Generate blob transactions, send files, and manage test-account funds |
| [Engine API proxy](engine-api-proxy.md)     | Intercept Engine API calls and configure block validation             |
| [EVM t8n](evm-t8n.md)                       | Run an EVM state transition                                           |
| [StatelessInputGen](stateless-input-gen.md) | Prepare SSZ or trusted zkVM guest inputs                              |
| [Bootnode](bootnode.md)                     | Run standalone discv4/discv5 discovery                                |

The sections below cover the remaining source tools. Build or run each project separately rather than passing its options to the node binary.

## EraManifest

EraManifest generates or verifies `accumulators.txt` and `checksums.txt` for era1 files.

```bash
dotnet build tools/EraManifest/EraManifest.csproj -c Release
dotnet run --project tools/EraManifest/EraManifest.csproj -c Release -- --help
```

| Command or option    | Meaning                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `generate <path>`    | Read an era1 file or directory of files                                                          |
| `verify <directory>` | Check era1 files against `checksums.txt` and optional `accumulators.txt`                         |
| `--network`, `-n`    | Required network name used in era1 filenames                                                     |
| `--output`, `-o`     | Generation output directory; defaults to the current directory and overwrites existing manifests |

## HiveCompare

HiveCompare compares two Hive result JSON files. It prints changed pass/fail results and cases present in only one file.

```bash
dotnet build tools/HiveCompare/HiveCompare.csproj -c Release
dotnet run --project tools/HiveCompare/HiveCompare.csproj -c Release -- --help
```

| Option                | Meaning                     |
| --------------------- | --------------------------- |
| `--first-file`, `-f`  | Required first result file  |
| `--second-file`, `-s` | Required second result file |

## RpcTests

`RpcTests.Generator` creates test files from JSONL request recordings. `RpcTests.Monitor` replays parameterized tests against a target node, compares responses with a reference node, and reports mismatches.

```bash
dotnet build tools/RpcTests/RpcTests.Generator/RpcTests.Generator.csproj -c Release
dotnet run --project tools/RpcTests/RpcTests.Generator/RpcTests.Generator.csproj -c Release -- --help
dotnet build tools/RpcTests/RpcTests.Monitor/RpcTests.Monitor.csproj -c Release
dotnet run --project tools/RpcTests/RpcTests.Monitor/RpcTests.Monitor.csproj -c Release -- --help
```

| Generator option               | Meaning                                                                      |
| ------------------------------ | ---------------------------------------------------------------------------- |
| `--requests`, `-r`             | Required request files; a path suffix such as `:123` selects a starting line |
| `--client`, `-c`               | Node URL to fetch responses from                                             |
| `--parallelism`, `-p`          | Request concurrency                                                          |
| `--methods`, `--method`, `-m`  | Method-name filter                                                           |
| `--min-blocks`, `--max-blocks` | Block-range bounds for `eth_getLogs`                                         |
| `--min-result-len`             | Minimum response-array entry count                                           |
| `--out`, `-o`                  | Formattable output path                                                      |

| Monitor option        | Meaning                                |
| --------------------- | -------------------------------------- |
| `--target`, `-t`      | Target node HTTP URL                   |
| `--reference`, `-r`   | Reference node HTTP URL                |
| `--tests`, `-g`       | Test-file glob patterns                |
| `--name`, `-n`        | Monitor instance name                  |
| `--parallelism`, `-p` | Test execution concurrency             |
| `--dev`               | Disable remote notifications           |
| `--report-at`         | UTC time of day for statistics reports |

## DocGen

DocGen writes configuration, JSON-RPC, metrics, and database-size documentation into an existing docs directory. Its positional argument is `docs-dir`.

```bash
dotnet build tools/DocGen/DocGen/DocGen.csproj -c Release
dotnet run --project tools/DocGen/DocGen/DocGen.csproj -c Release -- --help
```

| Option         | Output                                               |
| -------------- | ---------------------------------------------------- |
| `--config`     | Configuration reference                              |
| `--jsonrpc`    | JSON-RPC reference                                   |
| `--metrics`    | Metrics reference                                    |
| `--dbsize`     | Database-size documentation; requires `--dbsize-src` |
| `--dbsize-src` | Directory containing database-size source files      |

Read the generated [configuration](../fundamentals/configuration.md) and [metrics](../monitoring/metrics/metrics.md) references instead of maintaining separate option lists for the node.

## SchemaGenerator and TxParser

| Project                                        | Interface                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------------ |
| `tools/SchemaGenerator/SchemaGenerator.csproj` | No CLI options; writes a configuration JSON schema to stdout                   |
| `tools/TxParser/TxParser.csproj`               | No CLI options; reads one hex-encoded RLP transaction per stdin line until EOF |

```bash
dotnet build tools/SchemaGenerator/SchemaGenerator.csproj -c Release
dotnet run --project tools/SchemaGenerator/SchemaGenerator.csproj -c Release
dotnet build tools/TxParser/TxParser.csproj -c Release
dotnet run --project tools/TxParser/TxParser.csproj -c Release
```

TxParser validates signatures and chain ID for mainnet under the latest fork selected by the tool. Each output line contains the recovered sender and transaction type, or `err: <reason>`.

SchemaGenerator discovers configurations through its referenced assemblies. To add a configuration project, add it to the SchemaGenerator solution and add a `ProjectReference` in `tools/SchemaGenerator/SchemaGenerator.csproj`.

## Diagnostic tools

StatsAnalyzer is an opt-in diagnostic plugin, not part of shipped Runner builds or the Docker image. `PatternAnalyzer` writes JSON statistics for the top opcode patterns of lengths `2–7`; `CallAnalyzer` reports the most-called addresses.

```bash
dotnet build tools/StatsAnalyzer/StatsAnalyzer.slnx -c Release
```

Copy `Nethermind.StatsAnalyzer.Plugin.dll` into your Runner's `plugins/` directory, then enable `PatternAnalyzer.Enabled`, `CallAnalyzer.Enabled`, or both. See the [plugin guide](../developers/plugins/plugins.md) for plugin loading.

PgoTrim removes cold methods from runtime profile data using block-count or total-edge thresholds.

JitAsm is a .NET disassembly helper for managed methods.

_Last verified: Nethermind 2.3.0_

<!-- facts: TOOL-0001, TOOL-0028, TOOL-0029, TOOL-0030, TOOL-0031, TOOL-0032, TOOL-0033, TOOL-0034, TOOL-0035, TOOL-0049, TOOL-0050, TOOL-0051, TOOL-0052, TOOL-0053, TOOL-0069, TOOL-0070, TOOL-0071, TOOL-0072, TOOL-0073, TOOL-0085, TOOL-0117, TOOL-0119, TOOL-0120, TOOL-0121, TOOL-0122, TOOL-0123, TOOL-0124, TOOL-0125, TOOL-0126, TOOL-0127, TOOL-0128, TOOL-0129, TOOL-0130, TOOL-0131, TOOL-0132, TOOL-0133, TOOL-0134, TOOL-0135, TOOL-0136, TOOL-0137, TOOL-0138, TOOL-0139, TOOL-0173, TOOL-0183, TOOL-0184, TOOL-0185, TOOL-0186, TOOL-0187, TOOL-0189, TOOL-0190, TOOL-0191, TOOL-0192, TOOL-0193, TOOL-0195, TOOL-0196 -->
