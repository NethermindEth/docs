---
title: Kute
description: Send recorded JSON-RPC requests and replay state-reading traces with Kute.
sidebar_position: 2
---

Kute sends JSON-RPC messages to an Ethereum node and reports metrics. The root command drives authenticated Engine API traffic; the separate `replay` command replays captured state-reading requests.

## Build and inspect the command

Run from the root of the `2.3.0` source checkout, using the repository SDK. See [building from source](../developers/building-from-source.md).

```bash
dotnet build tools/Kute/Nethermind.Tools.Kute/Nethermind.Tools.Kute.csproj -c Release
dotnet run --project tools/Kute/Nethermind.Tools.Kute/Nethermind.Tools.Kute.csproj -c Release -- --help
```

## Root command options

| Option                | Purpose                                                   |
| --------------------- | --------------------------------------------------------- |
| `--input`, `-i`       | Required file or directory containing JSON-RPC messages   |
| `--secret`, `-s`      | Required file containing the hex-encoded JWT secret       |
| `--address`, `-a`     | Destination endpoint                                      |
| `--ttl`, `-t`         | Authentication lifetime in seconds                        |
| `--progress`, `-p`    | Show progress                                             |
| `--output`, `-o`      | Metrics report format                                     |
| `--filters`, `-f`     | Comma-separated method regex filters with optional limits |
| `--responses`, `-r`   | File for JSON-RPC responses                               |
| `--concurrency`, `-c` | Maximum concurrent requests                               |
| `--gateway`, `-g`     | Prometheus Pushgateway endpoint                           |
| `--gateway-user`      | Pushgateway username                                      |
| `--gateway-pass`      | Pushgateway password                                      |
| `--unwrapBatch`, `-u` | Split batches into individual requests                    |
| `--labels`, `-l`      | Comma-separated `key=value` metric labels                 |

## Replay options

```bash
dotnet run --project tools/Kute/Nethermind.Tools.Kute/Nethermind.Tools.Kute.csproj -c Release -- replay --help
```

| Option                | Purpose                                                                           |
| --------------------- | --------------------------------------------------------------------------------- |
| `--input`, `-i`       | Required newline-delimited request trace (`.jsonl`, `.jsonl.gz`, or `.jsonl.zst`) |
| `--address`, `-a`     | Destination endpoint                                                              |
| `--concurrency`, `-c` | One level, a doubling range, or an explicit list of levels                        |
| `--block`, `-b`       | Replace block parameters; `keep` preserves recorded values                        |
| `--requests`, `-n`    | Measured requests per level; default `2000`, or `0` for the whole trace           |
| `--warmup`, `-w`      | Requests discarded before each measured window; default `200`                     |
| `--skip`              | Records to skip at the beginning                                                  |
| `--duration`, `-d`    | Measured-window duration limit in seconds                                         |
| `--timeout`           | Per-request HTTP timeout in seconds                                               |
| `--secret`, `-s`      | JWT secret file when the endpoint requires authentication                         |
| `--output`, `-o`      | Report format                                                                     |
| `--output-file`       | Report destination instead of standard output                                     |
| `--max-failure-rate`  | Failed-request percentage above which a level fails                               |
| `--keep-fees`         | Keep recorded fee fields rather than stripping them                               |
| `--dry-run`           | Read and rewrite the trace without sending requests                               |
| `--progress`, `-p`    | Write progress to standard error                                                  |

See [Engine API](../interacting/engine-api.md) for the client API and its authentication boundary.

See the [developer tools index](index.md) for related tools.

_Last verified: Nethermind 2.3.0_

<!-- facts: TOOL-0085, TOOL-0086, TOOL-0087, TOOL-0088, TOOL-0089, TOOL-0090, TOOL-0091, TOOL-0092, TOOL-0093, TOOL-0094, TOOL-0095, TOOL-0096, TOOL-0097, TOOL-0098, TOOL-0099, TOOL-0100, TOOL-0101, TOOL-0102, TOOL-0103, TOOL-0104, TOOL-0105, TOOL-0106, TOOL-0107, TOOL-0108, TOOL-0109, TOOL-0110, TOOL-0111, TOOL-0112, TOOL-0113, TOOL-0114, TOOL-0115, TOOL-0116, TOOL-0201, TOOL-0191 -->
