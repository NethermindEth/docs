---
title: Logs
description: Read block-processing logs and configure log levels, quoted namespace rules, structured console formats, and slow-block diagnostics.
sidebar_position: 4
---

## Processing logs

Current per-chunk processing logs separate block contents from throughput. A chunk containing multiple blocks uses `Blocks xN` rather than `Block`:

| Field                      | Meaning                                                                                                                                                                                                                                                                             |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Block`, `MGas`, `txs`     | For a single block: reward, gas consumed in millions, and transaction count; `mb` appears only when the last transaction has a recipient and its sender is the header's gas beneficiary (zero address if unset) or a hard-coded builder payee: beaverbuild, Titan, or BTCS Builder+ |
| `calls`, `sload`, `sstore` | Calls, storage reads, and storage writes; the parenthesized call count tracks empty calls                                                                                                                                                                                           |
| `create`                   | Contract creations, with self-destructs in parentheses                                                                                                                                                                                                                              |
| `MGas/s`, `tps`            | Gas and transaction throughput for the reported processing interval                                                                                                                                                                                                                 |
| `blobs` or `Blk/s`         | Blob count once blobs have been seen; otherwise block throughput                                                                                                                                                                                                                    |
| `recover`, `process`       | Recovery and processing queue sizes when work is queued                                                                                                                                                                                                                             |
| `exec code cache`, `new`   | Main-thread code-DB cache-read counter delta and the delta for contracts analyzed for jump destinations, summed since the last report; shown only when both recovery and processing queues are empty                                                                                |
| `ops`                      | Executed opcode count                                                                                                                                                                                                                                                               |

The execution-mode marker distinguishes parallel BAL execution (chains) from sequential execution (link). A configured parallel node still reports sequential execution for a block without a BAL.

For the processing pipeline and its timing boundaries, see [Block processing](./block-processing.md).

## Configuring logs

`Init.LogDirectory` selects the log directory and defaults to `logs`. `Init.LogFileName` defaults to `log.txt`; network presets can override it, for example to `mainnet.log`.

### Log levels

`--log` (alias `-l`) accepts `off`, `trace`, `debug`, `info`, `warn`, and `error`. For example:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind --log debug
```

Use verbose logging for a bounded investigation rather than leaving it enabled without reviewing its output.

For logger-specific rules, set `Init.LogRules` to semicolon-separated `pattern:level` pairs. Quote the value so your shell does not interpret the semicolon:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind \
  --Init.LogRules 'Blockchain.BlockTree:debug;Synchronization.*:trace'
```

Each rule includes its selected level through `Fatal` for configured non-Seq targets, replacing matching non-Seq rules from `NLog.config`. A malformed rule fails at startup. These rules never reach or lower Seq routing; configure that target in NLog.

## Structured logs

`--logging-format` changes the console output format:

| Value      | Format                        |
| ---------- | ----------------------------- |
| `plain`    | Plain console output; default |
| `ecs`      | ECS                           |
| `gcp`      | Google Cloud                  |
| `logstash` | Logstash                      |
| `gelf`     | GELF                          |

For example:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind \
  --logging-format ecs
```

This option selects the console format, not a replacement for every file or remote target's configuration.

### Advanced logging

Nethermind loads `NLog.config` from the directory containing its executable by default. Use `--logger-config` to select another NLog configuration:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind \
  --logger-config /etc/nethermind/NLog.config
```

See [NLog configuration](https://nlog-project.org/config/) for target and layout configuration. For collection with Alloy and Loki, follow [Grafana and Prometheus](../monitoring/metrics/grafana-and-prometheus.md).

## Slow-block diagnostics

`Blocks.SlowBlockThresholdMs` controls detailed JSON diagnostics for slow blocks: `-1` disables them, `0` logs all blocks, and a positive value selects blocks slower than that many milliseconds. Within a logged slow block, `Blocks.SlowBlockPerTxThresholdMs` selects individual transaction entries: `-1` disables them, `0` lists all transactions, and a positive value lists transactions slower than that many milliseconds. Both settings default to `-1`.

For example, collect blocks slower than `500` ms and transactions slower than `100` ms within them:

```bash
nethermind --config mainnet --data-dir /var/lib/nethermind \
  --Blocks.SlowBlockThresholdMs 500 \
  --Blocks.SlowBlockPerTxThresholdMs 100
```

_Last verified: Nethermind 2.3.0_
<!-- facts: CLI-0001, CLI-0003, CLI-0006, CLI-0007, CLI-0008, CLI-0074, CLI-0075, CLI-0375, CLI-0376, CLI-0377, CFG-0186, CFG-0187, CFG-0188, OPS-0139, OPS-0140, OPS-0141, NEW-W1Fundamentals-0002, NEW-W1Fundamentals-0003, NEW-W1Fundamentals-0004, NEW-W1Fundamentals-0005, NEW-W1Fundamentals-0023, NEW-W1Fundamentals-0028, NEW-W1Fundamentals-0034, NEW-W1Fundamentals-0035, exec:s1-help.txt -->
