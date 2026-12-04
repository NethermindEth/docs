---
title: Installing Nethermind
sidebar_position: 2
description: Install Nethermind 2.3.0 from a package manager, a release zip, or a Docker image, and choose where it stores its data.
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

You can install Nethermind 2.3.0 in four ways:

- [With a package manager](#package-managers)
- [From a release zip](#release-zips)
- [As a Docker container](#docker-container)
- [By building from source](../developers/building-from-source.md)

Before you start, check the [system requirements](system-requirements.md).

## Package managers

The package publishing workflow runs when a GitHub release is published. It updates the Launchpad PPA, the Windows Package Manager (winget) package, and the Homebrew formula.

<Tabs groupId="os">
<TabItem value="linux" label="Linux">

Add the Nethermind PPA and install the `nethermind` package:

```bash
sudo add-apt-repository ppa:nethermindeth/nethermind
sudo apt-get update
sudo apt-get install nethermind
```

If `add-apt-repository` is not found, install it with `sudo apt-get install software-properties-common`.

The PPA package is built for Ubuntu `jammy` and copied to `noble` and `resolute`, for `amd64` and `arm64`.

</TabItem>
<TabItem value="windows" label="Windows">

```powershell
winget install --id Nethermind.Nethermind -e
```

</TabItem>
<TabItem value="macos" label="macOS">

```bash
brew tap nethermindeth/nethermind
brew install nethermind
```

</TabItem>
</Tabs>

The repository also provides a Nix flake. Its default package is `nethermind`.

## Release zips

Each [GitHub release](https://github.com/NethermindEth/nethermind/releases/tag/2.3.0) includes zip packages for these platforms:

- `linux-x64`, `linux-arm64`
- `macos-x64`, `macos-arm64`
- `windows-x64`, `windows-arm64`

The files are named `nethermind-<version>-<commit>-<os>-<arch>.zip`, where `<commit>` is the first 8 characters of the release commit SHA. For example, `nethermind-2.3.0-8b187c8c-linux-x64.zip`. Each package is a self-contained, single-file build that bundles the .NET runtime, so you don't need to install .NET. The native libraries that .NET itself depends on must still be present on the system.

### Verify a download

Each release includes:

- `SHA256SUMS`: the SHA-256 checksums of the six zip packages.
- `SHA256SUMS.asc`: a detached OpenPGP signature of `SHA256SUMS`. The zip packages are not signed individually.
- A GitHub build provenance attestation for each package listed in `SHA256SUMS`.

The release signing key has this fingerprint:

```text
AD12 7976 5093 C675 9CD8  A400 24A7 7461 6F1E 617E
```

Download `SHA256SUMS` and `SHA256SUMS.asc` next to the package, then:

1. Import the release signing key into your GnuPG keyring, and confirm that its fingerprint matches the one above.
2. Verify the signature of the checksum file. Check that the output reports a good signature from the key with that fingerprint:

   ```bash
   gpg --verify SHA256SUMS.asc SHA256SUMS
   ```

3. Check the package against the checksums:

   ```bash
   sha256sum -c --ignore-missing SHA256SUMS
   ```

   On macOS, use `shasum -a 256 -c --ignore-missing SHA256SUMS`.

To verify the build provenance with the [GitHub CLI](https://cli.github.com), run:

```bash
gh attestation verify nethermind-2.3.0-8b187c8c-linux-x64.zip --repo NethermindEth/nethermind
```

### Run as a Linux service

These steps install a release zip as a `systemd` service.

1. Create a user for Nethermind and the directories it uses:

   ```bash
   sudo useradd -m -s /bin/bash nethermind
   sudo -u nethermind mkdir -p /home/nethermind/bin /home/nethermind/data
   ```

2. [Download a release zip](#release-zips) and extract it into `/home/nethermind/bin`.
3. Create `/home/nethermind/.env` with the preset to run:

   ```bash title="/home/nethermind/.env"
   NETHERMIND_CONFIG="mainnet"
   NETHERMIND_HEALTHCHECKSCONFIG_ENABLED="true"
   ```

   `NETHERMIND_CONFIG` selects the preset when you don't pass `-c`. Other options use the form `NETHERMIND_<CLASS>_<KEY>` in upper case, where `<CLASS>` is normally `<CATEGORY>CONFIG`, for example `NETHERMIND_JSONRPCCONFIG_ENABLED`. See [Configuration](../fundamentals/configuration.md).

4. Create `/etc/systemd/system/nethermind.service`:

   ```ini title="/etc/systemd/system/nethermind.service"
   [Unit]
   Description=Nethermind node
   Documentation=https://docs.nethermind.io
   After=network.target

   [Service]
   User=nethermind
   Group=nethermind
   EnvironmentFile=/home/nethermind/.env
   WorkingDirectory=/home/nethermind
   ExecStart=/home/nethermind/bin/nethermind --data-dir /home/nethermind/data
   Restart=on-failure

   [Install]
   WantedBy=multi-user.target
   ```

5. Load and start the service:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now nethermind
   ```

Check the service status and follow the logs:

```bash
sudo systemctl status nethermind
journalctl -u nethermind -f
```

## Docker container

Nethermind images are published to [Docker Hub](https://hub.docker.com/r/nethermind/nethermind) as `nethermind/nethermind` for `linux/amd64` and `linux/arm64`. Each stable release gets these tags:

| Tag               | Image                  |
| ----------------- | ---------------------- |
| `2.3.0`           | Standard image, 2.3.0  |
| `2.3.0-chiseled`  | Chiseled image, 2.3.0  |
| `latest`          | Standard image, latest |
| `latest-chiseled` | Chiseled image, latest |

Prereleases don't update the `latest` tags. A nightly build is published as `nethermindeth/nethermind:nightly`.

The two images differ as follows:

- **Standard** runs as `root`. Its entrypoint script configures .NET settings and then starts `./nethermind`.
- **Chiseled** is based on the .NET chiseled image, starts `./nethermind` directly, and runs as the non-root `app` user (UID 1654, GID 1654). The UID comes from the [.NET base image](https://github.com/dotnet/dotnet-docker/blob/8923201e30a4cabe722aee6236d045a38c7e414e/src/runtime-deps/11.0/resolute-chiseled/amd64/Dockerfile#L18-L25).

Both images use `/nethermind` as the working directory, expose ports `8545`, `8551`, `30303/tcp`, and `30303/udp`, and declare these volumes:

- `/nethermind/nethermind_db`: database
- `/nethermind/logs`: logs
- `/nethermind/keystore`: keys and the JWT secret

### Run the standard image

Mount one host directory as the data directory. Arguments after the image name go to Nethermind.

```bash
docker run -d --init --name nethermind \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 127.0.0.1:8545:8545 -p 127.0.0.1:8551:8551 \
  -v /srv/nethermind:/data \
  nethermind/nethermind:2.3.0 \
  -c mainnet \
  --data-dir /data \
  --JsonRpc.Host 0.0.0.0 \
  --JsonRpc.EngineHost 0.0.0.0 \
  --JsonRpc.EnginePort 8551
```

Keep `--init` in the command. Without it, the 2.3.0 container was observed to stay a zombie after Nethermind shut down, so `docker stop` could not finish. With `--init`, it exited cleanly. With Docker Compose, set `init: true`.

Inside a container, the default `127.0.0.1` binds are not reachable through published ports, so the command sets `--JsonRpc.Host 0.0.0.0` and `--JsonRpc.EngineHost 0.0.0.0`. It also sets `--JsonRpc.EnginePort 8551`. When `JsonRpc.EnginePort` is set, Nethermind serves the Engine API on `EngineHost:EnginePort` and skips the whole `AdditionalRpcUrls` entry that enables the Engine API in the `mainnet` preset. The Engine port must differ from `JsonRpc.Port`; if they match, Nethermind skips the Engine URL and logs a warning.

:::warning
`0.0.0.0` makes the JSON-RPC and Engine API ports reachable from any network the container can see. The `-p 127.0.0.1:...` mappings above publish them on the host's loopback interface only. Read [Security](../fundamentals/security.md) before you publish them more widely.
:::

With `--data-dir /data`, Nethermind writes the JWT secret to `/data/keystore/jwt-secret` if the file is missing. On the host, that is `/srv/nethermind/keystore/jwt-secret`. Give that file to your consensus client. See [Consensus clients](running-node/consensus-clients.md#engine-api-and-jwt-secret).

### Run the chiseled image

The chiseled image runs as UID 1654, so the host directory must be writable by that UID:

```bash
sudo mkdir -p /srv/nethermind
sudo chown -R 1654:1654 /srv/nethermind
```

Then use the same command with the `2.3.0-chiseled` tag:

```bash
docker run -d --init --name nethermind \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 127.0.0.1:8545:8545 -p 127.0.0.1:8551:8551 \
  -v /srv/nethermind:/data \
  nethermind/nethermind:2.3.0-chiseled \
  -c mainnet \
  --data-dir /data \
  --JsonRpc.Host 0.0.0.0 \
  --JsonRpc.EngineHost 0.0.0.0 \
  --JsonRpc.EnginePort 8551
```

To build an image yourself, see [Building Docker image](../developers/building-from-source.md#building-docker-image).

## Data directory

Set `--data-dir` to keep Nethermind's data outside the installation directory. `--datadir` and `-dd` are accepted aliases.

Nethermind places its relative database, log, and keystore paths under that directory. For example, with the `mainnet` preset and `--data-dir /srv/nethermind`:

- The database is in `/srv/nethermind/nethermind_db/mainnet`.
- Logs are in `/srv/nethermind/logs`.
- The default JWT secret is `/srv/nethermind/keystore/jwt-secret`.

Paths you set as absolute, or starting with `./` or `../`, stay unchanged. `--db-dir` overrides the database location. Pass an absolute path to `--data-dir`: a plain relative path such as `data` resolves under the Nethermind executable directory, not the working directory.

:::note Deprecated aliases
Some command-line aliases are deprecated in 2.3.0 and print a warning when used. Use the primary names instead:

| Deprecated alias               | Use instead       |
| ------------------------------ | ----------------- |
| `--baseDbPath`, `-d`           | `--db-dir`        |
| `--configsDirectory`, `-cd`    | `--configs-dir`   |
| `--loggerConfigSource`, `-lcs` | `--logger-config` |
| `--pluginsDirectory`, `-pd`    | `--plugins-dir`   |

For example, `--baseDbPath` prints `--baseDbPath option is deprecated. Use --db-dir instead.`
:::

Unknown or misspelled options stop Nethermind with exit code 106. For example, `--JsonRpc.Enabeld true` prints `Unrecognized option '--JsonRpc.Enabeld'.`

## Next steps

- [Running a node](running-node/running-node.md)
- [Consensus clients](running-node/consensus-clients.md)
- [Command-line options](../fundamentals/command-line.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: GLANCE-0001, NEW-W1GetStarted-0005, OPS-0033, OPS-0027, OPS-0028, OPS-0029, NEW-W1GetStarted-0004, OPS-0030, OPS-0031, OPS-0032, OPS-0034, OPS-0025, NEW-W1GetStarted-0002, NEW-W1GetStarted-0001, OPS-0026, NEW-W1GetStarted-0003, CFG-0526, CFG-0523, CLI-0329, OPS-0019, OPS-0020, OPS-0021, OPS-0022, OPS-0023, OPS-0008, OPS-0010, OPS-0006, OPS-0011, OPS-0007, OPS-0009, OPS-0013, NEW-W1GetStarted-0011, OPS-0012, OPS-0014, OPS-0036, OPS-0039, OPS-0040, CLI-0415, CLI-0406, CLI-0407, NEW-W1GetStarted-0006, OPS-0048, NEW-W1GetStarted-0009, OPS-0051, OPS-0052, OPS-0047, OPS-0126, CFG-0186, OPS-0136, CLI-0817, OPS-0137, OPS-0138, exec:s1-deprecated-baseDbPath.txt, exec:s1-failfast-unknown-key.txt, exec:s1-failfast-misspelled-key.txt, exec:s1-hub-tags.txt, exec:rpc-examples/page-bugs.md -->
