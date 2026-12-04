---
title: 'Ask your node: MCP'
description: Nethermind 2.3.0 adds an opt-in, read-only MCP server so assistants can query your node, and SendPolicy to restrict what the node will submit.
authors: [nethermind]
tags: [ai, release-2-3-0]
---

Nethermind 2.3.0 includes an opt-in Model Context Protocol (MCP) server. An assistant connected to it can inspect transactions, read balances, simulate calls and check node health, all against your own node.

<!-- truncate -->

## Read-only by design

The server exposes 27 tools. All of them are annotated read-only, and nothing it exposes can sign, submit or broadcast a transaction or change the node. There is no switch to add mutating tools.

```mermaid
flowchart LR
  A[Assistant] -->|Streamable HTTP /mcp| M[MCP listener 127.0.0.1:8555]
  subgraph NM[Nethermind full node]
    M -->|27 read-only tools| N[Chain data, simulation, health]
  end
```

## Turn it on

```bash
nethermind --config mainnet --Mcp.Enabled true
```

`Mcp.Enabled` defaults to `false`. The listener is separate from JSON-RPC and serves stateless Streamable HTTP at `http://127.0.0.1:8555/mcp` by default. On loopback without `Mcp.AuthTokenFile`, no bearer token is needed; set a token file on shared machines. A non-loopback bind requires TLS, a token file and an allowed host list.

[Query your node with MCP](/ai/node-mcp) covers the tools, authentication, paging and limits.

## SendPolicy for what the node submits

MCP cannot send transactions, but your node's JSON-RPC can. SendPolicy is a separate opt-in plugin, `--SendPolicy.Enabled true` with a rules file in `--SendPolicy.RulesPath`, that refuses transactions submitted through the node's JSON-RPC when they break your rules. Rules cover destinations, token recipients, EIP-7702 delegation, a fee ceiling and rolling caps. A refusal returns `-32000`.

SendPolicy decides from the signed transaction. It never simulates, and transactions from peers bypass it. Read [Restrict transaction submission with SendPolicy](/ai/send-policy) before you rely on it.

_Last verified: Nethermind 2.3.0_

<!-- facts: MCP-0028, MCP-0102, MCP-0103, MCP-0104, MCP-0105, MCP-0106, MCP-0107, MCP-0109, MCP-0110, MCP-0132, MCP-0072, SP-0001, SP-0003, SP-0030, SP-0031, SP-0020, SP-0037, SP-0011, SP-0012, SP-0013, SP-0014, SP-0069, SP-0048, SP-0032 -->
