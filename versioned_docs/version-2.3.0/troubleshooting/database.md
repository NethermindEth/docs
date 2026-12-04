---
title: Database problems
description: Handle Nethermind database locks, missing trie data, fatal RocksDB errors, checksum mismatches, and low-disk shutdowns without premature deletion.
sidebar_position: 3
---

Stop the node before any manual database maintenance, and preserve the first error and affected database path.
Use the [database guide](../fundamentals/database.md) to identify the intended data directory before moving or removing anything.

| Symptom                                           | Start with                                                        |
| ------------------------------------------------- | ----------------------------------------------------------------- |
| Error mentions `LOCK`                             | Check for another process using the same database                 |
| `TrieNodeException` or `MissingTrieNodeException` | Preserve the missing-node error and assess the current-head state |
| `Corruption:` or block checksum mismatch          | Preserve the RocksDB message and check storage health             |
| Fatal database exit `109`                         | Read the underlying error; I/O failures can use this status too   |
| Exit `104` or `LowDiskSpace`                      | Free or expand storage                                            |

## Issues with lock files

Make sure no Nethermind instance, container, or maintenance command is using the same database directory.
Do not remove a lock while another process owns that database.

When a RocksDB open exception contains `LOCK`, Nethermind prints a cleanup hint for lock files after an improper close.
Treat that hint as a maintenance step only after stopping every database user and checking the directory; do not automate lock deletion on startup.
If the error persists, retain its full message and check directory ownership and access permissions.

## TrieNodeException or MissingTrieNodeException

Record the head block, missing node identifier, and whether the node was syncing when the error appeared.
Avoid diagnosing the cause from the exception name alone.

For a current-head completeness check, use the `verify-trie` standalone command described in the [command-line reference](../fundamentals/command-line.md).
It reads and reports on the full state trie at the current head only, then exits. It fails if no head exists or trie nodes are missing; on the flat database, an incomplete trie-to-flat migration also causes failure. It does not repair missing data or validate every historical state.
Stop the regular node before opening its database with a maintenance command.

## Corruption or block checksum mismatch

Preserve the complete RocksDB error, including the file and database path.
Check the host's storage and memory diagnostics before replacing the database, and resolve any reported hardware or filesystem errors first.
A fatal RocksDB error exits with `109`, including qualifying I/O failures.

Do not use `--Db.UseDirectIoForFlushAndCompactions`: that configuration key does not exist in Nethermind 2.3.0.
This guide does not prescribe a direct-I/O workaround for checksum failures.

If you decide the database must be replaced, follow the [resync procedure](../fundamentals/sync.md#resync).
Keep diagnostic evidence before deletion.

## Low disk space

The default warning threshold is `5` percent free space, controlled by `HealthChecks.LowStorageSpaceWarningThreshold`.
The shutdown threshold is `1` percent, controlled by `HealthChecks.LowStorageSpaceShutdownThreshold`; falling below it triggers exit code `104`.
The shutdown log begins `Free disk space in` and ends `shutting down...`.

Free space or expand the affected volume before restarting.
Review [history pruning](../fundamentals/history-pruning.md) and [state pruning](../fundamentals/state-pruning.md) for storage policy rather than deleting arbitrary database subdirectories.

## Understand destructive options

| Option           | What it removes                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------- |
| `--force-resync` | All files and subdirectories in the database directory except `peers`, `discoveryNodes`, and `discoveryV5Nodes` |
| `--purge-db`     | The entire database directory selected by `Init.BaseDbPath`, including peer and discovery data                  |

These options cannot be combined.
Verify the configured database path and keep signing keys and passwords out of any deletion procedure.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0068, OPS-0069, OPS-0073, OPS-0142, OPS-0143, OPS-0144, OPS-0162, OPS-0163, OPS-0180, NEW-W1OpsValidators-0003, NEW-W1OpsValidators-0004 -->
