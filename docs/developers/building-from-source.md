---
title: Building from source
description: Build, run and test Nethermind 2.3.0 from source with the .NET 11 SDK, and build its Docker images.
sidebar_position: 0
---

Get the source code from the [Nethermind repository](https://github.com/NethermindEth/nethermind). To build a specific release, clone its tag:

```bash
git clone --recursive -b 2.3.0 https://github.com/NethermindEth/nethermind.git
```

You can build [standalone binaries](#building-standalone-binaries) or a [Docker image](#building-docker-image).

:::tip
For reproducible builds:

- Set the `CI` environment variable to `true`. This turns on `ContinuousIntegrationBuild`.
- Set [`SOURCE_DATE_EPOCH`](https://reproducible-builds.org/docs/source-date-epoch/) to the same Unix time for every build. If it is unset, the build uses the current time.
- Build from the same Git commit. The Docker build passes it as the `SourceRevisionId` MSBuild property.

:::

## Building standalone binaries

### Prerequisites

Install the [.NET SDK](https://get.dot.net) 11.0.100 or a later .NET 11 feature band. The repository's `global.json` pins `11.0.100` with `rollForward: latestFeature`. The client targets `net11.0`; some support projects override that default.

Before running the client or tests, make sure the [platform requirements](../get-started/system-requirements.md#platforms) are met.

### Building

The repository has four solutions in `src/Nethermind`:

| Solution             | Contents                        |
| -------------------- | ------------------------------- |
| `Nethermind.slnx`    | The client and its tests        |
| `EthereumTests.slnx` | Ethereum Foundation test suites |
| `Benchmarks.slnx`    | Benchmarks                      |
| `Stateless.slnx`     | Stateless execution projects    |

Build the client and its tests from the repository root:

```bash
dotnet build src/Nethermind/Nethermind.slnx -c release
```

### Running

`dotnet run` builds the runner if needed and starts it. Pass Nethermind options after `--`:

```bash
cd src/Nethermind/Nethermind.Runner
dotnet run -c release -- -c mainnet
```

Build output goes to an `artifacts` directory instead of per-project `bin` folders. For more options, see [Running a node](../get-started/running-node/running-node.md).

### Testing

Tests use the Microsoft Testing Platform runner, set in `global.json`. Run them from `src/Nethermind`:

```bash
cd src/Nethermind

# Nethermind tests
dotnet test --solution Nethermind.slnx -c release

# Ethereum Foundation tests
dotnet test --solution EthereumTests.slnx -c release
```

## Building Docker image

:::tip
Docker can build straight from the Git repository without a local clone. See [remote contexts](https://docs.docker.com/build/concepts/context/#remote-context) in the Docker docs.
:::

The repository root has four Dockerfiles:

| File                  | Purpose                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Dockerfile`          | The default image.                                                                                                                                                           |
| `Dockerfile.chiseled` | An image on a chiseled Ubuntu base that runs as the non-root `app` user.                                                                                                     |
| `Dockerfile.diag`     | An image with dotnet-counters, dotnet-dump, dotnet-gcdump and dotnet-trace, plus the JetBrains dotMemory Console and dotTrace command-line tools, all on `PATH`.             |
| `Dockerfile.pgo`      | Builds without ReadyToRun and collects profile data: an EventPipe trace that is converted to a static PGO `.mibc` file, and edge and block data that the runtime reads back. |

The build stage of each takes these arguments:

| Argument            | Default             | Purpose                                                    |
| ------------------- | ------------------- | ---------------------------------------------------------- |
| `BUILD_CONFIG`      | `release`           | Build configuration, `release` or `debug`.                 |
| `CI`                | `true`              | Whether the build is a deterministic CI build.             |
| `COMMIT_HASH`       | none                | Git commit hash passed to the build as `SourceRevisionId`. |
| `SOURCE_DATE_EPOCH` | none (current time) | Build time as a Unix timestamp.                            |

Build the chiseled image from the repository root:

```bash
docker build . \
  -f Dockerfile.chiseled \
  -t nethermind-chiseled \
  --build-arg COMMIT_HASH=$(git rev-parse HEAD) \
  --build-arg SOURCE_DATE_EPOCH=$(git log -1 --format=%ct)
```

For a quick test image, omit the arguments:

```bash
docker build . -t nethermind
```

To build a release tag straight from GitHub:

```bash
docker build "https://github.com/NethermindEth/nethermind.git#2.3.0" -t nethermind
```

You can add the `--build-arg` options to this command too. For running containers, see [Installing Nethermind](../get-started/installing-nethermind.md#docker-container).

_Last verified: Nethermind 2.3.0_

<!-- facts: OPS-0001, OPS-0002, OPS-0003, OPS-0004, OPS-0006, OPS-0007, CLI-0001, NEW-W1DevMonitoring-0029, NEW-W1DevMonitoring-0030, NEW-W1DevMonitoring-0031, NEW-W1DevMonitoring-0032, NEW-W1DevMonitoring-0033, NEW-W1DevMonitoring-0034, NEW-W1DevMonitoring-0035, NEW-W1DevMonitoring-0036, NEW-W1DevMonitoring-0037, NEW-W1DevMonitoring-0053 -->
