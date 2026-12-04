---
title: dotnet-counters
description: Watch Nethermind metrics and .NET runtime counters live with dotnet-counters by enabling Metrics.CountersEnabled.
sidebar_position: 1
---

[dotnet-counters](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/dotnet-counters) reads live metrics from a running .NET process. With [`Metrics.CountersEnabled`](../../fundamentals/configuration.md#metrics-countersenabled) on, Nethermind publishes its metrics as [`System.Diagnostics.Metrics`](https://learn.microsoft.com/en-us/dotnet/core/diagnostics/compare-metric-apis#systemdiagnosticsmetrics) instruments that dotnet-counters can read.

## How the counters are named

Nethermind creates one meter per metrics class, named after the class's namespace, for example `Nethermind.Blockchain`, `Nethermind.Evm`, `Nethermind.TxPool` or `Nethermind.Synchronization`. An instrument takes the metric's `DataMember` name when one is set, and its C# member name otherwise. For example, `BlockchainHeight` appears as `ethereum_blockchain_height`. Members without a `DataMember` name keep their C# names, with no `nethermind_` prefix.

## Step 1: Install dotnet-counters

Install it as a global .NET tool:

```bash
dotnet tool install -g dotnet-counters
```

To run it in a container next to a containerized node, build an image from the .NET 11 SDK, the same SDK version Nethermind 2.3.0 builds with:

```docker title="Dockerfile"
FROM mcr.microsoft.com/dotnet/sdk:11.0.100-resolute

RUN dotnet tool install -g dotnet-counters

ENV PATH="$PATH:/root/.dotnet/tools"

ENTRYPOINT ["/bin/bash"]
```

```bash
docker build -t dotnet-counters .
```

## Step 2: Run Nethermind

Turn on the counters:

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --Metrics.CountersEnabled true
```

`Metrics.CountersEnabled` works on its own. You do not need [`Metrics.Enabled`](../../fundamentals/configuration.md#metrics-enabled) for dotnet-counters.

In Docker Compose, share the node's PID namespace and its `/tmp` directory with the dotnet-counters container. dotnet-counters talks to the process over a diagnostics socket in `/tmp`:

```yaml title="docker-compose.yml"
services:
  dotnet-counters:
    image: dotnet-counters
    container_name: dotnet-counters
    stdin_open: true
    tty: true
    pid: service:nethermind
    volumes:
      - diagnostics:/tmp
    depends_on:
      - nethermind

  nethermind:
    image: nethermind/nethermind:2.3.0
    container_name: nethermind
    restart: unless-stopped
    ports:
      - 8545:8545
      - 8551:8551
      - 30303:30303
    command: -c mainnet --Metrics.CountersEnabled true
    volumes:
      - ./keystore:/nethermind/keystore
      - ./logs:/nethermind/logs
      - ./nethermind_db:/nethermind/nethermind_db
      - diagnostics:/tmp

volumes:
  diagnostics:
```

```bash
docker compose up -d
docker attach dotnet-counters
```

## Step 3: Read the counters

Without `--counters`, dotnet-counters shows only `System.Runtime`. Name the Nethermind meters you want:

```bash
dotnet-counters monitor -n nethermind --counters System.Runtime,Nethermind.Blockchain,Nethermind.TxPool
```

To save the values to a file instead, use `collect`. The default format is CSV; `--format json` writes JSON:

```bash
dotnet-counters collect -n nethermind --counters Nethermind.Blockchain --format json -o /tmp/counters.json
```

:::tip
Images built from the repository's `Dockerfile.diag` include dotnet-counters, dotnet-dump, dotnet-gcdump and dotnet-trace, plus the JetBrains dotMemory Console and dotTrace command-line tools. See [Building from source](../../developers/building-from-source.md#building-docker-image).
:::

_Last verified: Nethermind 2.3.0_

<!-- facts: MET-0011, MET-0016, MET-0001, CLI-0528, CLI-0001, OPS-0136, OPS-0001, OPS-0012, OPS-0014, OPS-0019, OPS-0021, NEW-W1DevMonitoring-0026, NEW-W1DevMonitoring-0027, NEW-W1DevMonitoring-0028, NEW-W1DevMonitoring-0029, NEW-W1DevMonitoring-0051, NEW-W1DevMonitoring-0054, NEW-W1DevMonitoring-0055 -->
