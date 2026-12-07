---
title: Documentation changelog
description: Changes to the Nethermind documentation site for Nethermind 2.3.0 and the Nethermind light client 1.0.2.
---

# Documentation changelog

This page lists changes to the documentation site itself. For changes to the software, read the release notes:

- Nethermind 2.3.0: [GitHub release 2.3.0](https://github.com/NethermindEth/nethermind/releases/tag/2.3.0) and [What's new in Nethermind 2.3](/get-started/whats-new-2.3/).
- Nethermind light client 1.0.2: [Light client release notes](/light-client/release-notes/). The light client is published as the Docker image `nethermindeth/nethermind:light-client-1.0.2`, built from the [`light-client-1.0.2` branch](https://github.com/NethermindEth/nethermind/tree/light-client-1.0.2).

## Documentation for Nethermind 2.3.0 and light client 1.0.2

### Site

- The site root is now a landing page. The introduction moved to [/get-started/intro/](/get-started/intro/).
- Unprefixed URLs describe Nethermind 2.3.0. The 2.2.0 docs stay under `/2.2.0/`. The 2.1.0, 2.0.0 and 1.39.0 docs stay online but are hidden from search engines and the sitemap.
- New [Quickstart](/get-started/quickstart/): choose the product, the install method and the network, then run one command.
- AI-readable docs: [`llms.txt`](pathname:///llms.txt), [`llms-full.txt`](pathname:///llms-full.txt), Markdown twins of the latest-release pages, and an [agent skill](pathname:///skills/nethermind/SKILL.md). See [Use Nethermind with AI](/ai/use-with-ai/).
- A new 404 page.

### New sections

- [Light client](/light-client/): the Nethermind light client 1.0.2, a separate program, with its quickstart, trust model, JSON-RPC methods, hosted accounts and send policy, operations and release notes.
- [Performance](/performance/): Nethermind's own measurements from public sources, each with its date window, version, hardware, metric boundary and source.
- AI: [use with AI](/ai/use-with-ai/), the [node MCP server](/ai/node-mcp/), [send policy](/ai/send-policy/) and [agent skills](/ai/agent-skills/).
- [ZK](/zk/): stateless execution and zkVM guests.
- [Developer tools](/tools/): Bootnode, Engine API proxy, EVM state transition (t8n), Kute, SendBlobs and StatelessInputGen.
- [Troubleshooting](/troubleshooting/), split by symptom: sync and consensus, database, networking and resource limits, JSON-RPC, and exit codes.
- [FAQ](/faq/).

### New pages in existing sections

- Get started: [why Nethermind](/get-started/why-nethermind/), [Nethermind at a glance](/get-started/nethermind-at-a-glance/), [what's new in 2.3](/get-started/whats-new-2.3/), [features](/get-started/features/), [built-in beacon node](/get-started/running-node/built-in-beacon-node/) and [supported networks](/get-started/running-node/supported-networks/).
- Fundamentals: [architecture](/fundamentals/architecture/), [EVM](/fundamentals/evm/), [flat state](/fundamentals/flat-state/), [block processing](/fundamentals/block-processing/), [parallel execution](/fundamentals/parallel-execution/) and [command-line options](/fundamentals/command-line/).
- Interacting: [Engine API](/interacting/engine-api/), [Otterscan](/interacting/otterscan/) and [tracing](/interacting/tracing/).
- Monitoring: [alerting](/monitoring/alerting/), [censorship detector](/monitoring/censorship-detector/) and [portfolio viewer](/monitoring/portfolio-viewer/).
- Validators: [external signer](/validators/external-signer/) and [Shutter](/validators/shutter/).
- Developers: [NuGet packages](/developers/packages/).

### Regenerated references

These pages are regenerated from the 2.3.0 source:

- [Configuration options](/fundamentals/configuration/).
- [Metrics](/monitoring/metrics/).
- JSON-RPC namespaces, with new pages for [`engine`](/interacting/json-rpc-ns/engine/), [`evm`](/interacting/json-rpc-ns/evm/), [`optimism`](/interacting/json-rpc-ns/optimism/), [`ots`](/interacting/json-rpc-ns/ots/), [`rpc`](/interacting/json-rpc-ns/rpc/), [`testing`](/interacting/json-rpc-ns/testing/), [`trustedinput`](/interacting/json-rpc-ns/trustedinput/) and [`xdc`](/interacting/json-rpc-ns/xdc/). An [OpenRPC document for 2.3.0](pathname:///openrpc/nethermind-2.3.0.json) is published with the site.
- [Supported networks](/get-started/running-node/supported-networks/), from the presets that ship with 2.3.0.
