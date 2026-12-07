---
title: NuGet packages
description: Package contents and publishing feeds for Nethermind.ReferenceAssemblies and Nethermind.Kademlia.
sidebar_position: 4
---

The stable package publishing job at `2.3.0` explicitly packs `Nethermind.ReferenceAssemblies` and `Nethermind.Kademlia`, then pushes them to `https://api.nuget.org/v3/index.json`.

| Package                          | Contents                                                                                              | Use                                                                                       |
| -------------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `Nethermind.ReferenceAssemblies` | Compile-time DLLs under `ref/net11.0`; excludes build output                                          | Compile plugins against the client interfaces; see the [plugin guide](plugins/plugins.md) |
| `Nethermind.Kademlia`            | Generic Kademlia routing-table, lookup, and active-discovery primitives; symbol package uses `snupkg` | Reuse the peer-discovery primitives as a library                                          |

The package projects inherit `net11.0` and version prefix `2.3.0`. Reference assemblies are compile-time inputs, not a runtime distribution of Nethermind.

`Nethermind.Core` and `Nethermind.Evm` are not separate pack targets in this stable publishing job. Their reference DLLs ship inside `Nethermind.ReferenceAssemblies`; do not infer standalone library packages from those DLL names.

## Release-branch previews

The preview job packs only `Nethermind.ReferenceAssemblies` and pushes it to the separate test feed `https://apiint.nugettest.org/v3/index.json`. It omits `Nethermind.Runner.dll`.

Preview versions follow `<VersionPrefix>-ci.<GITHUB_RUN_NUMBER>`, followed by `.<VersionSuffix>` when the suffix is nonempty. These are CI preview versions, not the stable feed's release versions.

Sources: [package publishing](https://github.com/NethermindEth/nethermind/blob/2.3.0/.github/workflows/publish-packages.yml), [preview publishing](https://github.com/NethermindEth/nethermind/blob/2.3.0/.github/workflows/publish-ref-assemblies-preview.yml), and [reference package contents](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.ReferenceAssemblies/Nethermind.ReferenceAssemblies.csproj).

_Last verified: Nethermind 2.3.0_

<!-- facts: PKG-0001, PKG-0002, PKG-0003, PKG-0004, PKG-0006, PKG-0007, PKG-0008, PKG-0009, PKG-0010, PKG-0011, PKG-0012, PKG-0013, PKG-0014, PKG-0016 -->
