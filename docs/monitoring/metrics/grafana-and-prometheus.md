---
title: Grafana and Prometheus
description: Expose Nethermind metrics for Prometheus to scrape, and run the metrics-infrastructure stack with Grafana, Alloy and Loki.
sidebar_position: 0
---

Nethermind publishes [Prometheus](https://prometheus.io) metrics. You can pull them from an HTTP endpoint on the node, or push them to a Prometheus Pushgateway. The pull endpoint is the recommended setup, and it is what the [metrics-infrastructure](https://github.com/NethermindEth/metrics-infrastructure) stack uses. For the list of metrics, see [Metrics](./metrics.md). For .NET runtime counters, see [dotnet-counters](./dotnet-counters.md).

## Expose the metrics endpoint

Metrics are off by default. Two options turn on the endpoint:

- [`Metrics.Enabled`](../../fundamentals/configuration.md#metrics-enabled) turns on metrics collection.
- [`Metrics.ExposePort`](../../fundamentals/configuration.md#metrics-exposeport) sets the port of the HTTP endpoint. It has no default. Without it, Nethermind starts no endpoint.

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --Metrics.Enabled true \
  --Metrics.ExposePort 8008
```

Prometheus scrapes `http://<node>:8008/metrics`. A request to `/` on that port redirects to `/metrics`, and the output is cached for 1 second. [`Metrics.ExposeHost`](../../fundamentals/configuration.md#metrics-exposehost) sets the listen address. The default, `+`, listens on all addresses, so firewall the port if the host is reachable from outside.

A minimal Prometheus scrape configuration:

```yaml title="prometheus.yml"
scrape_configs:
  - job_name: nethermind
    static_configs:
      - targets: ['localhost:8008']
```

With the default `Metrics.InitializeStaticLabels` value of `true`, exported series carry an `Instance` label set from [`Metrics.NodeName`](../../fundamentals/configuration.md#metrics-nodename) (default `Nethermind`; the `mainnet` preset sets `Mainnet`). Give each node a distinct name when one Prometheus scrapes several.

## Run the metrics-infrastructure stack

The [metrics-infrastructure](https://github.com/NethermindEth/metrics-infrastructure) repository has a Docker Compose stack with the Nethermind Grafana dashboard. [Grafana Alloy](https://grafana.com/docs/alloy/latest/) scrapes the node's metrics endpoint and reads its container logs. Prometheus stores the metrics and Loki stores the logs. The stack has no Pushgateway.

| Service    | Port  | Bound to by default |
| ---------- | ----- | ------------------- |
| Prometheus | 9090  | 127.0.0.1           |
| Loki       | 3100  | 127.0.0.1           |
| Alloy      | 12345 | 127.0.0.1           |
| Grafana    | 3000  | 127.0.0.1           |

1. Clone the repository:

   ```bash
   git clone https://github.com/NethermindEth/metrics-infrastructure.git
   cd metrics-infrastructure
   ```

2. Optionally change the Grafana admin credentials in `grafana/config.ini`.
3. Start Nethermind with `--Metrics.Enabled true --Metrics.ExposePort 8008`, as shown above. If Nethermind runs in Docker, also publish the metrics port on the host: add `-p 8008:8008` to `docker run` and append the two options to the Nethermind arguments after the image name. Keep `--init` in the `docker run` command, as in [Installing Nethermind](../../get-started/installing-nethermind.md#docker-container); without it the container can stay a zombie after Nethermind shuts down. Alloy scrapes the port published on the host. The stack maps `host.docker.internal` to the host gateway, so this works on Linux too.
4. Create the environment file and set `EXECUTION_CONTAINER_NAME` to the name of your Nethermind container:

   ```bash
   cp env.example .env
   ```

   If the node is not reachable at `host.docker.internal:8008`, set `NETHERMIND_METRICS_ADDRESS`. If you set `Metrics.NodeName`, set `NODE_NAME` to the same value so the dashboard's **Instance** filter matches both metrics and logs.

5. Start the stack:

   ```bash
   docker compose up -d
   ```

6. Open Grafana at [localhost:3000](http://localhost:3000). Metrics are on the Nethermind dashboard, and logs are under **Explore → Loki**.

The dashboard needs Grafana 13.0.0 or later. The repository README covers nodes that run outside Docker or on another host, and how to bind the services to other interfaces.

:::warning
Log collection mounts `/var/run/docker.sock` into the Alloy container. Access to the Docker socket is effectively root control of the host, so run the stack only on a trusted host. If you do not need container logs, remove that mount from the `alloy` service. Metrics collection does not need it.
:::

## Pushgateway

The push model is still available. With [`Metrics.Enabled`](../../fundamentals/configuration.md#metrics-enabled) on and [`Metrics.PushGatewayUrl`](../../fundamentals/configuration.md#metrics-pushgatewayurl) set, Nethermind pushes metrics every [`Metrics.IntervalSeconds`](../../fundamentals/configuration.md#metrics-intervalseconds) seconds (default 5). To use basic authentication, set both `Metrics.PushGatewayUsername` and `Metrics.PushGatewayPassword` to non-empty values. The endpoint and the Pushgateway can run at the same time.

```bash
nethermind \
  -c mainnet \
  --data-dir /path/to/data \
  --Metrics.Enabled true \
  --Metrics.PushGatewayUrl http://localhost:9091
```

_Last verified: Nethermind 2.3.0_

<!-- facts: MET-0001, MET-0002, MET-0003, MET-0004, MET-0005, MET-0006, MET-0007, MET-0015, MET-0017, MET-0018, MET-0019, MET-0022, MET-0029, MET-0037, MET-0038, MET-0039, CLI-0532, CLI-0533, CLI-0534, CLI-0539, CLI-0541, CLI-0542, CLI-0543, CLI-0001, OPS-0136, OPS-0072, OPS-0075, OPS-0076, OPS-0077, OPS-0078, OPS-0079, OPS-0080, NEW-W1DevMonitoring-0048, NEW-W1DevMonitoring-0049, NEW-W1DevMonitoring-0050, NEW-W1DevMonitoring-0056, exec:rpc-examples/page-bugs.md -->
