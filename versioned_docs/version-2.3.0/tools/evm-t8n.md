---
title: EVM state transition (t8n)
description: Run the source EVM state-transition command and find its input, output, state, and trace options.
sidebar_position: 5
---

The Evm executable exposes the `t8n` state-transition command, with `transition` as an alias.

## Build and inspect the command

Run from the root of the `2.3.0` source checkout, using the repository SDK. See [building from source](../developers/building-from-source.md).

```bash
dotnet build tools/Evm/Evm/Evm.csproj -c Release
dotnet run --project tools/Evm/Evm/Evm.csproj -c Release -- t8n --help
```

## Options

The following options belong to `t8n`:

| Option               | Alias                | Purpose                       |
| -------------------- | -------------------- | ----------------------------- |
| `--input.alloc`      | `--input-alloc`      | Input allocations             |
| `--input.env`        | `--input-env`        | Input environment             |
| `--input.txs`        | `--input-txs`        | Input transactions            |
| `--output.alloc`     | `--output-alloc`     | Output allocations            |
| `--output.result`    | `--output-result`    | Transition result             |
| `--output.body`      | `--output-body`      | Output body                   |
| `--output.basedir`   | `--output-basedir`   | Output directory              |
| `--state.chainid`    | `--state-chainid`    | Chain ID                      |
| `--state.fork`       | `--state-fork`       | Fork                          |
| `--state.reward`     | `--state-reward`     | Block reward                  |
| `--trace`            | —                    | JSON opcode trace files       |
| `--trace.memory`     | `--trace-memory`     | Include memory in traces      |
| `--trace.nostack`    | `--trace-nostack`    | Omit stack from traces        |
| `--trace.returndata` | `--trace-returndata` | Include return data in traces |

`--trace` writes files named `trace-<txIndex>-<txHash>.json`.

See the [developer tools index](index.md) for related tools.

_Last verified: Nethermind 2.3.0_

<!-- facts: TOOL-0053, TOOL-0054, TOOL-0055, TOOL-0056, TOOL-0057, TOOL-0058, TOOL-0059, TOOL-0060, TOOL-0061, TOOL-0062, TOOL-0063, TOOL-0064, TOOL-0065, TOOL-0066, TOOL-0067, TOOL-0068, TOOL-0191 -->
