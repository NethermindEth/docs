---
title: Local development node
description: Run Spaceneth with known development accounts, local JSON-RPC, automatic block production, and optional persistent storage.
sidebar_position: 1
---

Use the `spaceneth` preset for local application development. It enables an unsecured development wallet and block production, with networking and synchronization disabled. The chain ID is `99` (`0x63`).

For a multi-node network, use [Private networks](../fundamentals/private-networks.md).

:::danger
Development accounts have known keys. Never fund them on a public network, and do not expose this node's signing RPC to untrusted callers.
:::

## Start the node

With a standalone installation:

```bash
nethermind --config spaceneth --data-dir /var/lib/nethermind-dev
```

Or use Docker with `--init` for clean container shutdown, publishing JSON-RPC only on the host's loopback interface:

```bash
docker run --init --rm -it -p 127.0.0.1:8545:8545 \
  nethermind/nethermind:2.3.0 \
  --config spaceneth \
  --JsonRpc.Host 0.0.0.0
```

The preset binds JSON-RPC to `127.0.0.1:8545`. The container example changes the application's bind address while restricting the host's published port to loopback. Use `http://127.0.0.1:8545` for the examples below.

## Default settings

| Setting                        | Value                              |
| ------------------------------ | ---------------------------------- |
| Chain ID                       | `99`                               |
| Development wallet             | Enabled, unsecured, kept in memory |
| Networking and synchronization | Disabled                           |
| Transaction pool capacity      | `128`                              |
| Blob transactions              | Disabled                           |
| `Mining.Enabled`               | `true`                             |
| Database mode                  | In memory                          |

The preset enables `eth`, `personal`, and `evm`, among other namespaces. Restrict [JSON-RPC namespaces](../interacting/json-rpc-server.md) if your development environment does not need the full preset.

## Development accounts

The wallet creates `10` unlocked accounts by default, all funded with 1,000,000 ETH in the Spaceneth genesis. Their private keys run from the 32-byte encoding of `1` through `10`, incrementing the last byte. The first two accounts are:

| Address                                      | Development key                                                      | Genesis balance |
| -------------------------------------------- | -------------------------------------------------------------------- | --------------- |
| `0x7e5f4552091a69125d5dfcb7b8c2659029395bdf` | `0x0000000000000000000000000000000000000000000000000000000000000001` | 1,000,000 ETH   |
| `0x2b5ad5c4795c026514f8317c7a215e218dccd6cf` | `0x0000000000000000000000000000000000000000000000000000000000000002` | 1,000,000 ETH   |

Query the wallet's accounts:

```bash
curl -fsS http://127.0.0.1:8545 \
  -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"eth_accounts","params":[]}'
```

## Send a transaction

Let the development wallet sign a transfer:

```bash
curl -fsS http://127.0.0.1:8545 \
  -H 'Content-Type: application/json' \
  --data '{
    "jsonrpc":"2.0",
    "id":1,
    "method":"eth_sendTransaction",
    "params":[{
      "from":"0x7e5f4552091a69125d5dfcb7b8c2659029395bdf",
      "to":"0x2b5ad5c4795c026514f8317c7a215e218dccd6cf",
      "value":"0xde0b6b3a7640000",
      "gas":"0x5208",
      "maxFeePerGas":"0x3b9aca00",
      "maxPriorityFeePerGas":"0x1"
    }]
  }'
```

## Block production

Block production has two triggers: every `200` ms while the transaction pool is not empty, and a manual trigger.

A pool-triggered block is dropped if it has no transactions and does not lower the base fee. Manually requested blocks are always kept.

To request a block:

```bash
curl -fsS http://127.0.0.1:8545 \
  -H 'Content-Type: application/json' \
  --data '{"jsonrpc":"2.0","id":1,"method":"evm_mine","params":[]}'
```

## Data persistence

`spaceneth` uses `DiagnosticMode=MemDb`. Use `spaceneth_persistent`, which sets `Init.DiagnosticMode=None`, to store the database on disk. With `--data-dir`, the database is created under `<data-dir>/spaceneth_db`; the command below uses `/var/lib/nethermind-dev/spaceneth_db`.

The persistent preset also selects `spaceneth_persistent.log`, omits the `Health` RPC module, and leaves `Merge.Enabled` at its default `true` instead of overriding it to `false`. Both presets use the same chainspec and unsecured in-memory development wallet, disable networking and synchronization, and set `Mining.Enabled=true`.

Both use the `NethDev` seal engine, which keeps the Merge plugin disabled regardless of `Merge.Enabled`. Automatic development block production and `evm_mine` work in both presets without a consensus client or Engine port; the Merge plugin's Engine-endpoint startup check does not apply.

```bash
nethermind --config spaceneth_persistent --data-dir /var/lib/nethermind-dev
```

For Docker, keep the data directory on a named volume:

```bash
docker run --init --rm -it -p 127.0.0.1:8545:8545 \
  -v nethermind-dev:/data \
  nethermind/nethermind:2.3.0 \
  --config spaceneth_persistent \
  --data-dir /data \
  --JsonRpc.Host 0.0.0.0
```

Stop the node and back up anything you need before deleting its development database to start a new chain.

_Last verified: Nethermind 2.3.0_
<!-- facts: NET-0277, NET-0279, NET-0281, NET-0283, CFG-0522, OPS-0019, OPS-0021, CLI-0001, CLI-0003, CLI-0415, RPC-0227, RPC-0228, RPC-0355, RPC-0356, RPC-0373, RPC-0374, RPC-0636, SP-0067, NEW-W1GetStarted-0009, NEW-W1Fundamentals-0011, NEW-W1Fundamentals-0012, NEW-W1Fundamentals-0013, NEW-W1Fundamentals-0014, exec:s1-help.txt, exec:rpc-examples/page-bugs.md -->
