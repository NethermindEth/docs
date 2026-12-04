---
title: JSON-RPC problems
description: Diagnose Nethermind RPC connection failures, Engine JWT authentication, missing modules, validator HTTP 501 responses, and concurrency errors.
sidebar_position: 5
---

## Connection fails

Check the exact URL and transport your application uses, then compare them with the effective configuration.
`JsonRpc.Enabled` defaults to `false`, but most shipped network presets enable it, including `mainnet`, `sepolia`, `hoodi`, `gnosis`, and `chiado`. Check your preset and overrides rather than relying on the configuration default.
The default host is `127.0.0.1`, and the ordinary HTTP port defaults to `8545`.

For containers or separate hosts, verify the bind address, published port, and the caller's route before changing RPC modules.
Follow the [JSON-RPC server guide](../interacting/json-rpc-server.md) and keep the [security guidance](../fundamentals/security.md) in view when widening access.

## Engine module wasn't configured

The startup error `Engine module wasn't configured on any port or on the IPC socket` uses exit code `100`.
Restore a URL whose module list contains `Engine`, or an Engine-enabled IPC socket, as described in the [consensus-client guide](../get-started/running-node/consensus-clients.md).

The `mainnet` preset configures its Engine endpoint at `http://localhost:8551`.
The default dedicated `JsonRpc.EnginePort` value is `null`, so do not assume every preset uses a dedicated Engine port.

## Engine authentication fails

Use the same secret in Nethermind and the external consensus client.
Set the file path explicitly with `JsonRpc.JwtSecretFile`, and check that the service account can read it.
The file must contain a 32-byte secret encoded as 64 hexadecimal characters, optionally prefixed with `0x`.

If the file is missing or empty, Nethermind generates a random 32-byte secret, creates the directory, writes the secret as hexadecimal text, and logs a warning. On Unix, a newly created file gets mode `0600`; an existing empty file keeps its permissions. Restrict an existing secret file to owner read/write before restarting. If writing fails, Nethermind logs an error and rethrows.
A newly generated file will not match a different secret already mounted into the consensus client.
Check both sides after moving directories or recreating container volumes.

Check the system clocks too: JWT `iat` must fall within ±60 seconds of Nethermind's clock. If the token includes `exp`, Nethermind also rejects it once the node's time reaches that expiry.
Do not disable authentication as a workaround for a secret or clock mismatch.

## Method not found or must be authenticated

| Error                                                 | Meaning                                                             | Action                                                     |
| ----------------------------------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------- |
| `-32601` for an existing method                       | Its module may not be enabled on this URL                           | Check this endpoint's module list and the method reference |
| `-32600` with `The method '…' must be authenticated.` | The method requires an authenticated endpoint                       | Use the intended authenticated endpoint                    |
| HTTP `501` on `/eth/v1/validator/*`                   | The built-in beacon node does not perform validator duties in 2.3.0 | Use an external consensus client and validator client      |

Nethermind checks the enabled-module list of the URL that receives the request.
Changing `JsonRpc.EnabledModules` does not replace a separately configured URL's own list.
For a feature-specific method, also check the feature's enablement instructions and the [RPC references](../interacting/json-rpc-server.md).

## Too many requests or Timeout

`-32005` with `Too many requests` indicates an RPC concurrency limit.
`-32017` with `Timeout` means the request timed out while waiting for a pooled RPC module instance or a per-method concurrency slot.
Reduce concurrent work and inspect RPC load before raising limits; compare the request pattern with the [configuration reference](../fundamentals/configuration.md).

For a report, save the method, sanitized parameters, endpoint, concurrency, returned error, and surrounding server logs.
Do not include the JWT secret or authorization header.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0035, OPS-0036, OPS-0037, OPS-0040, OPS-0043, OPS-0048, OPS-0049, OPS-0052, OPS-0053, OPS-0054, RPC-0612, RPC-0703, RPC-0736, RPC-0737, RPC-0741, RPC-0742, RPC-0743, BCN-0104, NEW-W1OpsValidators-0019, NEW-W3Interacting-0038, NEW-W3Interacting-0067, NEW-W1Fundamentals-0031 -->
