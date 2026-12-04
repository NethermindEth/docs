---
title: EVM
description: How the Nethermind EVM interpreter dispatches opcodes, which fork rules and precompiles it ships, and how it handles cancellation, as of 2.3.0.
sidebar_position: 14
---

The Ethereum Virtual Machine (EVM) runs contract bytecode for every transaction Nethermind executes, whether it comes from a block, from `eth_call` or from a trace.
This page explains how the 2.3.0 interpreter is built, which forks it implements and which precompiled contracts it ships.

## The interpreter

Nethermind has no EVM JIT; the interpreter runs all bytecode.
The 2.3.0 source contains no bytecode-to-IL compiler and no runtime IL emission in `Nethermind.Evm`.

Since 2.1.0 (PR #13128), the interpreter uses tail-call dispatch instead of a central loop.
Each opcode has a handler.
When a handler finishes, it loads the next opcode's function pointer from a handler table and makes an indirect tail call to it, using the IL `tail.` prefix with `calli`.
The call passes the stack, the gas state, the dispatch state, the program counter and the opcode count.
No loop runs between opcodes: control moves from handler to handler until the frame ends.

```mermaid
flowchart LR
  start["Frame entry"] --> h1["Handler for opcode 1"]
  h1 -->|"table lookup + tail call"| h2["Handler for opcode 2"]
  h2 -->|"table lookup + tail call"| h3["Handler for opcode 3"]
  h3 -->|"..."| stop["STOP, RETURN or error"]
```

The handler table is an array of function pointers:

```csharp
delegate*<ref EvmStack, ref TGasPolicy, ref DispatchState, nint, nint, EvmExceptionType>[]
```

The dispatch code lives in [`VirtualMachine.Dispatch.cs`](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Evm/VirtualMachine.Dispatch.cs).

### Handler variants

Each opcode table exists in six specialized variants:

- `NoTrace` and `NoTraceCancelable`
- `Traced` and `TracedCancelable`
- `Silent` and `SilentCancelable`

The interpreter selects one table per transaction, so the choice is made once rather than at every opcode.

### Fork rules

Fork rules are bound into the handler table when the table for a release spec is built.
That happens the first time the spec is used.

### Cancellation

The cancelable variants poll for cancellation, but not at every opcode.
A cancelable chain polls only after a taken jump (`JUMP`, a taken `JUMPI`, and `CALLSUB` or `RETURNSUB` where enabled), once 1,024 opcodes have run since the last poll.
Entering a new call frame also polls.

### Startup warmup

`Init.EvmWarmupEnabled` (default `true`) exercises the EVM instruction handlers at startup, so the .NET runtime promotes them to optimized code before the first block.

### Extension point

The interpreter exposes an experimental `FrameCodeRunner` extension point, marked with the diagnostic ID `NMEVM0001`.
2.3.0 ships no production implementation of it.

## Supported forks

Nethermind 2.3.0 ships these fork specs, in order:

Olympic, Frontier, Homestead, DAO, Tangerine Whistle, Spurious Dragon, Byzantium, Constantinople, Constantinople Fix, Istanbul, Muir Glacier, Berlin, London, Arrow Glacier, Gray Glacier, Paris, Shanghai, Cancun, Prague, Osaka, BPO1 to BPO5, Amsterdam and Bogota.

- Ethereum mainnet activated Osaka at timestamp `1764798551` (2025-12-03 21:49:11 UTC).
- Amsterdam adds block-level access lists (EIP-7928) and uses `engine_newPayloadV5`. It is active on Sepolia, scheduled on Hoodi, and not scheduled on mainnet. See [Parallel execution with block access lists](parallel-execution.md).
- Bogota adds EIP-7805 inclusion lists on top of Amsterdam, with `engine_newPayloadV6` and `engine_forkchoiceUpdatedV5`.

The source also contains devnet and prototype specs (`BogotaDevnet2`, `FramesDevnet1`, and prototypes for EIP-4758, EIP-7906, EIP-8141, EIP-8250 and EIP-8272).
See the [`Forks` directory](https://github.com/NethermindEth/nethermind/tree/2.3.0/src/Nethermind/Nethermind.Specs/Forks) for the exact rules each one enables.

## Precompiles

Nethermind 2.3.0 ships 18 precompiled contracts.
Each one is enabled by a release-spec condition, which a fork turns on.

| Address | Name                   | Enabled by           | First fork       |
| ------- | ---------------------- | -------------------- | ---------------- |
| `0x01`  | `ECREC`                | Always               | All forks        |
| `0x02`  | `SHA256`               | Always               | All forks        |
| `0x03`  | `RIPEMD160`            | Always               | All forks        |
| `0x04`  | `ID`                   | Always               | All forks        |
| `0x05`  | `MODEXP`               | EIP-198              | Byzantium        |
| `0x06`  | `BN254_ADD`            | EIP-196 and EIP-197  | Byzantium        |
| `0x07`  | `BN254_MUL`            | EIP-196 and EIP-197  | Byzantium        |
| `0x08`  | `BN254_PAIRING`        | EIP-196 and EIP-197  | Byzantium        |
| `0x09`  | `BLAKE2F`              | EIP-152              | Istanbul         |
| `0x0a`  | `KZG_POINT_EVALUATION` | EIP-4844             | Cancun           |
| `0x0b`  | `BLS12_G1ADD`          | EIP-2537             | Prague           |
| `0x0c`  | `BLS12_G1MSM`          | EIP-2537             | Prague           |
| `0x0d`  | `BLS12_G2ADD`          | EIP-2537             | Prague           |
| `0x0e`  | `BLS12_G2MSM`          | EIP-2537             | Prague           |
| `0x0f`  | `BLS12_PAIRING_CHECK`  | EIP-2537             | Prague           |
| `0x10`  | `BLS12_MAP_FP_TO_G1`   | EIP-2537             | Prague           |
| `0x11`  | `BLS12_MAP_FP2_TO_G2`  | EIP-2537             | Prague           |
| `0x100` | `P256VERIFY`           | EIP-7951 or RIP-7212 | Osaka (EIP-7951) |

### Precompile result cache

Nethermind caches precompile results.
`Blocks.PrecompileCacheMaxKilobytes` (default `32768`) is the budget for the per-block tier of that cache, split between the precompiles that support caching.
The cache needs [prewarming](block-processing.md#prewarming) to be on, and `0` or a negative value turns it off.
A budget below 1 MB is not recommended when the cache is on.

The `nethermind_precompile_runs` metric counts precompile runs by precompile, in every context including RPC and tracing.
It does not count cache hits, or precompiles that do not support caching.

## Related pages

- [How Nethermind processes a block](block-processing.md)
- [Architecture](architecture.md)
- [Metrics](../monitoring/metrics/metrics.md)

_Last verified: Nethermind 2.3.0_
<!-- facts: EVM-0001, EVM-0002, EVM-0003, EVM-0004, EVM-0005, EVM-0006, EVM-0007, EVM-0008, EVM-0009, EVM-0010, EVM-0011, EVM-0012, EVM-0013, EVM-0014, EVM-0015, EVM-0016, EVM-0017, EVM-0018, EVM-0019, EVM-0020, EVM-0021, EVM-0022, EVM-0023, EVM-0024, EVM-0025, EVM-0026, EVM-0027, EVM-0028, EVM-0029, EVM-0030, EVM-0031, EVM-0032, EVM-0033, EVM-0034, EVM-0035, EVM-0036, EVM-0037, EVM-0038, EVM-0039, EVM-0040, EVM-0041, EVM-0042, EVM-0043, EVM-0044, EVM-0045, EVM-0046, EVM-0047, EVM-0049, EVM-0052, EVM-0053, EVM-0054, EVM-0055, EVM-0056, BLK-0003, BLK-0031, BLK-0058, BLK-0062, BLK-0063, BLK-0064, MET-0248, NEW-W2Engine-0010, NEW-W2Engine-0011, NEW-W2Engine-0012, NEW-W2Engine-0015, NEW-W2Engine-0016, NEW-W2Engine-0017 -->
