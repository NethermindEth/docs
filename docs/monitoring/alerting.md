---
title: Alerting
description: Add Prometheus alerting rules for a Nethermind 2.3.0 node, covering node down, a stalled head, peers, newPayload time, JSON-RPC errors and disk space.
sidebar_position: 2
---

This guide adds Prometheus alerting rules for a Nethermind 2.3.0 node. You download a rules file, load it into Prometheus, and adjust the thresholds.

:::info Before you begin

- Expose the metrics endpoint and collect it with Prometheus. The rules assume a scrape job named `nethermind`; if you use the metrics-infrastructure stack from [Grafana and Prometheus](metrics/grafana-and-prometheus.md), see [With the metrics-infrastructure stack](#with-the-metrics-infrastructure-stack).
- Route alerts somewhere with [Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/). Alertmanager is not part of Nethermind or the metrics-infrastructure stack.

:::

## Enable the metrics endpoint

Metrics are off by default. Start Nethermind with both settings:

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --Metrics.Enabled true \
  --Metrics.ExposePort 8008
```

Prometheus then scrapes `http://<node>:8008/metrics`. The rules below match the scrape job from the Grafana guide:

```yaml
scrape_configs:
  - job_name: nethermind
    static_configs:
      - targets: ['localhost:8008']
```

## Load the rules

Download [`nethermind-alerts.yml`](pathname:///monitoring/nethermind-alerts.yml) next to your Prometheus configuration and reference it:

```yaml
rule_files:
  - nethermind-alerts.yml
```

Check the file before you reload Prometheus:

```bash
promtool check rules nethermind-alerts.yml
```

The shipped file passes this check with 8 rules.

:::warning
Every threshold and `for` duration in the file is an example. Tune them for your network, hardware and workload.
:::

### With the metrics-infrastructure stack

In the [metrics-infrastructure](https://github.com/NethermindEth/metrics-infrastructure) stack, Grafana Alloy scrapes the node and remote-writes the samples to Prometheus. Prometheus has no scrape job of its own there, so adjust the rules and load them like this:

1. Change the job matcher. Alloy labels the series with its component name, so in `NethermindDown` replace `up{job="nethermind"}` with `up{job="prometheus.scrape.nethermind_metrics"}`.
2. Copy `nethermind-alerts.yml` into the repository's `prometheus/` directory, which the compose file mounts at `/etc/prometheus/`.
3. Add a `rule_files` section to `prometheus/prometheus.yml` that lists `/etc/prometheus/nethermind-alerts.yml`. The shipped file has no `rule_files` section.
4. Reload Prometheus. The stack starts it with `--web.enable-lifecycle`:

   ```bash
   curl -X POST http://localhost:9090/-/reload
   ```

The `up` series reaches Prometheus through Alloy. If Alloy itself stops, no samples arrive and `NethermindDown` stays silent.

The stack ships no Alertmanager. Add one and point Prometheus at it with an `alerting` section in `prometheus/prometheus.yml`; see the [Alertmanager documentation](https://prometheus.io/docs/alerting/latest/configuration/).

## Rules from Nethermind metrics

The `nethermind` group uses only metrics that Nethermind 2.3.0 exports. Metric names come from the [metrics reference](metrics/metrics.md).

| Alert                         | Expression                                                                 | Fires when                                                 |
| ----------------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `NethermindDown`              | `up{job="nethermind"} == 0` for 2m                                         | Prometheus cannot scrape the metrics endpoint.             |
| `NethermindHeadNotAdvancing`  | `changes(ethereum_blockchain_height[10m]) == 0` for 5m                     | No new block has been processed for 15 minutes.            |
| `NethermindNoPeers`           | `ethereum_peer_count == 0` for 5m                                          | The node has no connected peers.                           |
| `NethermindLowPeers`          | `ethereum_peer_count < 5` for 15m                                          | The peer count stays low.                                  |
| `NethermindSlowNewPayload`    | `avg_over_time(nethermind_new_payload_execution_time[10m]) > 1000` for 10m | The scraped last-call durations average more than 1000 ms. |
| `NethermindJsonRpcErrorRatio` | errors / (errors + successes) over 5m `> 0.05` for 10m                     | More than 5% of JSON-RPC requests fail.                    |

What the metrics measure:

- `up` is set by Prometheus itself for each scrape target. It is 0 when the node is stopped, has crashed, or the port is blocked.
- `ethereum_blockchain_height` is the number of the latest processed block. It only moves when Nethermind processes blocks, so `NethermindHeadNotAdvancing` also fires while the node downloads state during initial sync. Silence it until the first sync completes.
- `ethereum_peer_count` is the number of active peers, including outbound peers that are still connecting. `ethereum_peer_limit` holds the configured maximum if you prefer a relative threshold.
- `nethermind_new_payload_execution_time` is the time in milliseconds of the most recent `engine_newPayload` call. It excludes waiting for the Engine API lock and does not wait for the block's own commit. Commit work that overlaps the call is not subtracted, and the time can include waiting for a parent block, or an earlier copy of the same block, to commit. Each scrape sees only the latest value, so calls between scrapes are missed and the last value stays until the next call. `avg_over_time` averages those samples; it is not a per-call latency average.
- `nethermind_json_rpc_errors` and `nethermind_json_rpc_successes` count requests since start. Nethermind exports them as gauges, but they only grow while the process runs, so `rate()` works on them.

## Rules from external exporters

The `nethermind-external` group needs exporters that are not part of Nethermind. Delete the group if you don't run them.

### Disk space

Nethermind 2.3.0 has no Prometheus metric for free disk space. `NethermindDataDiskLow` uses `node_filesystem_avail_bytes` and `node_filesystem_size_bytes` from the Prometheus [node_exporter](https://github.com/prometheus/node_exporter), scraped as job `node`. Change `mountpoint="/data"` to the filesystem that holds your data directory.

Nethermind also checks disk space itself. Below `HealthChecks.LowStorageSpaceWarningThreshold` percent free (5 by default), the health check reports `LowDiskSpace`. See [Health check](health-check.md#storage-space).

### Health endpoint

`NethermindUnhealthy` uses the Prometheus [blackbox_exporter](https://github.com/prometheus/blackbox_exporter) to probe `/health` on the JSON-RPC port. Turn the endpoint on with `--HealthChecks.Enabled true` and keep `Health` in [`JsonRpc.EnabledModules`](../fundamentals/configuration.md#jsonrpc-enabledmodules). An unhealthy node answers `503 Service Unavailable`, which fails the probe. After the merge, the node is unhealthy when it has no peers, the consensus client stopped calling the Engine API, sync is degraded, or disk space is low.

With the [built-in beacon node](../get-started/running-node/built-in-beacon-node.md), the in-process `engine_newPayload` and `engine_forkchoiceUpdated` calls go through the same Engine API handlers as external calls and reset the same timer. The health check does not report `ClUnavailable` while the built-in driver keeps calling them.

A minimal blackbox scrape job, assuming the exporter's default `http_2xx` module:

```yaml
scrape_configs:
  - job_name: nethermind-health
    metrics_path: /probe
    params:
      module: [http_2xx]
    static_configs:
      - targets: ['http://localhost:8545/health']
    relabel_configs:
      - source_labels: [__address__]
        target_label: __param_target
      - source_labels: [__param_target]
        target_label: instance
      - target_label: __address__
        replacement: localhost:9115
```

When the alert fires, read the `Errors` list in the `/health` response. See [Health check](health-check.md#read-the-response).

## Next steps

- Build dashboards on the same metrics: [Grafana and Prometheus](metrics/grafana-and-prometheus.md).
- Find more metrics to alert on: [Metrics](metrics/metrics.md).

_Last verified: Nethermind 2.3.0_

<!-- facts: MET-0001, MET-0002, MET-0017, MET-0037, MET-0047, MET-0048, MET-0141, MET-0337, MET-0338, MET-0292, MET-0277, MET-0278, NEW-W2Engine-0008, CFG-0151, CFG-0154, CFG-0211, OPS-0076, OPS-0079, NEW-W1DevMonitoring-0014, NEW-W1DevMonitoring-0019, NEW-W1DevMonitoring-0020, NEW-W1DevMonitoring-0021, NEW-W1DevMonitoring-0022, NEW-W1DevMonitoring-0024, NEW-W1DevMonitoring-0025, NEW-W6Ops-0001, NEW-W6Ops-0002, NEW-W6Ops-0003, NEW-W6Ops-0004, NEW-W6Ops-0022, NEW-W6Ops-0023, NEW-W6Ops-0024, exec:alerting-promtool.txt -->
