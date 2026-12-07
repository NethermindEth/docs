---
title: Command-line options
description: Every Nethermind 2.3.0 command-line option, standalone command, environment variable form, configuration precedence rule and exit code.
sidebar_position: 1
---

This page lists how to start Nethermind from the command line: the runner options, the standalone commands, how configuration options are spelled, and the exit codes. For what each configuration option does, see the [configuration reference](./configuration.md).

```
nethermind [<command>] [options]
```

Nethermind 2.3.0 accepts 794 options: 10 runner options, 782 configuration options, the help option and `--version`.

## Runner options

Runner options control the process itself: which configuration to load, where data lives, and how to log.

| Option             | Aliases                                     | Value                                                      | Effect                                                                                                                                                                                                          |
| ------------------ | ------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--config`         | `-c`                                        | Name of a built-in configuration, or a path                | The configuration to load, for example `mainnet` or `sepolia`. See [Choose a configuration](#choose-a-configuration).                                                                                           |
| `--configs-dir`    | `--configsDirectory`, `-cd` (deprecated)    | Path                                                       | A directory with your own configuration files. A name given with `--config` is looked up here first.                                                                                                            |
| `--data-dir`       | `--datadir`, `-dd`                          | Path                                                       | The Nethermind data directory.                                                                                                                                                                                  |
| `--db-dir`         | `--baseDbPath`, `-d` (deprecated)           | Path                                                       | The parent directory of the database. The configured database path, for example `nethermind_db/mainnet`, is created under it unless that path is absolute. Takes precedence over `--data-dir` for the database. |
| `--force-resync`   | None                                        | Flag, default `false`                                      | Deletes everything in the database directory except the `peers`, `discoveryNodes` and `discoveryV5Nodes` directories, forcing a full resync.                                                                    |
| `--purge-db`       | None                                        | Flag, default `false`                                      | Deletes the entire database directory, including peer and discovery data.                                                                                                                                       |
| `--log`            | `-l`                                        | `off`, `trace`, `debug`, `info`, `warn`, `error`           | The log level.                                                                                                                                                                                                  |
| `--logging-format` | None                                        | `plain`, `ecs`, `gcp`, `logstash`, `gelf`; default `plain` | The console log format. Case-insensitive.                                                                                                                                                                       |
| `--logger-config`  | `--loggerConfigSource`, `-lcs` (deprecated) | Path                                                       | The NLog configuration file. Without it, Nethermind uses `NLog.config` in its executable's directory.                                                                                                           |
| `--plugins-dir`    | `--pluginsDirectory`, `-pd` (deprecated)    | Path                                                       | The plugins directory. Without it, Nethermind uses `plugins` in its executable's directory.                                                                                                                     |

`--force-resync` and `--purge-db` cannot be combined. Nethermind fails with `Cannot use --force-resync and --purge-db together. Choose one.`

Deprecated aliases still work. Each use logs a warning:

```text
--baseDbPath option is deprecated. Use --db-dir instead.
```

`--datadir` and `-dd` are not deprecated.

### Help and version

| Option                           | Output                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------- |
| `-?`, `-h`, `/h`, `/?`, `--help` | Usage, the runner options and every configuration option that is not hidden. |
| `--version`                      | `Version`, `Commit`, `Source date`, `Runtime` and `Platform`.                |

```text
$ nethermind --version
Version:     2.3.0+8b187c8c
Commit:      8b187c8ce01590ea60cfae0aa6cc0665bb70c74e
Source date: 2026-12-01 01:49:21Z
Runtime:     .NET 11.0.0
Platform:    Linux x64
```

## Commands

A command runs one task instead of the node, then exits. You can give at most one:

```bash
nethermind verify-trie --config mainnet --data-dir /data/nethermind
```

| Command          | Does                                                                          | Fails when                                                                                                                                                                           |
| ---------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `import-flat-db` | Copies the state from the pruning trie database into the flat state database. | There is no head block, the flat database already holds state, the pruning trie lacks the head state root, or the state layout is `PreimageFlat` or `PreimageFlatV1`. Exit code 107. |
| `verify-trie`    | Checks that the full state trie is stored for the current head.               | There is no head block, or the state trie at the head is incomplete.                                                                                                                 |

- Command names are case-insensitive.
- Nethermind runs only the command and the startup steps it depends on. On success, it exits with code 0 and skips the node info screen.
- An unknown name fails with `Unknown command '<name>'`, lists the available commands, and exits with code 106.
- A value that starts with `-` is read as an option, not a command.

## Configuration options

Every configuration option has two spellings:

```bash
--JsonRpc.EnabledModules "[Eth,Net,Web3]"
--jsonrpc-enabledmodules "[Eth,Net,Web3]"
```

The first form is `--<Category>.<Key>`. The second is the lower-case `--<category>-<alias>`, where the alias is the key name unless the option defines its own.

- Boolean options take `true` or `false`: `--JsonRpc.Enabled true`.
- Array options take comma-separated items, with or without `[ ]`, or a JSON array. Items are trimmed and surrounding double quotes are removed; the string `null` gives a null array. A byte array that does not start with `[` is read as hex. Arrays of objects must be JSON.
- Only options you pass override the configuration. Nethermind does not apply command-line defaults on top of the configuration file.
- An unknown option stops Nethermind with exit code 106:

```text
Unrecognized option '--Foo.Bar'.
Run with --help to list the available options. An option that worked in an earlier version may have been removed; check the release notes.
```

Of the 782 configuration options, `--help` shows 525. The other 257 are hidden because the item, or its category (`Db`, `Discovery`, `Plugin`), is marked hidden. Nethermind still accepts them, but they are internal and not documented. The 17 items marked as disabled for the command line get no option at all.

| Category           | Options in `--help` | Reference                                                                                                           |
| ------------------ | ------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Aura               | 5                   | [Aura options](./configuration.md#aura)                                                                             |
| BalRecorder        | 3                   | [BalRecorder options](./configuration.md#balrecorder)                                                               |
| BeaconApi          | 9                   | [BeaconApi options](./configuration.md#beaconapi)                                                                   |
| BeaconChain        | 20                  | [BeaconChain options](./configuration.md#beaconchain)                                                               |
| Blocks             | 15                  | [Blocks options](./configuration.md#blocks)                                                                         |
| CensorshipDetector | 3                   | [CensorshipDetector options](./configuration.md#censorshipdetector)                                                 |
| Clique             | 3                   | `--Clique.BlockPeriod`, `--Clique.Epoch`, `--Clique.MinimumOutOfTurnDelay` (not yet in the configuration reference) |
| Era                | 5                   | [Era options](./configuration.md#era)                                                                               |
| EraE               | 8                   | [EraE options](./configuration.md#erae)                                                                             |
| EthStats           | 6                   | [EthStats options](./configuration.md#ethstats)                                                                     |
| Flashbots          | 6                   | [Flashbots options](./configuration.md#flashbots)                                                                   |
| FlatDb             | 70                  | [FlatDb options](./configuration.md#flatdb)                                                                         |
| HealthChecks       | 14                  | [HealthChecks options](./configuration.md#healthchecks)                                                             |
| History            | 6                   | [History options](./configuration.md#history)                                                                       |
| Hive               | 5                   | [Hive options](./configuration.md#hive)                                                                             |
| Init               | 22                  | [Init options](./configuration.md#init)                                                                             |
| JsonRpc            | 69                  | [JsonRpc options](./configuration.md#jsonrpc)                                                                       |
| KeyStore           | 19                  | [KeyStore options](./configuration.md#keystore)                                                                     |
| LogIndex           | 5                   | [LogIndex options](./configuration.md#logindex)                                                                     |
| Mcp                | 19                  | [Mcp options](./configuration.md#mcp)                                                                               |
| Merge              | 12                  | [Merge options](./configuration.md#merge)                                                                           |
| Metrics            | 15                  | [Metrics options](./configuration.md#metrics)                                                                       |
| Mining             | 2                   | [Mining options](./configuration.md#mining)                                                                         |
| Network            | 24                  | [Network options](./configuration.md#network)                                                                       |
| OpcodeTracing      | 7                   | [OpcodeTracing options](./configuration.md#opcodetracing)                                                           |
| Optimism           | 1                   | [Optimism options](./configuration.md#optimism)                                                                     |
| PortfolioViewer    | 2                   | [PortfolioViewer options](./configuration.md#portfolioviewer)                                                       |
| Pruning            | 19                  | [Pruning options](./configuration.md#pruning)                                                                       |
| Receipt            | 9                   | [Receipt options](./configuration.md#receipt)                                                                       |
| SendPolicy         | 4                   | [SendPolicy options](./configuration.md#sendpolicy)                                                                 |
| Seq                | 3                   | [Seq options](./configuration.md#seq)                                                                               |
| Shutter            | 10                  | [Shutter options](./configuration.md#shutter)                                                                       |
| Snapshot           | 8                   | [Snapshot options](./configuration.md#snapshot)                                                                     |
| StateDiffsWriter   | 3                   | [StateDiffsWriter options](./configuration.md#statediffswriter)                                                     |
| Surge              | 17                  | [Surge options](./configuration.md#surge)                                                                           |
| SurgeTdx           | 2                   | [SurgeTdx options](./configuration.md#surgetdx)                                                                     |
| Sync               | 29                  | [Sync options](./configuration.md#sync)                                                                             |
| TraceStore         | 11                  | [TraceStore options](./configuration.md#tracestore)                                                                 |
| TrustedInput       | 3                   | [TrustedInput options](./configuration.md#trustedinput)                                                             |
| TxPool             | 31                  | [TxPool options](./configuration.md#txpool)                                                                         |
| Wallet             | 1                   | [Wallet options](./configuration.md#wallet)                                                                         |

### Environment variables

Every configuration option can also be set as `NETHERMIND_<CATEGORY>CONFIG_<KEY>`, in upper case:

```bash
NETHERMIND_JSONRPCCONFIG_ENABLED=true
NETHERMIND_JSONRPCCONFIG_ENABLEDMODULES="[Eth,Net,Web3]"
```

`NETHERMIND_CONFIG` selects the configuration, like `--config`.

### Configuration files

A configuration file is JSON, with one object per category:

```json
{
  "$schema": "https://raw.githubusercontent.com/NethermindEth/core-scripts/refs/heads/main/schemas/config.json",
  "JsonRpc": {
    "Enabled": true,
    "EnabledModules": ["Eth", "Net", "Web3"]
  }
}
```

- Category names are case-insensitive, and the `Config` suffix is optional: `JsonRpc` and `JsonRpcConfig` are the same category. Two names for one category are rejected.
- Nethermind ignores `$schema` and does not validate the file against it.

### Precedence

When an option is set in more than one place, the highest source wins:

```mermaid
flowchart LR
  A["Command-line option"] --> B["Environment variable"] --> C["Configuration file"] --> D["Built-in default"]
```

### Choose a configuration

Nethermind picks the configuration from `--config`, then `NETHERMIND_CONFIG`, then falls back to `mainnet`. It ships 92 built-in configurations.

- A built-in name is matched case-insensitively, with or without `.json`.
- With `--configs-dir`, a bare name is looked up as `<configs-dir>/<name>`, then `<configs-dir>/<name>.json`, then as a path relative to the current directory, then as a built-in configuration.
- When you select a built-in name, Nethermind loads the copy embedded in the executable. A `configs/<name>.json` file next to the executable is ignored, with a warning to pass its path to `--config` instead.

## Exit codes

| Code | Name                                   | Meaning                                                                                                                              |
| ---- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 0    | `Ok`                                   | Normal exit, including a successful command.                                                                                         |
| 1    | `GeneralError`                         | General failure, or a command-line parse error other than an unknown option.                                                         |
| 100  | `NoEngineModule`                       | No URL or IPC socket serves the Engine API. See [Engine API](../interacting/engine-api.md#endpoint).                                 |
| 101  | `NoDownloadOldReceiptsOrBlocks`        | Declared but never raised in 2.3.0.                                                                                                  |
| 102  | `TooLongExtraData`                     | `Blocks.ExtraData` is longer than 32 UTF-8 bytes.                                                                                    |
| 103  | `ConflictingConfigurations`            | Conflicting settings, for example more than one command.                                                                             |
| 104  | `LowDiskSpace`                         | Free disk space fell below `HealthChecks.LowStorageSpaceShutdownThreshold`.                                                          |
| 105  | `DuplicatedOption`                     | Declared but never raised in 2.3.0.                                                                                                  |
| 106  | `UnrecognizedOption`                   | Unknown option, argument or command.                                                                                                 |
| 107  | `ForbiddenOptionValue`                 | An option value is not allowed, for example a failed `import-flat-db` precondition.                                                  |
| 108  | `MissingChainspecEipConfiguration`     | The chain specification sets a transition but not its connected parameter, with no fallback.                                         |
| 109  | `DbCorruption`                         | RocksDB hit a fatal error.                                                                                                           |
| 110  | `MissingPrecompile`                    | A native precompile dependency is missing at execution, or the KZG trusted setup is unavailable at startup when EIP-4844 is enabled. |
| 111  | `InvalidBlock`                         | An invalid block arrived and `Init.ExitOnInvalidBlock` is `true`.                                                                    |
| 112  | `ConflictingChainspecEipConfiguration` | A hardfork label in the chain specification conflicts with an explicit EIP transition.                                               |
| 130  | `SigInt`                               | Stopped by `SIGINT`, for example Ctrl+C.                                                                                             |
| 143  | `SigTerm`                              | Stopped by `SIGTERM`.                                                                                                                |

To diagnose a non-zero exit, see [Exit codes](../troubleshooting/exit-codes.md).

## Related

- [Configuration reference](./configuration.md)
- [Running a node](../get-started/running-node/running-node.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: CLI-0001, CLI-0002, CLI-0003, CLI-0004, CLI-0005, CLI-0006, CLI-0007, CLI-0008, CLI-0009, CLI-0010, CLI-0793, CLI-0794, CLI-0795, CLI-0796, CLI-0797, CLI-0798, CLI-0799, CLI-0800, CLI-0801, CLI-0802, CLI-0803, CLI-0804, CLI-0805, CLI-0806, CLI-0807, CLI-0808, CLI-0809, CLI-0810, CLI-0811, CLI-0812, CLI-0813, CLI-0814, CLI-0815, CLI-0816, CLI-0817, CLI-0818, CLI-0819, CLI-0820, CLI-0821, CLI-0822, CLI-0823, CLI-0824, CLI-0825, CLI-0826, CLI-0827, CLI-0828, CLI-0829, CLI-0830, CLI-0080, CLI-0081, CLI-0082, CFG-0523, CFG-0524, CFG-0525, CFG-0526, CFG-0527, CFG-0528, CFG-0529, CFG-0530, CFG-0531, CFG-0532, CFG-0533, GLANCE-0012, OPS-0055, OPS-0138, OPS-0139, OPS-0140, OPS-0141, OPS-0142, OPS-0143, OPS-0144, OPS-0162, OPS-0163, OPS-0164, OPS-0165, NEW-W1DevMonitoring-0038, NEW-W3Interacting-0047, NEW-W3Interacting-0048, exec:s1-help.txt, exec:s1-version.txt, exec:s1-failfast-unknown-key.txt, exec:s1-deprecated-baseDbPath.txt -->
