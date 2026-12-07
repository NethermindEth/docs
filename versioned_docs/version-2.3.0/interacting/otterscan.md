---
title: Otterscan API
description: Use Nethermind's ots_ JSON-RPC methods for address history and call traces, enable them with TraceStore, and learn their limits with Otterscan.
sidebar_position: 4
---

Nethermind serves four `ots_` methods for address history and transaction call traces. They read traces that the [TraceStore plugin](./tracing.md#tracestore-plugin) saved while the node processed blocks, so they do not need the state of old blocks.

| Method                         | Returns                                                                             |
| ------------------------------ | ----------------------------------------------------------------------------------- |
| `ots_getApiLevel`              | `0`. Nethermind implements only the account-history subset of the Otterscan API.    |
| `ots_searchTransactionsBefore` | Transactions that touched an address, in blocks before a given block, newest first. |
| `ots_searchTransactionsAfter`  | Transactions that touched an address, in blocks after a given block, newest first.  |
| `ots_traceTransaction`         | The call trace of a transaction.                                                    |

## Using the Otterscan UI

The Otterscan block explorer does not connect to Nethermind 2.3.0. Its connection check calls `erigon_getHeaderByNumber` and requires `ots_getApiLevel` to return at least `8`. Nethermind has no `erigon_` methods and returns `0`.

Call the `ots_` methods directly over JSON-RPC instead, as shown below.

## Enable

1. Turn on TraceStore and keep the traces of every block you want to search.
2. Keep `Trace` in `TraceStore.TraceTypes`. It is in the default value.
3. Add `Ots` to `JsonRpc.EnabledModules`.
4. Keep receipts, and set `Receipt.TxLookupLimit` to `0` so that any transaction can be looked up.

```bash
nethermind --config mainnet --data-dir /data/nethermind \
  --TraceStore.Enabled true \
  --TraceStore.BlocksToKeep 0 \
  --Receipt.TxLookupLimit 0 \
  --JsonRpc.EnabledModules "[Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,Ots]"
```

TraceStore saves traces only for blocks it processes after you enable it. It does not backfill earlier blocks, so the history starts where you turned it on. Historical state is not required.

## Address index

Without an index, a search scans blocks and reads their stored traces. On a long chain, a search for an address with few transactions, or any last page, can scan back to genesis or forward to the head. Such a search can take every `ots_` instance until `JsonRpc.Timeout` ends it.

An address index makes searches cheaper:

```bash
--TraceStore.AddressIndexEnabled true
```

| Setting                                   | Default | Effect                                                                                                                                                                          |
| ----------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TraceStore.AddressIndexEnabled`          | `false` | Builds the index in its own `traceAddressIndex` database. Requires `TraceStore.BlocksToKeep` `0` and `Trace` in `TraceStore.TraceTypes`; otherwise Nethermind fails at startup. |
| `TraceStore.AddressIndexFromBlock`        | `1`     | First block to index. Earlier history is scanned, not assumed empty.                                                                                                            |
| `TraceStore.AddressIndexLag`              | `64`    | Indexing stays this many blocks behind the head. This is not a finality guarantee.                                                                                              |
| `TraceStore.AddressIndexReset`            | `false` | Clears only the index at startup. Set it once, then set it back to `false`.                                                                                                     |
| `TraceStore.OtsModuleConcurrentInstances` | `2`     | Concurrent `ots_` calls. Values below 1 become 1. More instances mean more parallel scans and more CPU, I/O and memory load.                                                    |

History the index does not cover is still scanned.

## Search transactions

```bash
cast rpc --rpc-url http://localhost:8545 ots_searchTransactionsBefore \
  0x<address> 0x0 25
```

The parameters are the address, a block number and a page size. Send the block number as a hex string without leading zeros: with the default `JsonRpc.StrictHexFormat`, a bare JSON number or a value such as `0x01` is rejected. The page size is a plain number.

- `pageSize` must be 1 to 25, and the address must be set. Otherwise the call returns `-32602`.
- The block number is exclusive. For `Before`, `0` starts at the head. For `After`, `0` starts at block 1.
- Results are ordered by descending block number.
- A page holds whole blocks: every match in the last block is included, so a page can hold more than `pageSize` transactions.
- If the address is an active precompile in any scanned block, the call fails with `-32002` instead of returning an incomplete history.

The result has `txs`, `receipts` (with a decimal `timestamp`), `firstPage` and `lastPage`.

## Trace a transaction

```bash
cast rpc --rpc-url http://localhost:8545 ots_traceTransaction 0x<transaction-hash>
```

Each entry has `type`, `depth`, `from`, `to`, `value`, `input` and `output`. `value` is `null` for `STATICCALL` and `DELEGATECALL`. Calls to precompiles are left out; reverted calls are included.

## Related

- [Tracing](./tracing.md)
- [JSON-RPC server](./json-rpc-server.md)
- [ots namespace reference](./json-rpc-ns/ots.md)

_Last verified: Nethermind 2.3.0_

<!-- facts: RPC-0001, RPC-0004, RPC-0005, RPC-0006, RPC-0007, RPC-0008, RPC-0009, RPC-0010, RPC-0011, RPC-0012, RPC-0013, RPC-0014, RPC-0015, RPC-0016, RPC-0017, RPC-0018, RPC-0019, RPC-0020, RPC-0021, RPC-0022, RPC-0023, RPC-0024, RPC-0025, RPC-0026, RPC-0027, RPC-0028, RPC-0029, RPC-0030, RPC-0401, RPC-0402, RPC-0403, RPC-0404, RPC-0405, RPC-0406, RPC-0407, RPC-0408, RPC-0608, RPC-0633, RPC-0634, RPC-0635, RPC-0652, RPC-0708, RPC-0711, CFG-0211, MISC-0013, MISC-0019, MISC-0020, MISC-0021, MISC-0024, MISC-0084, MISC-0085, MISC-0086, MISC-0087, MISC-0088, MISC-0089, MISC-0110, MISC-0111, MISC-0112, MISC-0113, NEW-W3Interacting-0030, NEW-W3Interacting-0031, NEW-W3Interacting-0032, NEW-W3Interacting-0033, NEW-W3Interacting-0035, NEW-W3Interacting-0046, NEW-W3Interacting-0070, RPC-0682 -->
