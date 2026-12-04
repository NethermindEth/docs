---
title: Profiling
description: Profile Nethermind 2.3.0 CPU, memory and runtime behaviour with dotnet-counters, dotnet-trace, dotnet-dump, dotnet-gcdump, dotTrace and dotMemory.
sidebar_position: 5
---

This guide shows how to profile a running Nethermind 2.3.0 node with the .NET diagnostic tools and the JetBrains command-line profilers.

| Question                                  | Tool                         |
| ----------------------------------------- | ---------------------------- |
| Which counters move right now?            | `dotnet-counters`            |
| Where does CPU time go?                   | `dotnet-trace` or dotTrace   |
| What holds managed memory?                | `dotnet-gcdump` or dotMemory |
| What is the process doing at this moment? | `dotnet-dump`                |

## Live counters

To watch Nethermind metrics and .NET runtime counters live, set `--Metrics.CountersEnabled true` and attach `dotnet-counters`. See [dotnet-counters](../monitoring/metrics/dotnet-counters.md).

## Use the diagnostics image

The repository ships `Dockerfile.diag`. Its image contains:

- `dotnet-counters`, `dotnet-dump`, `dotnet-gcdump` and `dotnet-trace`, in `/opt/diag-tools`
- the JetBrains dotMemory Console and dotTrace command-line tools, in `/opt/diag-tools/dotmemory` and `/opt/diag-tools/dottrace`

All of them are on `PATH`. Build the image from a 2.3.0 checkout:

```bash
docker build . \
  -f Dockerfile.diag \
  -t nethermind-diag \
  --build-arg COMMIT_HASH=$(git rev-parse HEAD) \
  --build-arg SOURCE_DATE_EPOCH=$(git log -1 --format=%ct)
```

The image declares the volumes `/nethermind/diag`, `/nethermind/keystore`, `/nethermind/logs` and `/nethermind/nethermind_db`, and stops with `SIGINT`. Mount `/nethermind/diag` to keep profiler output.

### Profile from startup with DIAG_WITH

The image's entrypoint reads the `DIAG_WITH` environment variable and wraps `./nethermind` in a profiler. Arguments after the image name go to Nethermind.

| `DIAG_WITH`    | Runs                                                                                       | Output                             |
| -------------- | ------------------------------------------------------------------------------------------ | ---------------------------------- |
| unset          | `./nethermind`                                                                             | none                               |
| `dotnet-trace` | `dotnet-trace collect -o /nethermind/diag/dotnet.nettrace --show-child-io -- ./nethermind` | `/nethermind/diag/dotnet.nettrace` |
| `dottrace`     | `dottrace start --framework=netcore --profiling-type=timeline ...`                         | `/nethermind/diag/dottrace`        |
| `dotmemory`    | `dotmemory start --save-to-dir=/nethermind/diag/dotmemory ...`                             | `/nethermind/diag/dotmemory`       |

Any other value prints an error and exits with code 2.

For example, a timeline profile with dotTrace:

```bash
docker run -d --name nethermind-diag \
  -e DIAG_WITH=dottrace \
  -v /path/to/data:/nethermind/nethermind_db \
  -v /path/to/diag:/nethermind/diag \
  nethermind-diag \
  -c mainnet \
  --JsonRpc.JwtSecretFile /nethermind/nethermind_db/jwt.hex
```

To end the session, run `docker stop nethermind-diag`. It sends `SIGINT`; Nethermind shuts down and the profiler writes its output.

By default, dotMemory records only the timeline, not heap snapshots. For periodic snapshots, set `DIAG_DOTMEMORY_TIMER` in `HH:MM:SS` format, and optionally cap them with `DIAG_DOTMEMORY_MAX_SNAPSHOTS`:

```bash
docker run -d --name nethermind-diag \
  -e DIAG_WITH=dotmemory \
  -e DIAG_DOTMEMORY_TIMER=00:10:00 \
  -e DIAG_DOTMEMORY_MAX_SNAPSHOTS=6 \
  -v /path/to/data:/nethermind/nethermind_db \
  -v /path/to/diag:/nethermind/diag \
  nethermind-diag \
  -c mainnet \
  --JsonRpc.JwtSecretFile /nethermind/nethermind_db/jwt.hex
```

`DIAG_DOTMEMORY_MAX_SNAPSHOTS` without `DIAG_DOTMEMORY_TIMER` is ignored with a warning.

Open the dotTrace and dotMemory output in the JetBrains desktop tools.

## Attach to a running node

The .NET tools attach to a process by ID. In the diagnostics container, run them with `docker exec`. On a host install, install the tools with `dotnet tool install --global <tool>` first. Each tool has a `ps` command that lists .NET processes:

```bash
docker exec nethermind-diag dotnet-trace ps
```

Use the ID of the `nethermind` process as `<pid>` below. Write output under `/nethermind/diag` so it lands on the mounted volume.

### CPU trace

```bash
docker exec nethermind-diag \
  dotnet-trace collect -p <pid> --duration 00:00:01:00 -o /nethermind/diag/cpu.nettrace
```

With no profile or provider options, `dotnet-trace collect` enables the `dotnet-common` and `dotnet-sampled-thread-time` profiles. To view the trace in a browser-based viewer, convert it:

```bash
dotnet-trace convert cpu.nettrace --format Speedscope
```

### Managed heap

`dotnet-gcdump` records the objects on the managed heap and their references.

```bash
docker exec nethermind-diag \
  dotnet-gcdump collect -p <pid> -o /nethermind/diag/heap.gcdump
```

### Process dump

`dotnet-dump` writes a process dump that you can analyze offline. `--type` is `Full` (the default), `Heap`, `Mini` or `Triage`.

```bash
docker exec nethermind-diag \
  dotnet-dump collect -p <pid> --type Heap -o /nethermind/diag/node.dmp
docker exec -it nethermind-diag dotnet-dump analyze /nethermind/diag/node.dmp
```

:::warning
A heap or full dump holds process memory, which can include secrets such as keys from the keystore. Store dumps as carefully as the keystore itself.
:::

A trace, a gcdump and a dump all add load to the node. On a validator, profile a separate node where you can.

## Tool references

- [dotnet-trace](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-trace)
- [dotnet-dump](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-dump)
- [dotnet-gcdump](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-gcdump)
- [Building from source](building-from-source.md#building-docker-image) for the Docker build arguments

_Last verified: Nethermind 2.3.0_

<!-- facts: NEW-W1DevMonitoring-0029, NEW-W1DevMonitoring-0034, NEW-W1DevMonitoring-0035, MET-0011, CLI-0001, NEW-W6Ops-0005, NEW-W6Ops-0006, NEW-W6Ops-0007, NEW-W6Ops-0008, NEW-W6Ops-0009, NEW-W6Ops-0010 -->
