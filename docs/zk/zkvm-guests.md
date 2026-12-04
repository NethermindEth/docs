---
title: zkVM guests
description: Build and execute Nethermind stateless guests with pinned images; distinguish guest releases from client releases.
sidebar_position: 3
---

The source at client tag `2.3.0` contains ZisK, SP1, OpenVM, and Airbender guest projects. Their Makefiles share compiler settings and select host-specific execution images.

## Prerequisites

Use Linux, Docker with Linux amd64 image support, GNU Make, Python 3, curl, and the .NET SDK required by the repository's `global.json`. Execution does not require a GPU.

Run the commands below from the root of a `2.3.0` source checkout. See [building from source](../developers/building-from-source.md) for checkout and SDK setup.

| Guest     | Source directory                                     | Dedicated release workflow    |
| --------- | ---------------------------------------------------- | ----------------------------- |
| ZisK      | `src/Nethermind/Nethermind.Stateless.ZiskGuest`      | SSZ and trusted variants      |
| SP1       | `src/Nethermind/Nethermind.Stateless.Sp1Guest`       | SSZ and trusted variants      |
| OpenVM    | `src/Nethermind/Nethermind.Stateless.OpenVMGuest`    | SSZ and trusted variants      |
| Airbender | `src/Nethermind/Nethermind.Stateless.AirbenderGuest` | Not packaged by this workflow |

## Build and execute a fixture

This example builds each of the packaged guest targets, downloads the shared fixture for mainnet block `25532480`, checks its SHA-256, and executes it:

```bash
set -euo pipefail
for host in Zisk Sp1 OpenVM; do
    guest="src/Nethermind/Nethermind.Stateless.${host}Guest"
    make -C "$guest" build
    (
        cd "$guest/bin"
        curl -fsSL https://us-southeast-1.linodeobjects.com/zktests/20260819/25532480.ssz \
            -o 25532480.ssz
        echo 'e80386d5dc016a4b63bc6c24bf89ab636995c335dfcfdbea4df3554251c341d4  25532480.ssz' \
            | sha256sum -c -
    )
    make -C "$guest" run INPUT=25532480.ssz
done
```

The default build writes `bin/nethermind`. `INPUT` is a filename relative to that guest's `bin` directory, not an arbitrary path. Pass the framed fixture unchanged to `make run`: it contains an eight-byte little-endian payload length, the payload, and zero-padding to an eight-byte boundary. ZisK reads this frame unchanged; the SP1, OpenVM, and Airbender Makefiles strip it into `bin/<input>.raw`.

The expected successful validation result for this fixture is:

```text
0bdd918dd79095dd95e5c68657ed418dee6043e4e4a1d5d5974d4824e24be8f70101000000000000000100
```

OpenVM publishes the Keccak-256 digest of that result:

```text
79da63c269b732fc1ef197f2df0cbccba91c259256e39fd439fa85de9bcb0cfb
```

:::warning Execution is not proof verification

`make run` neither generates nor verifies a cryptographic proof. Check the expected public output as well as the process status: an exception escaping managed code publishes `FailureOutput` and exits with status zero. The exception handler exits with status one only if no failure output exists yet or a second exception occurs while handling the first.

:::

### Trusted-input build

Build the matching variant before passing it a trusted input produced by [StatelessInputGen](../tools/stateless-input-gen.md):

```bash
make -C src/Nethermind/Nethermind.Stateless.ZiskGuest build GUEST_INPUT=Trusted
```

This selects `GuestInput=Trusted` for MSBuild and writes `bin/nethermind-trusted`. The input and its validation boundary differ from SSZ; see [stateless execution](stateless-execution.md).

### Airbender

```bash
make -C src/Nethermind/Nethermind.Stateless.AirbenderGuest build
```

Airbender targets RV32IM with a `4 MiB` ROM. Its public output is the Keccak-256 digest of the validation result; UART prints the full result. Its `make verify` target executes the guest and compares the public digest with `EXPECTED_DIGEST` when set; otherwise, it uses the digest pinned for `INPUT` in `Nethermind.Stateless.ZiskGuest/inputs.json`. A mismatch fails the target. That is not proof verification.

The Airbender guest carries a frame's gas in 32 bits. A transaction gas limit of at least `2^31` stops the guest and produces a failure result for an otherwise valid block. Such a limit is possible only before EIP-7825, on a chain whose block gas limit permits it.

## Pinned execution images

These pins belong to the source at client tag `2.3.0`; they are not recommended guest release tags.

| Guest     | Execution image                                                                                                                                   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| ZisK      | `nethermindeth/zisk:1.4.0-alpha@sha256:76bc753857e1807b724979a119ba919af0d857b3ea5deda982fd84b1be2cb930`                                          |
| SP1       | `nethermindeth/sp1-runner:v6.9.0@sha256:9f3a66911e441c3e988eeebb448f833c2d15fde3792ed963275ee6a5629dddb2`                                         |
| OpenVM    | `nethermindeth/openvm-runner:v2.1.0-rv64@sha256:dc2db86864d19c749929b0665e909122afdfbbaecdab25dbf83f3b68549ac945`                                 |
| Airbender | `nethermindeth/airbender-runner:7a147da32e0c74308891a3fbd03193e724115266@sha256:024fe8c5bd052865e02da23d3a24bc17955c4543e64d15aef1f94cfc2a08eb62` |

Airbender also pins `AIRBENDER_VERSION=v1.0.5` and the compiler image `nethermindeth/bflat-riscv64-11-riscv32:eadcaf8cd2fdcf4008c902fb47cfc4fe2c27c016@sha256:3c7859f64d59c90f42b4199ecbb937adca456a415c67942d32e909963282ac40`.

## Guest artifacts and client releases

The dedicated workflow uses tags of the form `zkvm-guests-<VersionPrefix>[-<VersionSuffix>]+<N>`, with an incrementing number. It creates a draft prerelease, does not mark it latest, and reuses a draft for the same commit.

Guest artifacts use separate release tags from the client. A matching version prefix does not establish identical source revisions. Check the source commit for a guest release before choosing an artifact for a client version; the listed guest tags do not point to the client `2.3.0` commit.

The workflow packages ZisK, SP1, and OpenVM in SSZ and trusted variants. It includes ELF files and, for ZisK and SP1, verification keys. OpenVM receives no verification key because the workflow's key-generation tool rejects its entrypoint. The workflow also generates `SHA256SUMS`, its detached signature `SHA256SUMS.asc`, and provenance attestations.

See the [release workflow at 2.3.0](https://github.com/NethermindEth/nethermind/blob/2.3.0/.github/workflows/release-zkvm-guests.yml) and the [shared guest guide](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Stateless.Guest/README.md).

_Last verified: Nethermind 2.3.0_

<!-- facts: ZK-0001, ZK-0002, ZK-0003, ZK-0004, ZK-0005, ZK-0006, ZK-0007, ZK-0008, ZK-0009, ZK-0010, ZK-0011, ZK-0012, ZK-0013, ZK-0014, ZK-0015, ZK-0016, ZK-0017, ZK-0018, ZK-0019, ZK-0020, ZK-0021, ZK-0022, ZK-0023, ZK-0024, ZK-0025, ZK-0026, ZK-0055, ZK-0056, ZK-0057, ZK-0058, ZK-0059, ZK-0060, ZK-0069 -->
