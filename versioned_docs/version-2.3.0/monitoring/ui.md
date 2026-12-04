---
title: User interface
description: Open the built-in Nethermind node UI, which is served alongside the health check on Health-enabled JSON-RPC ports.
sidebar_position: 2
---

Nethermind includes a web UI for watching a running node. It is built into the executable and needs no separate install.

![Nethermind UI](/images/ui.png)

## Enable the UI

The UI is served together with the [health check](./health-check.md). Both are off by default. Turn them on with [`HealthChecks.Enabled`](../fundamentals/configuration.md#healthchecks-enabled):

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --HealthChecks.Enabled true
```

Then open `http://localhost:8545/` in a browser. The page updates from a server-sent event feed at `/data/events` on the same port.

Nethermind serves the UI only on JSON-RPC URLs whose module list includes `Health`, and only on their ports. With the default settings, that is the JSON-RPC server at `127.0.0.1:8545`. If you set your own [`JsonRpc.EnabledModules`](../fundamentals/configuration.md#jsonrpc-enabledmodules) list, keep `Health` in it.

## Serve the UI on another address

To reach the UI from another machine without exposing the main JSON-RPC server, add a URL that enables only the `Health` module with [`JsonRpc.AdditionalRpcUrls`](../fundamentals/configuration.md#jsonrpc-additionalrpcurls):

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --HealthChecks.Enabled true \
  --JsonRpc.AdditionalRpcUrls "http://203.0.113.5:8080|http|health"
```

This URL also serves `/health` and the `health_nodeStatus` method. Restrict access to it with a firewall.

:::note
[`HealthChecks.UIEnabled`](../fundamentals/configuration.md#healthchecks-uienabled) controls a different page: the health checks UI used for [webhooks](./health-check.md#webhook). The node UI described here does not need it.
:::

_Last verified: Nethermind 2.3.0_

<!-- facts: CFG-0151, CFG-0160, CFG-0211, CFG-0198, CLI-0329, CLI-0390, CLI-0001, OPS-0036, OPS-0037, OPS-0048, OPS-0136, NEW-W1DevMonitoring-0014, NEW-W1DevMonitoring-0015, NEW-W1DevMonitoring-0016, NEW-W1DevMonitoring-0017, NEW-W1DevMonitoring-0023 -->
