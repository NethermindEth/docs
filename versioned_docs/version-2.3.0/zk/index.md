---
title: Stateless execution and zkVM guests
description: Stateless block validation, witness inputs, and the zkVM guest projects in Nethermind 2.3.0.
sidebar_position: 1
---

Stateless execution validates a block using an execution witness: the state, code, and headers needed to execute that block, rather than a local copy of the chain's state database. A zkVM guest is this validator compiled to run inside a zero-knowledge virtual machine, where its execution can be proved.

These pages are for prover developers and execution-client teams building or testing stateless block validation. Nethermind provides guests for [ZisK](https://github.com/NethermindEth/nethermind/tree/2.3.0/src/Nethermind/Nethermind.Stateless.ZiskGuest), [SP1](https://github.com/NethermindEth/nethermind/tree/2.3.0/src/Nethermind/Nethermind.Stateless.Sp1Guest), [OpenVM](https://github.com/NethermindEth/nethermind/tree/2.3.0/src/Nethermind/Nethermind.Stateless.OpenVMGuest), and [Airbender](https://github.com/NethermindEth/nethermind/tree/2.3.0/src/Nethermind/Nethermind.Stateless.AirbenderGuest).

| Start here                                           | Scope                                                               |
| ---------------------------------------------------- | ------------------------------------------------------------------- |
| [Stateless execution](stateless-execution.md)        | Witness requirements, validation, and trusted inputs                |
| [zkVM guests](zkvm-guests.md)                        | Build and execute guests, pinned images, and guest release tags     |
| [StatelessInputGen](../tools/stateless-input-gen.md) | Create inputs from RPC data or fixtures, or convert existing inputs |

`make run` executes a guest. It does not generate or verify a cryptographic proof. Guest artifacts use a separate release workflow and tags; do not treat the client release tag as a guest artifact tag.

_Last verified: Nethermind 2.3.0_

<!-- facts: ZK-0001, ZK-0006, ZK-0008, ZK-0010, ZK-0012, ZK-0014, ZK-0015, ZK-0016, ZK-0027, ZK-0028, ZK-0029, ZK-0069, TOOL-0173, NEW-W3ZkTools-0003 -->
