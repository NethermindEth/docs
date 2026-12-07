---
title: Security
description: Restrict RPC, Engine, beacon, MCP, and metrics listeners, protect keys, and configure trusted reverse proxies.
sidebar_position: 3
---

Keep peer-to-peer networking separate from administrative and application APIs. Open only the interfaces your deployment needs, and restrict their callers at the firewall or reverse proxy.

## Ports and bind addresses

Configuration-level defaults are not always the same as network-preset settings. In particular, `JsonRpc.EnginePort` has no configuration-level default, while the Mainnet preset provides a loopback Engine endpoint on port `8551`.

| Interface           | Port and transport                                                | Bind address or host                                                    | Exposure policy                                                                     |
| ------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Execution P2P       | `30303` TCP, `Network.P2PPort`                                    | `Network.LocalIp`; wildcard by default (see below)                      | Allow peer traffic according to your firewall policy.                               |
| Execution discovery | `30303` UDP, `Network.DiscoveryPort`                              | `Network.LocalIp`; wildcard by default (see below)                      | Allow discovery traffic if used.                                                    |
| JSON-RPC            | `8545` HTTP; WebSockets port also defaults to `8545`              | `JsonRpc.Host=127.0.0.1`                                                | Keep private or place behind an authenticated, rate-limited gateway.                |
| Engine API          | `JsonRpc.EnginePort` unset by default; Mainnet preset uses `8551` | `JsonRpc.EngineHost=127.0.0.1`; Mainnet additional URL uses `localhost` | Never expose publicly; restrict to the consensus client and use JWT authentication. |
| Built-in beacon P2P | `9060` TCP and UDP                                                | TCP listens on `0.0.0.0`; discovery has a separate UDP listener         | Allow peer traffic only if you enable the built-in beacon node.                     |
| Beacon API          | `5052` HTTP only when enabled                                     | `BeaconApi.Host=127.0.0.1`                                              | Disabled by default; requires `BeaconChain.Enabled` as well as `BeaconApi.Enabled`. |
| MCP                 | `8555` HTTP when enabled                                          | `Mcp.Host=127.0.0.1`                                                    | Disabled by default; keep local unless you configure remote-mode security.          |
| Metrics             | No default exposed port                                           | `Metrics.ExposeHost=+`                                                  | Disabled by default; set an explicit host and port and restrict scraping access.    |

With `Network.LocalIp` unset, execution listeners try the dual-stack wildcard `::` when the OS supports IPv6 and is not macOS. On bind failure, RLPx retries with the IPv4 wildcard `0.0.0.0`; macOS uses IPv4. Set `Network.LocalIp=0.0.0.0` for IPv4-only, `::` for the dual-stack wildcard, or a specific address to restrict the listener to that address and family.

The Beacon API is a separate listener with no authentication, including no Engine JWT authentication. When bound to loopback, it rejects non-loopback Host headers with HTTP `400` and cross-origin browser requests with HTTP `403`. Do not assume Engine authentication protects it.

For container deployments, distinguish the application's bind address from the host's published address. Review both before exposing a service.

## JSON-RPC namespaces

Enable only the namespaces you need. Keep administrative operations on restricted endpoints and do not offer unrestricted debugging or tracing to untrusted callers. Use the [JSON-RPC server guide](../interacting/json-rpc-server.md) to configure endpoint-specific namespaces.

Avoid development wallets on public networks. The [local development preset](../developers/local-dev-node.md) deliberately enables an unsecured wallet with known keys.

## Reverse proxies

[`JsonRpc.TrustedProxyNetworks`](./configuration.md#jsonrpc-trustedproxynetworks) exists in 2.3.0 and defaults to an empty array. It identifies IPv4 CIDR ranges of proxies whose `X-Forwarded-For` headers can supply client addresses for HTTP JSON-RPC unsent-response limits. Loopback proxies are always trusted.

For a trusted proxy, Nethermind uses the right-most address in the header that is not itself trusted. The proxy must append its caller's address, including when it connects over loopback. Passing an unmodified caller-supplied header or using a TCP tunnel does not provide a reliable client address.

Without a usable header, Nethermind uses the proxy address. Do not treat this setting as authentication or a firewall allow-list. Trust only proxies you control.

## Protect keys and transaction signing

Nethermind generates `node.key.plain` inside `KeyStore.KeyStoreDirectory` when `KeyStore.TestNodeKey` is unset, no usable `KeyStore.EnodeAccount` key loads, and `KeyStore.EnodeKeyFile` is unset. The default directory is `keystore` next to the executable, or under `--data-dir` when set. Restrict access to the data and keystore directories; do not publish them in logs or support bundles.

Protect the Engine JWT secret and share it only with the consensus client. If the file is missing or empty, Nethermind generates a random 32-byte secret. Newly created files receive owner-only permissions on Unix; an existing file retains its permissions, so restrict its permissions yourself before starting the node.

For deployments that let applications sign or send transactions, review [SendPolicy](../ai/send-policy.md) rather than relying only on network isolation. For MCP access controls, see [Node MCP](../ai/node-mcp.md).

## Deployment checklist

- Run the process as an unprivileged account. The chiseled image uses `USER app`.
- Keep the Engine API, Beacon API, metrics, and administrative RPC off public interfaces unless you have explicitly designed and restricted that exposure.
- Limit public RPC workloads at a gateway and enable only the methods your application needs.
- Check the effective preset and all overridden hosts before opening firewall ports.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0007, OPS-0035, OPS-0036, OPS-0037, OPS-0038, OPS-0039, OPS-0040, OPS-0044, OPS-0045, OPS-0048, OPS-0052, OPS-0056, OPS-0057, OPS-0058, BCN-0006, BCN-0007, BCN-0021, BCN-0022, BCN-0023, BCN-0088, BCN-0089, BCN-0090, BCN-0107, MCP-0028, MCP-0030, MCP-0032, MCP-0110, CFG-0264, NEW-W1Fundamentals-0001, NEW-W1Fundamentals-0011, NEW-W1Fundamentals-0013, NEW-W1Fundamentals-0024, NEW-W1Fundamentals-0025, NEW-W1Fundamentals-0031 -->
