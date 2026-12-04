---
title: Operating the light client
description: Options, ports, data directory, /status, health checks, metrics, resource bounds, Compose deployment and upgrades for the Nethermind light client.
sidebar_position: 6
---

This page is the reference for running the Nethermind light client 1.0.2: its options, ports, files, status and metrics endpoints, and how to deploy and upgrade it.

:::info Trust model
The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. `latest` is an optimistic head signed by the sync committee and can be reorganized. `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee. Blocks, receipts and state come from P2P peers and are served only after they verify against these authenticated roots. See [Trust model](trust-model.md).
:::

## Command-line options

The light client accepts 15 options. The Docker image sets some of them through environment variables; those image values are listed separately.

| Option                   | Default                                                                    | Docker image value                       | Description                                                                                                              |
| ------------------------ | -------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--network`              | `mainnet`                                                                  |                                          | `mainnet`, `hoodi`, `sepolia` or `gnosis`.                                                                               |
| `--checkpoint`           | None                                                                       |                                          | A trusted finalized beacon block root. Takes precedence over `--checkpoint-url`.                                         |
| `--checkpoint-url`       | Network default (none on Mainnet)                                          |                                          | HTTPS Beacon API that supplies the checkpoint.                                                                           |
| `--checkpoint-check-url` | None                                                                       |                                          | Second HTTPS Beacon API, on a different host, that must confirm the checkpoint.                                          |
| `--urls`                 | `http://127.0.0.1:8545`                                                    | `http://0.0.0.0:8545`                    | RPC listener address.                                                                                                    |
| `--AllowedHosts`         | `localhost;*.localhost`                                                    | `localhost;127.0.0.1;[::1];light-client` | Host names the RPC listener accepts, separated by `;`.                                                                   |
| `--data-dir`             | `src/Nethermind/artifacts/lightclient` (relative to the working directory) | `/data`                                  | Data directory.                                                                                                          |
| `--beacon-port`          | `9050`                                                                     | `9050`                                   | Beacon P2P TCP port. Beacon discovery uses the same port number over UDP.                                                |
| `--beacon-quic-port`     | `9051`                                                                     | `9051`                                   | Beacon QUIC port. `0` disables QUIC.                                                                                     |
| `--execution-port`       | `30307`                                                                    | `30303`                                  | Execution P2P port.                                                                                                      |
| `--host-accounts`        | None                                                                       |                                          | Accounts whose complete state is kept in RAM. See [Hosted accounts](hosted-accounts-and-send-policy.md#hosted-accounts). |
| `--send-policy-rules`    | None                                                                       |                                          | SendPolicy rule file checked on submission. See [Send policy](hosted-accounts-and-send-policy.md#send-policy).           |
| `--log-level`            | `Info`                                                                     |                                          | `Trace`, `Debug`, `Info`, `Warn`, `Error` or `Fatal`.                                                                    |
| `--health-check`         |                                                                            |                                          | Runs the health check and exits. Only when it is the sole argument.                                                      |
| `--help`, `-h`           |                                                                            |                                          | Prints the help text and exits. Recognized anywhere in the argument list.                                                |

Ports must be between 1 and 65535 (QUIC also accepts `0`). The beacon and execution ports must differ, and an enabled QUIC port must differ from both.

The light client reads options from these sources, later ones overriding earlier ones: `ASPNETCORE_`-prefixed environment variables, `DOTNET_`-prefixed environment variables, `appsettings.json`, `appsettings.{Environment}.json`, unprefixed environment variables, and command-line arguments.

## Ports

| Port                                   | Protocol    | Purpose                                                       | Expose                                             |
| -------------------------------------- | ----------- | ------------------------------------------------------------- | -------------------------------------------------- |
| `8545`                                 | TCP         | JSON-RPC (`POST /`), WebSocket (`/ws`), `/status`, `/metrics` | Loopback only. The listener has no authentication. |
| `9050`                                 | TCP and UDP | Beacon P2P and discovery                                      | Public                                             |
| `9051`                                 | UDP         | Beacon QUIC                                                   | Public                                             |
| `30303` in the image, `30307` natively | TCP and UDP | Execution P2P and discovery                                   | Public                                             |

The image declares `8545/tcp`, `30303/tcp`, `30303/udp`, `9050/tcp`, `9050/udp` and `9051/udp`.

## Data directory

| Path under `--data-dir`     | Contents                                          |
| --------------------------- | ------------------------------------------------- |
| `<network>-checkpoint.json` | Where the checkpoint came from.                   |
| `<network>-*.chain`         | Consensus journal.                                |
| `cl/<chain-id>/network`     | Beacon P2P identity and ENR sequence (RocksDB).   |
| `cl/<chain-id>/discovery`   | Known beacon peers.                               |
| `el/<network>/discovery`    | Known execution peers.                            |
| `el/<network>/log-history`  | Finalized headers used for log queries (RocksDB). |
| `node.key.plain`            | Execution P2P identity.                           |

Hosted account snapshots and proof caches stay in RAM and are not saved.

- In Docker, the volume must be writable by UID `1654`. If the directory is not writable, the light client prints "Cannot write light-client data directory …" with a hint to check ownership and write permissions, and exits with code `1` before the host starts.
- Do not share one data volume between running processes.
- To start from a different checkpoint provider, pass an explicit `--checkpoint` or use a new `--data-dir`. See [Trust model: saved checkpoint](trust-model.md#saved-checkpoint).

## Status endpoint

`GET /status` returns a JSON object and always responds with HTTP `200`. Read the fields to judge readiness.

| Field                 | Meaning                                                                                                                                                                                                                       |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `startupStage`        | `checkpoint`, `beacon`, `bootstrap`, `execution`, `running`, `stopping` or `failed`.                                                                                                                                          |
| `rpcInitialized`      | `true` once RPC is initialized. It becomes `true` together with `running`, as soon as the light client has an authenticated finalized execution head. It does not wait for a fresh `latest` head, hosted accounts or history. |
| `latest`, `finalized` | `beaconSlot`, `blockNumber`, `blockHash` and `fresh`, or `null` while the head is unknown.                                                                                                                                    |
| `hostedAccounts`      | One entry per hosted account. See [Hosted accounts](hosted-accounts-and-send-policy.md#monitor-hosted-accounts).                                                                                                              |
| `history`             | `firstVerifiedBlock`, `lastVerifiedBlock`, `targetFirstBlock`, `targetLastBlock`, `isBackfilling` and `error`.                                                                                                                |

The light client is ready to answer `latest` requests when `startupStage` is `running`, `rpcInitialized` is `true` and `latest.fresh` is `true` (the head is at most 120 seconds old). This output comes from a Hoodi test run of the 1.0.2 image:

```json
{
  "startupStage": "running",
  "rpcInitialized": true,
  "latest": {
    "beaconSlot": 4512133,
    "blockNumber": 4143488,
    "blockHash": "0x3f353697ee35389f6d6e22b02862ffad3b44831ac8ddce06af5cc062b937797d",
    "fresh": true
  },
  "finalized": {
    "beaconSlot": 4512064,
    "blockNumber": 4143423,
    "blockHash": "0x05d3f0250a455cd77104e29a27d339063da12e19a1aceb9f11f4b529cbe3b874",
    "fresh": true
  },
  "hostedAccounts": [],
  "history": {
    "firstVerifiedBlock": null,
    "lastVerifiedBlock": null,
    "targetFirstBlock": null,
    "targetLastBlock": null,
    "isBackfilling": false,
    "error": null
  }
}
```

## Health check

The image's Docker `HEALTHCHECK` runs `./Nethermind.LightClient --health-check` every 30 seconds, with a 5-second timeout, a 30-second start period and 3 retries. The check sends `GET http://127.0.0.1:8545/status` with a 4-second timeout and exits `0` on any `2xx` response, otherwise `1`.

Two consequences follow:

- Because `/status` always returns `200` while the process serves HTTP, a healthy container is not necessarily ready. Use the `/status` fields or the `nethermind_light_client_ready` metric for readiness.
- The check always calls `127.0.0.1:8545`. If you change `--urls` to another port, the built-in health check fails.

## Metrics

`GET /metrics` serves Prometheus metrics. Light client metric names start with `nethermind_light_client_`. The endpoint also exports .NET process metrics such as `process_cpu_seconds_total` and `process_working_set_bytes`, which the Compose dashboard uses. Every series carries a `network` label.

| Metric                                         | Labels                                                                                      | Meaning                                                                                                                                        |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `nethermind_light_client_ready`                |                                                                                             | `1` when `startupStage` is `running`, RPC is initialized and `latest` is fresh.                                                                |
| `nethermind_light_client_initialized`          |                                                                                             | `1` when RPC initialization completed and the client is running.                                                                               |
| `nethermind_light_client_startup_stage`        | `stage` (`checkpoint`, `beacon`, `bootstrap`, `execution`, `running`, `stopping`, `failed`) | `1` for the current stage.                                                                                                                     |
| `nethermind_light_client_head_block_number`    | `head` (`latest`, `finalized`)                                                              | Last authenticated execution block number.                                                                                                     |
| `nethermind_light_client_head_beacon_slot`     | `head`                                                                                      | Last authenticated beacon slot.                                                                                                                |
| `nethermind_light_client_head_available`       | `head`                                                                                      | `1` when the head is known.                                                                                                                    |
| `nethermind_light_client_head_fresh`           | `head`                                                                                      | `1` when the head passes its freshness rule.                                                                                                   |
| `nethermind_light_client_hosted_accounts`      | `state` (`total`, `current`, `failed`)                                                      | Hosted account counts.                                                                                                                         |
| `nethermind_light_client_hosted_storage_slots` |                                                                                             | Nonzero storage slots across hosted accounts.                                                                                                  |
| `nethermind_light_client_peers`                | `layer` (`beacon`, `execution`, `snap`)                                                     | Connected peers.                                                                                                                               |
| `nethermind_light_client_http_requests_total`  | `outcome`                                                                                   | HTTP RPC requests: `completed`, `overloaded`, `too_large`, `parse_error`, `invalid_batch`, `timed_out`, `cancelled`, `failed`, `invalid_body`. |
| `nethermind_light_client_rpc_requests_total`   | `method` (supported methods, or `other`), `outcome` (`ok`, `error`, `cancelled`)            | JSON-RPC items.                                                                                                                                |
| `nethermind_light_client_rpc_duration_seconds` | `method`, `outcome`                                                                         | JSON-RPC item duration histogram, buckets from 0.001 to 90 seconds plus `+Inf`.                                                                |

The light client also logs peer counts every 12 seconds.

## P2P

| Setting                                      | Value                                                                                         |
| -------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Beacon peers                                 | Up to 32                                                                                      |
| Execution peers                              | Up to 32                                                                                      |
| Execution protocols                          | `eth/68` to `eth/72`, `snap/1`, `snap/2`                                                      |
| Execution discovery                          | discv5 on Mainnet, Hoodi and Sepolia; discv4 and discv5 on Gnosis                             |
| Execution DNS discovery tree (except Gnosis) | `enrtree://AKA3AM6LPBYEUDMVNU3BSVQJ5AD45Y7YPOHJLEF6W26QOE4VTUDPE@snap.<network>.ethdisco.net` |
| Serves SNAP to peers                         | No                                                                                            |

State methods need an execution peer that serves SNAP data for the selected state root, and block data methods need a peer that serves the requested header. Until one delivers, they return `-32000` with "No execution peer supplied a valid SNAP proof for the selected verified state." or "No execution peer supplied the requested execution header." This is usually transient. They usually clear once execution and SNAP peers have connected, so wait and retry. Make sure the P2P ports are reachable so that more peers can connect.

## Resource bounds

| Resource                         | Bound                                                     |
| -------------------------------- | --------------------------------------------------------- |
| Proof and payload cache          | 32 MiB per cache                                          |
| Log result cache                 | 32 MiB                                                    |
| Stored beacon peer records       | 512                                                       |
| Consensus journal file           | 128 MiB                                                   |
| Finalized header history on disk | 1 GiB written                                             |
| Historical state requests        | 2 at once; others wait up to 5 seconds, then get `-32000` |
| Hosted accounts                  | No eviction; RAM grows with the accounts you list         |

The process uses workstation garbage collection and a compact Keccak cache.

## Compose deployment

The Compose stack in `src/Nethermind/Nethermind.LightClient/Deployment` (branch `light-client-1.0.2`) runs the project `nethermind-light-client` with three services: `light-client`, `prometheus` and `grafana`. It needs Docker Engine 28.0.0 or later. To start it, see [Quickstart: Run the Compose stack](quickstart.md#run-the-compose-stack).

| Setting                | Value                                                                                                                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.env` variables       | `LC_IMAGE` (default `nethermindeth/nethermind:light-client-1.0.2`), `LC_NETWORK` (default `mainnet`), `LC_CHECKPOINT_URL` (no default; `docker compose` refuses to start without it), `GRAFANA_ADMIN_PASSWORD` (required) |
| Published ports        | RPC `127.0.0.1:8545`, Grafana `127.0.0.1:3000`, P2P `30303/tcp`, `30303/udp`, `9050/tcp`, `9050/udp`, `9051/udp`                                                                                                          |
| Light client hardening | `read_only: true`, `tmpfs: /tmp`, `cap_drop: ALL`, `no-new-privileges:true`                                                                                                                                               |
| Restart and stop       | `restart: unless-stopped`, `stop_grace_period: 1m`                                                                                                                                                                        |
| Prometheus             | `prom/prometheus:v3.13.5` pinned by digest, not published on the host, scrapes `light-client:8545/metrics` every 15 seconds, keeps data for at most 7 days and 1 GB                                                       |
| Grafana                | `grafana/grafana:13.3.0` pinned by digest, at `http://127.0.0.1:3000`, user `admin`, anonymous access and sign-up disabled, dashboard **Nethermind → Light Client** (`/d/nethermind-light-client`, 19 panels)             |

The `.env` password only initializes a new Grafana volume. To change the password of an existing installation, use Grafana's administration interface.

RPC and Grafana bind to loopback on the server, and Prometheus is not published. For private remote access, keep the RPC port closed in the firewall and forward RPC and Grafana over SSH:

```bash
ssh -N -L 8545:127.0.0.1:8545 -L 3000:127.0.0.1:3000 user@your-vps
```

For shared access, put an authenticated TLS reverse proxy in front of RPC instead.

For the Nethermind client's own Prometheus and Grafana setup, see [Grafana and Prometheus](../monitoring/metrics/grafana-and-prometheus.md).

## Upgrades

With Compose, set `LC_IMAGE` in `.env` to the new release tag, then run:

```bash
docker compose pull
docker compose up -d
```

With `docker run`, stop and remove the container (`docker stop nethermind-lc && docker rm nethermind-lc`), then start it again with the new image tag and the same data volume. Check [Release notes](release-notes.md) before you upgrade.

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0196, LC-0197, LC-0198, LC-0199, LC-0200, LC-0201, LC-0202, LC-0203, LC-0204, LC-0205, LC-0206, LC-0207, LC-0208, LC-0209, LC-0210, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, NEW-W2LightClient-0001, NEW-W2LightClient-0002, LC-0023, LC-0024, LC-0043, LC-0041, LC-0046, LC-0051, LC-0026, LC-0013, LC-0033, LC-0014, LC-0034, LC-0032, LC-0015, LC-0027, LC-0148, LC-0028, LC-0029, LC-0030, LC-0016, LC-0035, LC-0025, LC-0022, LC-0021, LC-0031, LC-0036, LC-0103, LC-0102, LC-0115, LC-0121, NEW-W2LightClient-0031, LC-0008, NEW-W2LightClient-0029, LC-0054, LC-0006, LC-0037, NEW-W2LightClient-0034, LC-0055, LC-0139, LC-0116, LC-0117, LC-0118, LC-0119, LC-0120, NEW-W2LightClient-0021, NEW-W2LightClient-0022, LC-0012, NEW-W2LightClient-0018, LC-0122, LC-0123, LC-0124, LC-0125, LC-0126, LC-0127, LC-0128, LC-0129, LC-0130, LC-0131, LC-0132, LC-0133, LC-0134, LC-0135, LC-0136, LC-0137, LC-0138, NEW-W2LightClient-0019, LC-0140, LC-0141, LC-0142, LC-0143, LC-0144, LC-0145, LC-0146, LC-0147, NEW-W2LightClient-0003, NEW-W2LightClient-0044, LC-0149, LC-0150, LC-0151, LC-0152, LC-0153, LC-0154, NEW-W2LightClient-0006, LC-0019, LC-0020, LC-0155, LC-0156, LC-0171, NEW-W2LightClient-0032, LC-0160, LC-0002, LC-0157, LC-0158, LC-0159, LC-0170, NEW-W2LightClient-0027, LC-0162, LC-0163, LC-0164, LC-0165, LC-0166, NEW-W2LightClient-0033, LC-0168, LC-0169, NEW-W2LightClient-0034, NEW-W2LightClient-0028, NEW-W2LightClient-0015, exec:s3-help.txt, exec:s3-inspect.txt, exec:s3-run-cmd.txt, exec:s3-status-poll.txt, exec:s3-rpc.txt, exec:s3-rpc-retry.txt, exec:s3b-rpc-p2p-ports-published.txt, exec:s4-compose-checks.txt, NEW-W2LightClient-0051 -->
