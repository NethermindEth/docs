---
title: Light client quickstart
description: Start the Nethermind light client with Docker, wait until it is ready, make your first verified RPC calls and connect a wallet.
sidebar_position: 2
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

This guide starts the Nethermind light client 1.0.2 in Docker, checks that it is ready, and sends your first JSON-RPC requests. The light client is a separate program from the Nethermind client; see [Nethermind light client](index.md) for how they differ.

:::info Trust model
The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. `latest` is an optimistic head signed by the sync committee and can be reorganized. `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee. Blocks, receipts and state come from P2P peers and are served only after they verify against these authenticated roots. See [Trust model](trust-model.md).
:::

## Before you start

- Install Docker Engine 28.0.0 or later.
- Make sure the system clock is accurate. The light client judges whether a head is fresh by local time.
- Allow inbound traffic on the P2P ports so that peers can reach you: `30303/tcp`, `30303/udp`, `9050/tcp`, `9050/udp` and `9051/udp`.

## Start the light client

Run one of these commands. Each starts the container in the background, publishes the RPC port on `127.0.0.1` only and keeps the light client data in a named volume. `--restart unless-stopped` starts the container again if the process exits. In a Hoodi test run, the light client exited with an unhandled `HttpRequestException` ("Network is unreachable") when its first checkpoint fetch failed, instead of retrying the fetch.

<Tabs>
<TabItem value="mainnet" label="Mainnet">

Mainnet has no default checkpoint provider. You choose the trust anchor: pass `--checkpoint-url` with a provider you trust, or `--checkpoint` with a finalized beacon block root you obtained yourself. This example uses the provider from the Compose `.env.example` file, which Sigma Prime operates. Without either option, the light client exits with `Mainnet requires --checkpoint or --checkpoint-url; no public EF mainnet checkpoint endpoint is available.`

```bash
docker run -d --name nethermind-lc --restart unless-stopped \
  -p 127.0.0.1:8545:8545 \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9050:9050/tcp -p 9050:9050/udp -p 9051:9051/udp \
  -v nethermind-lc-mainnet:/data \
  nethermindeth/nethermind:light-client-1.0.2 \
  --network mainnet \
  --checkpoint-url https://mainnet.checkpoint.sigp.io
```

To cross-check the provider's root against a second provider on a different host, add `--checkpoint-check-url <url>`. See [Trust model](trust-model.md#checkpoint).

</TabItem>
<TabItem value="hoodi" label="Hoodi">

```bash
docker run -d --name nethermind-lc --restart unless-stopped \
  -p 127.0.0.1:8545:8545 \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9050:9050/tcp -p 9050:9050/udp -p 9051:9051/udp \
  -v nethermind-lc-hoodi:/data \
  nethermindeth/nethermind:light-client-1.0.2 \
  --network hoodi
```

Hoodi uses `https://checkpoint-sync.hoodi.ethpandaops.io` as its default checkpoint provider.

</TabItem>
<TabItem value="sepolia" label="Sepolia">

```bash
docker run -d --name nethermind-lc --restart unless-stopped \
  -p 127.0.0.1:8545:8545 \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9050:9050/tcp -p 9050:9050/udp -p 9051:9051/udp \
  -v nethermind-lc-sepolia:/data \
  nethermindeth/nethermind:light-client-1.0.2 \
  --network sepolia
```

Sepolia uses `https://checkpoint-sync.sepolia.ethpandaops.io` as its default checkpoint provider.

</TabItem>
<TabItem value="gnosis" label="Gnosis">

```bash
docker run -d --name nethermind-lc --restart unless-stopped \
  -p 127.0.0.1:8545:8545 \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9050:9050/tcp -p 9050:9050/udp -p 9051:9051/udp \
  -v nethermind-lc-gnosis:/data \
  nethermindeth/nethermind:light-client-1.0.2 \
  --network gnosis
```

Gnosis uses `https://checkpoint.gnosischain.com` as its default checkpoint provider.

</TabItem>
</Tabs>

Follow the logs with `docker logs -f nethermind-lc`. To stop and remove the container, run `docker stop nethermind-lc && docker rm nethermind-lc`; the data volume is kept.

The image sets `--data-dir /data`, the RPC listener `http://0.0.0.0:8545` and execution P2P port `30303`. The container runs as UID `1654`. Use one data volume per network and do not share a volume between running processes.

:::note Running next to a Nethermind client
A Nethermind client on the same host uses `8545` for JSON-RPC and `30303` for P2P by default, which clashes with these commands. Publish the light client RPC on another host port and move its execution P2P port, for example:

```bash
docker run -d --name nethermind-lc --restart unless-stopped \
  -p 127.0.0.1:8546:8545 \
  -p 30304:30304/tcp -p 30304:30304/udp \
  -p 9050:9050/tcp -p 9050:9050/udp -p 9051:9051/udp \
  -v nethermind-lc-hoodi:/data \
  nethermindeth/nethermind:light-client-1.0.2 \
  --network hoodi \
  --execution-port 30304
```

Then use `http://127.0.0.1:8546` in the requests below. The Compose stack also publishes Grafana on `127.0.0.1:3000`, so stop any other service on that port first.
:::

## Wait until it is ready

Query the status endpoint:

```bash
curl -sS http://127.0.0.1:8545/status | jq '{startupStage, rpcInitialized, latest}'
```

The light client is ready when all three hold:

- `startupStage` is `"running"`.
- `rpcInitialized` is `true`.
- `latest.fresh` is `true`.

`startupStage` moves through `checkpoint`, `beacon`, `bootstrap`, `execution` and `running`. `latest` and `finalized` are `null` until the light client knows those heads. `/status` always returns HTTP `200`, so check the fields, not the status code. For the same reason, a container that Docker reports as healthy is not necessarily ready.

Before RPC initialization, `eth_chainId`, `net_version`, `web3_clientVersion`, `eth_accounts`, `net_listening`, `net_peerCount`, `web3_sha3` and `eth_syncing` are answered locally. Data requests wait for startup within the 90-second request deadline. `eth_sendRawTransaction` and `eth_sendRawTransactionSync` do not wait: they return `-32000` at once until RPC is initialized. Waiting requests also return `-32000` if startup ends in `stopping` or `failed`. The message is `Light client is <stage>; check GET /status…`.

## Make your first calls

Get the chain ID and the latest authenticated block number:

```bash
curl -sS -X POST http://127.0.0.1:8545 \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}'

curl -sS -X POST http://127.0.0.1:8545 \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":2,"method":"eth_blockNumber","params":[]}'
```

On Hoodi, `eth_chainId` returns `{"jsonrpc":"2.0","result":"0x88bb0","id":1}`; `0x88bb0` is 560048.

Read a balance at the finalized head. Replace the address with your own:

```bash
curl -sS -X POST http://127.0.0.1:8545 \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":3,"method":"eth_getBalance","params":["0x0000000000000000000000000000000000000000","finalized"]}'
```

The light client fetches the account from execution peers and checks it against the authenticated state root before it answers. If you omit the block parameter, it uses `latest`. Use `finalized` when you need a result that cannot be reorganized.

Shortly after startup, state and block reads can fail with `-32000` "No execution peer supplied a valid SNAP proof for the selected verified state." or "No execution peer supplied the requested execution header." This is transient: execution peers are still connecting. Wait and retry.

WebSocket clients connect to `ws://127.0.0.1:8545/ws`. See [JSON-RPC API](rpc.md) for every method.

## Connect a wallet

MetaMask and other browser wallet extensions can use the light client as their RPC endpoint. The light client accepts requests from Chrome and Firefox extension origins.

1. Open the wallet's network settings and edit the existing network, for example Ethereum Mainnet.
2. Add `http://127.0.0.1:8545` as an RPC URL and select it.
3. Keep the network's chain ID: `1` for Mainnet, `560048` for Hoodi, `11155111` for Sepolia, `100` for Gnosis (currency symbol `xDAI`).

The light client relays signed transactions from the wallet to execution peers. A returned transaction hash confirms that the light client validated the transaction and queued it for relay. It does not confirm that peers accepted it or that a block included it.

## Run the Compose stack

The Nethermind repository ships a Docker Compose stack with the light client, Prometheus and Grafana. Its files are in `src/Nethermind/Nethermind.LightClient/Deployment` on the `light-client-1.0.2` branch.

```bash
git clone --depth 1 --branch light-client-1.0.2 https://github.com/NethermindEth/nethermind.git
cd nethermind/src/Nethermind/Nethermind.LightClient/Deployment
cp .env.example .env
```

Edit `.env`:

- Set `GRAFANA_ADMIN_PASSWORD`. For example, generate one with `openssl rand -hex 24`.
- Review `LC_NETWORK` (default `mainnet`) and `LC_CHECKPOINT_URL`. `LC_CHECKPOINT_URL` has no default, and `docker compose` refuses to start without it. The example value is `https://mainnet.checkpoint.sigp.io`; set a provider you trust for the selected network.

Start the stack and follow the light client logs:

```bash
docker compose pull
docker compose up -d
docker compose logs -f light-client
```

The stack publishes RPC on `127.0.0.1:8545` and Grafana on `127.0.0.1:3000`. Open `http://127.0.0.1:3000`, sign in as `admin` with the password from `.env`, then open **Nethermind → Light Client** (`/d/nethermind-light-client`). In a Hoodi test run of the 1.0.2 stack, the dashboard loaded with 19 panels. Prometheus scrapes `light-client:8545/metrics` every 15 seconds. See [Operations](operations.md) for the full deployment details.

## Next steps

- [Trust model](trust-model.md): what `latest` and `finalized` mean here.
- [Hosted accounts and send policy](hosted-accounts-and-send-policy.md): keep selected accounts in memory and guard transaction submission.
- [Operations](operations.md): options, ports, metrics and upgrades.

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0001, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, NEW-W2LightClient-0001, NEW-W2LightClient-0002, LC-0171, NEW-W2LightClient-0003, LC-0058, LC-0059, LC-0008, LC-0159, LC-0157, LC-0041, LC-0042, LC-0043, LC-0161, NEW-W2LightClient-0023, LC-0002, LC-0046, LC-0051, LC-0038, LC-0039, LC-0040, LC-0015, LC-0013, LC-0016, LC-0006, LC-0009, NEW-W2LightClient-0034, LC-0115, LC-0116, LC-0117, LC-0120, NEW-W2LightClient-0021, NEW-W2LightClient-0022, LC-0139, LC-0012, LC-0022, LC-0093, NEW-W2LightClient-0005, LC-0066, LC-0102, LC-0112, LC-0113, NEW-W2LightClient-0020, NET-0145, NET-0085, NET-0245, NET-0073, NEW-W2LightClient-0012, LC-0155, NEW-W2LightClient-0015, NEW-W2LightClient-0032, LC-0160, LC-0158, NEW-W2LightClient-0033, LC-0165, LC-0166, LC-0094, LC-0075, exec:s3-run-cmd.txt, exec:s3-status-poll.txt, exec:s3-rpc.txt, NEW-W2LightClient-0044, NEW-W2LightClient-0037, exec:s3-mainnet-no-checkpoint.txt, exec:s3-rpc-retry.txt, exec:s4-compose-checks.txt, CFG-0359, CFG-0342, CFG-0249, LC-0030, LC-0036, NEW-W2LightClient-0027, exec:lc-first-start-crash.txt -->
