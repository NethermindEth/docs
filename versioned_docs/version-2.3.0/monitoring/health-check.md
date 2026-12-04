---
title: Health check
description: Enable the Nethermind /health endpoint, read its status and error codes, set up webhooks, and configure disk-space and block monitoring.
sidebar_position: 1
---

Nethermind can report whether the node is healthy over HTTP, on the same server as the [JSON-RPC API](../interacting/json-rpc-server.md). Load balancers, container orchestrators and alerting systems can poll it.

## Enable the endpoint

The health check is off by default. Turn it on with [`HealthChecks.Enabled`](../fundamentals/configuration.md#healthchecks-enabled):

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --HealthChecks.Enabled true
```

Then query it:

```bash
curl -i localhost:8545/health
```

:::warning
Nethermind serves `/health` only on JSON-RPC URLs whose module list includes `Health`, and only on their ports. `Health` is in the default [`JsonRpc.EnabledModules`](../fundamentals/configuration.md#jsonrpc-enabledmodules). If you set your own module list, keep `Health` in it, or add a URL with `Health` through [`JsonRpc.AdditionalRpcUrls`](../fundamentals/configuration.md#jsonrpc-additionalrpcurls). Otherwise `/health` is not served.
:::

To serve the check at another path, set [`HealthChecks.Slug`](../fundamentals/configuration.md#healthchecks-slug) (default `/health`):

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --HealthChecks.Enabled true \
  --HealthChecks.Slug /my/custom/endpoint
```

## Read the response

The HTTP status follows the ASP.NET Core defaults: `200 OK` when healthy and `503 Service Unavailable` when unhealthy. The JSON body has one entry, `node-health`. Its `data` holds `IsSyncing` and `Errors`, and its `description` joins the status messages. A healthy response looks like this:

```json title="HTTP 200 OK"
{
  "status": "Healthy",
  "totalDuration": "00:00:00.0006931",
  "entries": {
    "node-health": {
      "data": {
        "IsSyncing": false,
        "Errors": []
      },
      "description": "The node is now fully synced with a network. Peers: 89.",
      "duration": "00:00:00.0003797",
      "status": "Healthy",
      "tags": []
    }
  }
}
```

An unhealthy node lists the reasons in `Errors`:

| Error                 | Meaning                                                                                                                                                                                                           |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NoPeers`             | The node has no peers.                                                                                                                                                                                            |
| `ClUnavailable`       | No `engine_forkchoiceUpdated` or `engine_newPayload` call arrived within [`HealthChecks.MaxIntervalClRequestTime`](../fundamentals/configuration.md#healthchecks-maxintervalclrequesttime) seconds (default 300). |
| `SyncDegraded`        | The node is syncing but has no useful peers.                                                                                                                                                                      |
| `NotProcessingBlocks` | Chains without a terminal total difficulty only: the synced node processed no block within the allowed interval.                                                                                                  |
| `NotProducingBlocks`  | Chains without a terminal total difficulty only: block production is on and no block was produced within the allowed interval.                                                                                    |
| `LowDiskSpace`        | Free space on a monitored drive is below [`HealthChecks.LowStorageSpaceWarningThreshold`](../fundamentals/configuration.md#healthchecks-lowstoragespacewarningthreshold) percent (default 5).                     |

On a proof-of-stake network, the node is healthy when it has at least one peer, the consensus client is calling the Engine API, sync is not degraded, and disk space is above the warning threshold. A node that is still syncing can be healthy.

The same information is available over JSON-RPC as [`health_nodeStatus`](../interacting/json-rpc-ns/health.md) in the `Health` namespace.

## Block processing and production

[`HealthChecks.MaxIntervalWithoutProcessedBlock`](../fundamentals/configuration.md#healthchecks-maxintervalwithoutprocessedblock) and [`HealthChecks.MaxIntervalWithoutProducedBlock`](../fundamentals/configuration.md#healthchecks-maxintervalwithoutproducedblock) set, in seconds, how long the node may go without processing or producing a block. Both default to `null`, in which case Nethermind uses a built-in hint for the chain. These checks apply only to chains without a terminal total difficulty.

## Webhooks {#webhook}

The health check can post to a webhook when the node becomes unhealthy and when it recovers. Webhooks are part of the health checks UI, so you need all three of [`HealthChecks.Enabled`](../fundamentals/configuration.md#healthchecks-enabled), [`HealthChecks.UIEnabled`](../fundamentals/configuration.md#healthchecks-uienabled) and [`HealthChecks.WebhooksEnabled`](../fundamentals/configuration.md#healthchecks-webhooksenabled). If `UIEnabled` is set without `Enabled`, Nethermind logs a warning and registers nothing.

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --HealthChecks.Enabled true \
  --HealthChecks.UIEnabled true \
  --HealthChecks.WebhooksEnabled true \
  --HealthChecks.WebhooksUri https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX \
  --HealthChecks.WebhooksPayload '{"text": "Node is unhealthy"}' \
  --HealthChecks.WebhooksRestorePayload '{"text": "Node is healthy"}'
```

[`HealthChecks.WebhooksPayload`](../fundamentals/configuration.md#healthchecks-webhookspayload) and [`HealthChecks.WebhooksRestorePayload`](../fundamentals/configuration.md#healthchecks-webhooksrestorepayload) set the failure and recovery bodies. Both default to Slack attachment payloads. The defaults contain the `[[DESCRIPTIONS]]` and `[[LIVENESS]]` placeholders. The UI checks the node every [`HealthChecks.PollingInterval`](../fundamentals/configuration.md#healthchecks-pollinginterval) seconds (default 5).

## Disk space {#storage-space}

| Option                                                                                                                            | Default | Effect                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------- |
| [`HealthChecks.LowStorageSpaceWarningThreshold`](../fundamentals/configuration.md#healthchecks-lowstoragespacewarningthreshold)   | `5`     | Below this percentage of free space, the health check reports `LowDiskSpace`. `0` disables it.      |
| [`HealthChecks.LowStorageSpaceShutdownThreshold`](../fundamentals/configuration.md#healthchecks-lowstoragespaceshutdownthreshold) | `1`     | Below this percentage, Nethermind logs an error and shuts down with exit code 104. `0` disables it. |
| [`HealthChecks.LowStorageCheckAwaitOnStartup`](../fundamentals/configuration.md#healthchecks-lowstoragecheckawaitonstartup)       | `false` | Check free space on startup and suspend until enough is available.                                  |

The shutdown log line reads `Free disk space in '<drive>' is below <threshold>% - shutting down...`.

_Last verified: Nethermind 2.3.0_

<!-- facts: CFG-0151, CFG-0152, CFG-0153, CFG-0154, CFG-0155, CFG-0156, CFG-0157, CFG-0158, CFG-0159, CFG-0160, CFG-0161, CFG-0162, CFG-0163, CFG-0164, CFG-0211, CLI-0329, CLI-0337, CLI-0338, CLI-0339, CLI-0340, CLI-0341, CLI-0342, CLI-0001, OPS-0036, OPS-0037, OPS-0136, OPS-0073, OPS-0151, OPS-0163, NEW-W1DevMonitoring-0014, NEW-W1DevMonitoring-0015, NEW-W1DevMonitoring-0018, NEW-W1DevMonitoring-0019, NEW-W1DevMonitoring-0020, NEW-W1DevMonitoring-0021, NEW-W1DevMonitoring-0022, NEW-W1DevMonitoring-0023, NEW-W1DevMonitoring-0024, NEW-W1DevMonitoring-0025, NEW-W1DevMonitoring-0045, NEW-W1DevMonitoring-0046, NEW-W1DevMonitoring-0047 -->
