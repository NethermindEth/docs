---
title: Troubleshooting
description: Find Nethermind troubleshooting steps by symptom, including sync stalls, database errors, missing peers, RPC failures, and exit codes.
sidebar_position: 8
---

Start with the symptom, then save the relevant logs before changing configuration or deleting data.

| Symptom                                                             | Where to start                                                                |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Process exits or refuses to start                                   | [Exit-code reference](exit-codes.md)                                          |
| `Unrecognized option '…'` and exit code `106`                       | [Unknown or misspelled configuration key](exit-codes.md#configuration-errors) |
| Head stops advancing, `ClUnavailable`, or `SyncDegraded`            | [Synchronization and consensus](sync-issues.md)                               |
| `LOCK`, missing trie data, corruption, or checksum errors           | [Database problems](database.md)                                              |
| No peers, port conflicts, or `Too many open files`                  | [Networking and resource limits](networking.md)                               |
| RPC connection failure, authentication error, or unavailable method | [JSON-RPC problems](rpc.md)                                                   |
| `LowDiskSpace` or exit code `104`                                   | [Low disk space](database.md#low-disk-space)                                  |
| Validator API returns HTTP `501`                                    | [Validator stack requirements](../validators/validators.md)                   |

## Collect useful evidence

Record the Nethermind version, network preset, exit code, and the first error with its surrounding log lines.
Include recent configuration changes and say whether the head was advancing before the failure.
For a sync problem, include both execution and consensus logs; for an RPC problem, include the method, endpoint, and returned error without credentials.

See [logs](../fundamentals/logs.md), [node health](../monitoring/health-check.md), and the [metrics reference](../monitoring/metrics/metrics.md).
The console logging formats are `plain`, `ecs`, `gcp`, `logstash`, and `gelf`, selected with `--logging-format`.

Remove private keys, passwords, JWT secrets, and authenticated service URLs before sharing diagnostics.

## Plugin loading failure

For a plugin-loading error, record the plugin name and complete exception, then check that your plugin package matches the Nethermind release you installed.
Review the [plugin guide](../developers/plugins/plugins.md) before replacing plugin files.
Keep database and keystore directories separate from any installation cleanup.

## Unexpected memory termination

Check the operating system or container runtime's termination report before treating an abrupt stop as a database failure.
Check the memory limit imposed by the service manager or container runtime, then review [performance tuning](../fundamentals/performance-tuning.md).
Do not resync solely because the process stopped without a Nethermind error message.

## Moved sections

- <a id="file-descriptor-limits"></a>[File descriptor limits](networking.md#too-many-open-files)
- <a id="database-corruption-issues"></a>[Database corruption issues](database.md#corruption-or-block-checksum-mismatch)
- <a id="block-checksum-mismatch"></a>[Block checksum mismatch](database.md#corruption-or-block-checksum-mismatch)
- <a id="trienodeexception-errors"></a>[TrieNodeException errors](database.md#trienodeexception-or-missingtrienodeexception)
- <a id="issues-with-lock-files"></a>[Issues with lock files](database.md#issues-with-lock-files)

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0139, OPS-0163, BCN-0104, NEW-W1OpsValidators-0002, exec:SUMMARY.md -->
