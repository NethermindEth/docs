---
title: Exit codes
description: All 17 Nethermind 2.3.0 exit codes, including configuration errors, database failures, low disk space, SIGINT, and SIGTERM.
sidebar_position: 1
---

Use the exit status together with the last error in the logs.
The table lists every constant in Nethermind 2.3.0's [ExitCodes class](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Config/ExitCodes.cs).
The action column suggests where to investigate; a code alone does not identify the underlying cause.

| Code  | Name                                   | Meaning and next action                                                                                                                      |
| ----- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `0`   | `Ok`                                   | Successful completion; check whether you intentionally ran a standalone command or requested an exit after sync                              |
| `1`   | `GeneralError`                         | General failure; inspect the exception and preceding logs                                                                                    |
| `100` | `NoEngineModule`                       | No Engine module configured; restore an Engine endpoint or Engine-enabled IPC socket                                                         |
| `101` | `NoDownloadOldReceiptsOrBlocks`        | Old-receipt or block download configuration error; inspect the sync settings named in the error                                              |
| `102` | `TooLongExtraData`                     | Extra data exceeds 32 UTF-8 bytes; shorten `Blocks.ExtraData`                                                                                |
| `103` | `ConflictingConfigurations`            | Conflicting settings; resolve the combination named in the error                                                                             |
| `104` | `LowDiskSpace`                         | Low disk space; free or expand storage before restarting                                                                                     |
| `105` | `DuplicatedOption`                     | Duplicate option; remove the duplicate setting identified in the error                                                                       |
| `106` | `UnrecognizedOption`                   | Unrecognized option or argument, including an unknown or misspelled configuration key; check the spelling and current command-line reference |
| `107` | `ForbiddenOptionValue`                 | Disallowed option value; use a value accepted by the option                                                                                  |
| `108` | `MissingChainspecEipConfiguration`     | Missing chainspec EIP configuration; inspect the chainspec and named requirement                                                             |
| `109` | `DbCorruption`                         | Database fatal-error exit; inspect the RocksDB error, including any I/O failure                                                              |
| `110` | `MissingPrecompile`                    | Missing precompile; check the network definition and installation                                                                            |
| `111` | `InvalidBlock`                         | Invalid-block exit; preserve the block identifier and validation error for diagnosis                                                         |
| `112` | `ConflictingChainspecEipConfiguration` | Conflicting chainspec EIP configuration; resolve the fields named in the error                                                               |
| `130` | `SigInt`                               | Handled SIGINT, such as an interrupt requested from the terminal                                                                             |
| `143` | `SigTerm`                              | Handled SIGTERM, such as a service-manager stop request                                                                                      |

## Signal exits are not necessarily failures

Nethermind 2.3.0 handles SIGTERM with exit code `143` and SIGINT with `130`.
Both signal handlers cancel the default signal handling so a second signal cannot end the process before shutdown completes.
Check your service manager's stop or restart history before diagnosing either status as a crash.
Do not interpret an intentional stop as database corruption.

## Configuration errors

For `106`, Nethermind prints a hint to use `--help`; an option from an earlier release may have been removed.
An unknown or misspelled command-line configuration key stops startup with `106` and `Unrecognized option '…'`.
Use the [command-line reference](../fundamentals/command-line.md) and [configuration reference](../fundamentals/configuration.md) rather than reusing an old launch command unchanged.

For `102`, count UTF-8 bytes, not just characters. The error begins `Extra Data length was more than 32 bytes.` Its `You provided:` suffix reports the previous extra-data value, not the rejected value.
For `100`, see [Engine configuration failures](rpc.md#engine-module-wasnt-configured).

## Storage failures

The low-disk shutdown threshold defaults to `1` percent free space, and the warning threshold defaults to `5` percent.
A fatal RocksDB error uses `109`; this can include an I/O error, so do not assume that every `109` proves corrupted on-disk data.
Continue with [database troubleshooting](database.md).

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0145, OPS-0146, OPS-0147, OPS-0148, OPS-0149, OPS-0150, OPS-0151, OPS-0152, OPS-0153, OPS-0154, OPS-0155, OPS-0156, OPS-0157, OPS-0158, OPS-0159, OPS-0160, OPS-0161, OPS-0162, OPS-0163, OPS-0164, OPS-0165, OPS-0166, OPS-0068, OPS-0069, CFG-0455, NEW-W1OpsValidators-0001, NEW-W1OpsValidators-0014, exec:SUMMARY.md -->
