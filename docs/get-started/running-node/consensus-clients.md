---
title: Consensus clients
sidebar_position: 1
description: Choose between the built-in beacon node and an external consensus client, and connect a consensus client to Nethermind over the Engine API.
---

Nethermind is an execution client. To follow a proof-of-stake chain, it needs consensus-layer input. Nethermind 2.3.0 gives you two ways to get it:

- **Built-in beacon node.** Nethermind follows the beacon chain itself.
- **External consensus client.** A separate consensus client drives Nethermind over the Engine API.

## Choose a consensus source

|                           | Built-in beacon node                                                                 | External consensus client                       |
| ------------------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------- |
| How to turn it on         | `--BeaconChain.Enabled true` (off by default)                                        | Run the client and point it at the Engine API   |
| Networks                  | Mainnet, Sepolia, Hoodi, Gnosis, Chiado                                              | Any network the client supports                 |
| Validator duties          | Not supported                                                                        | Through the consensus client's validator client |
| Engine API and JWT secret | No JWT for internal calls; keep the preset's Engine endpoint, which startup requires | Required                                        |
| Extra processes           | None                                                                                 | One consensus client                            |

Use an external consensus client if you run validators. The built-in beacon node performs no attesting or proposing duties, and it returns HTTP 501 for every `/eth/v1/validator/*` request.

For the built-in option, see [Built-in beacon node](built-in-beacon-node.md). The rest of this page covers external consensus clients.

## Choose a consensus client

Consensus clients you can pair with Nethermind include:

| Client                   | In Nethermind's Assertoor test configuration |
| ------------------------ | :------------------------------------------: |
| [Grandine][grandine]     |                      No                      |
| [Lighthouse][lighthouse] |                     Yes                      |
| [Lodestar][lodestar]     |                     Yes                      |
| [Nimbus][nimbus]         |                     Yes                      |
| [Prysm][prysm]           |                     Yes                      |
| [Teku][teku]             |                     Yes                      |

The Nethermind repository includes a multi-client devnet test that uses Kurtosis to start a local test network and Assertoor to run checks against it. Its configuration pairs Nethermind with Prysm, Lighthouse, Teku, Lodestar, and Nimbus. In 2.3.0 this test runs only when started manually: its automatic run after each master Docker publish is disabled. So the table is not a compatibility guarantee. Grandine is a consensus client type in the [ethereum-package](https://github.com/ethpandaops/ethereum-package) that Kurtosis uses, but it is not in Nethermind's test configuration.

Consider [client diversity](https://ethereum.org/en/developers/docs/nodes-and-clients/client-diversity) when you choose.

## Engine API and JWT secret

The consensus client talks to Nethermind over the Engine API. Requests are authenticated with a JWT secret that both clients share.

### Engine API endpoint

`JsonRpc.EnginePort` has no default value. The presets configure the Engine API themselves:

- The `mainnet` and `sepolia` presets serve it at `http://localhost:8551` through an entry in `JsonRpc.AdditionalRpcUrls`.
- The `hoodi` preset sets `JsonRpc.EnginePort` to `8551`. `JsonRpc.EngineHost` defaults to `127.0.0.1`.
- Most other presets also use port 8551. Some, such as `energyweb`, `linea-mainnet`, and `xdc`, configure no Engine API.

If the consensus client runs on the same machine, point it at `http://localhost:8551`.

If it runs on another host or in another container, set both options:

```bash
--JsonRpc.EngineHost 0.0.0.0 --JsonRpc.EnginePort 8551
```

When `JsonRpc.EnginePort` is set, Nethermind serves the Engine API on `EngineHost:EnginePort`. It skips every whole `JsonRpc.AdditionalRpcUrls` entry that enables the Engine API, such as the preset's `localhost:8551` URL. If `EnginePort` is the same as `JsonRpc.Port`, Nethermind skips the Engine URL and logs a warning.

When the chainspec or `Merge.TerminalTotalDifficulty` sets a terminal total difficulty, Nethermind checks the Engine API configuration at startup. Enabling the built-in beacon node doesn't skip this check. If no JSON-RPC URL enables the Engine module, and no IPC socket (`JsonRpc.IpcUnixDomainSocketPath`) lists it in `JsonRpc.IpcEnabledModules`, Nethermind stops with exit code 100 and this error:

```text
Engine module wasn't configured on any port or on the IPC socket. Nethermind can't work without engine port configured. Verify your RPC configuration, or set JsonRpc.IpcEnabledModules with JsonRpc.IpcUnixDomainSocketPath to serve it over IPC. You can find examples in our docs: https://docs.nethermind.io/interacting/json-rpc-server/#engine-api
```

### JWT secret

Set `--JsonRpc.JwtSecretFile` to keep the shared secret at a stable path. If you don't set it, the default location depends on `--data-dir` (with the default keystore directory, `keystore`):

- **Without `--data-dir`**, Nethermind uses `keystore/jwt-secret` in the working directory if that file exists. Otherwise, it uses or creates `<executable directory>/keystore/jwt-secret`.
- **With an absolute `--data-dir`**, the secret is `<data-dir>/keystore/jwt-secret`. If that file is missing but `keystore/jwt-secret` exists in the working directory, Nethermind moves it to `<data-dir>/keystore/jwt-secret`. If the move fails, Nethermind uses the old path.

In the Docker images, the working directory and the executable directory are both `/nethermind`, so without `--data-dir` the default file is `/nethermind/keystore/jwt-secret`.

If the file is missing or empty, Nethermind generates a random 32-byte secret, creates the directory, and writes the secret as hex. On Unix, a newly created file gets mode `0600` (owner read and write). An existing empty file keeps its current permissions, so restrict it to its owner before you start Nethermind. Nethermind then logs this warning:

```text
The authentication secret file '<full path>' was not found or was empty, so it has been automatically created.
```

If Nethermind can't write the file, it logs an error and raises the exception.

To create the secret yourself, write 64 hex characters, optionally prefixed with `0x`:

```bash
openssl rand -hex 32 > /path/to/jwt.hex
```

Give the same file to the consensus client.

## Run Nethermind with a consensus client

1. Start Nethermind with an explicit JWT secret file:

   ```bash
   nethermind \
     -c mainnet \
     --data-dir /path/to/data \
     --JsonRpc.JwtSecretFile /path/to/jwt.hex
   ```

2. Start your consensus client with these two settings:

   - Execution endpoint: `http://localhost:8551`
   - JWT secret: `/path/to/jwt.hex`

   Each client names these options differently. See its documentation: [Grandine][grandine], [Lighthouse][lighthouse], [Lodestar][lodestar], [Nimbus][nimbus], [Prysm][prysm], [Teku][teku].

3. Check the Nethermind logs for errors.

:::note
If you also set `--BeaconChain.Enabled true`, by default the built-in beacon node stops when an external consensus client sends its first accepted `engine_newPayloadV1`–`V6` or `engine_forkchoiceUpdatedV1`–`V5` call. Other Engine API calls, such as `engine_getPayload` or `engine_exchangeCapabilities`, don't trigger this. The driver and its Beacon API stay off until you restart Nethermind, even if that client disconnects. Nethermind logs:

`External consensus client detected on the engine API - disabling the embedded beacon chain driver until restart`
:::

For more about running a node, see [Running a node](running-node.md).

[grandine]: https://docs.grandine.io
[lighthouse]: https://lighthouse-book.sigmaprime.io
[lodestar]: https://chainsafe.github.io/lodestar
[nimbus]: https://nimbus.guide
[prysm]: https://prysm.offchainlabs.com/docs/
[teku]: https://docs.teku.consensys.com/

_Last verified: Nethermind 2.3.0_

<!-- facts: BCN-0001, GLANCE-0015, CLI-0035, GLANCE-0016, BCN-0086, BCN-0104, BCN-0105, NEW-W2Beacon-0001, NEW-W1GetStarted-0013, OPS-0190, NEW-W1GetStarted-0017, OPS-0185, OPS-0040, OPS-0048, RPC-0702, OPS-0050, OPS-0039, NEW-W1GetStarted-0007, CLI-0406, CLI-0407, NEW-W1GetStarted-0006, RPC-0701, OPS-0055, OPS-0147, RPC-0703, OPS-0043, CLI-0420, OPS-0047, OPS-0051, NEW-W1GetStarted-0009, OPS-0013, OPS-0052, NEW-W1Fundamentals-0031, OPS-0053, OPS-0054, NEW-W1GetStarted-0011, BCN-0020, BCN-0111, BCN-0114, BCN-0116 -->
