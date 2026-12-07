---
title: Private networks
description: Configure a private Ethereum devnet with Kurtosis ethereum-package using valid participant keys and a pinned Nethermind image.
sidebar_position: 11
---

Use [Kurtosis ethereum-package](https://github.com/ethpandaops/ethereum-package) for a private network with execution and consensus client participants. For a single development node without peers, use [Spaceneth](../developers/local-dev-node.md) instead.

## Prerequisites

Install [Kurtosis](https://docs.kurtosis.com/install) and [Docker](https://docs.docker.com/get-docker). Follow the package's [configuration reference](https://github.com/ethpandaops/ethereum-package#configuration) for package-specific requirements.

## Configure participants

Create `network_params.yaml`:

```yaml title="network_params.yaml"
participants:
  - el_type: nethermind
    el_image: nethermind/nethermind:2.3.0
    cl_type: lighthouse
  - el_type: nethermind
    el_image: nethermind/nethermind:2.3.0
    cl_type: teku
additional_services: []
```

The package keys are:

| Key                   | Purpose                                                        |
| --------------------- | -------------------------------------------------------------- |
| `participants`        | Execution/consensus participant definitions                    |
| `el_type`             | Execution client type; use `nethermind`                        |
| `el_image`            | Override the execution image; pin this to the intended release |
| `cl_type`             | Consensus client type, such as `lighthouse` or `teku`          |
| `additional_services` | Top-level list of extra services                               |

Set `el_image` explicitly. The package's default Nethermind image is a development `master` image, not the released version documented here.

## Deploy

Run the package with the parameters file:

```bash
kurtosis run --enclave my-testnet \
  github.com/ethpandaops/ethereum-package \
  --args-file network_params.yaml
```

Use the service addresses printed by your run. Do not copy port mappings or container names from an older example.

## Optional services and MEV

Use `additional_services` for package-supported observability services. Consult the package's configuration reference for the current accepted service names rather than using a separate boolean launch flag.

For MEV workflows, `mev_type` accepts `null`, `mock`, `flashbots`, `mev-rs`, `commit-boost`, `helix`, and the deprecated `buildoor` value. Choose a supported workflow from the upstream guide; omit the setting when you do not need MEV services.

The package has its own release cycle. Review its [pinned source reference](https://github.com/ethpandaops/ethereum-package/blob/247ce059fbeeb6b0df437692df42f778b5b16667/README.md) when reproducing this configuration.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0019, OPS-0021, OPS-0181, OPS-0182, OPS-0183, OPS-0184, OPS-0185, OPS-0187, OPS-0188, OPS-0189 -->
