---
title: Chain-specific RPC extensions
description: The JSON-RPC methods that OP Stack, Taiko, XDC and optional plugins add or change in Nethermind 2.3.0, how to turn them on and which URL serves them.
sidebar_position: 5
---

Most JSON-RPC namespaces work the same on every network. Some chains and plugins add methods or change existing ones. This page lists each extension in Nethermind 2.3.0, what turns it on and which URL serves it. For the full namespace list, see [Namespaces](./json-rpc-server.md#namespaces).

Two things decide whether you can call a method:

- **The plugin must be loaded.** Chain plugins load when the chainspec uses their seal engine. Other plugins load when you set their `Enabled` key.
- **The URL must enable the method's module.** The default URL serves [`JsonRpc.EnabledModules`](../fundamentals/configuration.md#jsonrpc-enabledmodules). Methods in the `Engine` module are served on the Engine API URL, which needs JWT authentication. See [URLs](./json-rpc-server.md#urls) and [Engine API](./engine-api.md#endpoint).

A module name is not always the method prefix. `taiko_` methods belong to the `Eth` module, `taikoAuth_` methods to `Engine`, and `XDPoS_` methods to `Xdc`.

## Summary

| Chain or plugin | Turned on by                                                                    | Methods                                                  | Module                  | URL            |
| --------------- | ------------------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------- | -------------- |
| OP Stack        | Seal engine `Optimism`                                                          | OP versions of `engine_*`, `engine_signalSuperchainV1`   | `Engine`                | Engine API URL |
| OP Stack        | Seal engine `Optimism`                                                          | OP versions of `eth_*` methods                           | `Eth`                   | Default URL    |
| OP Stack        | `Optimism.ClEnabled` (default `false`)                                          | `optimism_*` (4 methods)                                 | `Optimism`              | Add to the URL |
| Taiko           | Seal engine `Taiko`                                                             | `taiko_*` (6 methods)                                    | `Eth`                   | Default URL    |
| Taiko           | Seal engine `Taiko`                                                             | `taikoAuth_*` (10), `taikoDebug_*` (1), Taiko `engine_*` | `Engine`                | Engine API URL |
| XDC             | Seal engine `XDPoS`                                                             | `XDPoS_*` (15 methods)                                   | `Xdc`                   | Add to the URL |
| XDC             | Seal engine `XDPoS`                                                             | 12 XDC `eth_*` methods, XDC `eth_getAccountInfo`         | `Eth`                   | Default URL    |
| Clique (Linea)  | Seal engine `Clique`                                                            | `clique_*`                                               | `Clique`                | Add to the URL |
| Flashbots       | [`Flashbots.Enabled`](../fundamentals/configuration.md#flashbots-enabled)       | `flashbots_validateBuilderSubmissionV3`, `rbuilder_*`    | `Flashbots`, `Rbuilder` | Add to the URL |
| Trusted input   | [`TrustedInput.Enabled`](../fundamentals/configuration.md#trustedinput-enabled) | `trustedinput_getInput`                                  | `TrustedInput`          | Add to the URL |
| Overlay         | Always loaded                                                                   | `overlay_*` (2 methods)                                  | `Overlay`               | Add to the URL |

"Add to the URL" means the module is not in the default `JsonRpc.EnabledModules` list. Repeat the whole list and append the module, for example:

```bash
--JsonRpc.EnabledModules "[Eth,Subscribe,Trace,TxPool,Web3,Proof,Net,Parity,Health,Rpc,Xdc]"
```

## OP Stack

The Optimism plugin loads when the chainspec seal engine is `Optimism`. For the OP Stack presets and how to pair Nethermind with op-node, see [L2 networks](../get-started/running-node/l2-networks.md#op-stack).

### Engine API

The plugin registers its own `Engine` module. It replaces the standard `engine_*` methods with OP Stack versions and adds `engine_signalSuperchainV1`, which signals the recommended and required protocol versions. These methods are on the Engine API URL. The OP Stack presets serve it on port 8551.

The OP Stack versions are `engine_forkchoiceUpdatedV1` to `V3`, `engine_getPayloadV1` to `V4`, `engine_newPayloadV1` to `V4` and `engine_newPayloadWithWitnessV4`. See them in the [engine namespace](./json-rpc-ns/engine.md#engine_forkchoiceupdatedv3-op-stack), where each OP Stack heading ends in "(OP Stack)". `engine_signalSuperchainV1` carries `IsImplemented = false` in its declaration; see [Methods flagged as not implemented](./json-rpc-server.md#methods-flagged-as-not-implemented).

### `eth_` changes

On OP Stack chains, the plugin replaces the `eth` module. The method names stay the same:

- **Receipts.** `eth_getTransactionReceipt` and `eth_getBlockReceipts` add OP fields when they have a value: `depositNonce`, `depositReceiptVersion`, `l1Fee`, `l1GasPrice`, `l1GasUsed`, `l1FeeScalar`, `l1BaseFeeScalar`, `l1BlobBaseFee`, `l1BlobBaseFeeScalar`, `operatorFeeScalar`, `operatorFeeConstant` and `daFootprintGasScalar`.
- **Sequencer forwarding.** When [`Optimism.SequencerUrl`](../fundamentals/configuration.md#optimism-sequencerurl) is set, the node runs without a transaction pool. `eth_sendRawTransaction` checks that the bytes decode as a transaction, then forwards them to the sequencer and returns the sequencer's answer, including its errors. `eth_getTransactionCount` with `pending` and `eth_fillTransaction` include the transactions this node signed through `eth_sendTransaction` and the sequencer accepted, as long as their nonces follow without a gap. Raw forwards, presigned requests and nonces past a gap are not counted. The `op-mainnet` preset sets `Optimism.SequencerUrl` to `https://mainnet-sequencer.optimism.io`. The default is unset.

### `optimism_` namespace

The [`optimism_` methods](./json-rpc-ns/optimism.md) come from the built-in OP Stack rollup node: `optimism_outputAtBlock`, `optimism_rollupConfig`, `optimism_syncStatus` and `optimism_version`. Nethermind registers them only when `Optimism.ClEnabled` is `true`. It is `false` by default and hidden from the configuration reference; treat it as experimental. See [Built-in rollup node](../get-started/running-node/l2-networks.md#built-in-rollup-node-experimental). All four methods carry `IsImplemented = false` in their declarations. Add `Optimism` to the URL's module list to call them.

## Taiko

The Taiko plugin loads when the chainspec seal engine is `Taiko`: the `taiko-alethia`, `taiko-hoodi` and `surge-hoodi` presets. These presets set `JsonRpc.EnginePort` to `8551` and `JsonRpc.StrictHexFormat` to `false`. For setup with taiko-client, see [L2 networks](../get-started/running-node/l2-networks.md#taiko).

| Prefix        | Module   | URL            | Methods                                                                                                                                                                                                                                      |
| ------------- | -------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `taiko_`      | `Eth`    | Default URL    | `taiko_getSyncMode`, `taiko_headL1Origin`, `taiko_l1OriginByID`, and the TDX methods `taiko_getTdxGuestInfo`, `taiko_tdxBootstrap`, `taiko_tdxSignBlockHeader`                                                                               |
| `taikoAuth_`  | `Engine` | Engine API URL | L1-origin and batch bookkeeping (`taikoAuth_setHeadL1Origin`, `taikoAuth_updateL1Origin`, `taikoAuth_setBatchToLastBlock`, `taikoAuth_lastL1OriginByBatchID` and others), and `taikoAuth_txPoolContent`, `taikoAuth_txPoolContentWithMinTip` |
| `taikoDebug_` | `Engine` | Engine API URL | `taikoDebug_clearTxPoolForReorg`, which clears transaction pool state after a chain reorg, for testing and debugging                                                                                                                         |

taiko-client calls the `taikoAuth_` methods over the Engine API URL with the shared JWT secret. The Taiko `Engine` module also has its own versions of `engine_forkchoiceUpdatedV1` to `V3` and `engine_newPayloadV1` to `V3`; see the headings ending in "(Taiko)" in the [engine namespace](./json-rpc-ns/engine.md#engine_newpayloadv3-taiko).

The TDX methods are always registered on Taiko chains, but they work only when [`Surge.TdxEnabled`](../fundamentals/configuration.md#surge-tdxenabled) is `true` (default `false`). Otherwise they fail with `TDX is not enabled. Set Surge.TdxEnabled=true in configuration.` `taiko_tdxSignBlockHeader` and `taiko_getTdxGuestInfo` also need a bootstrapped TDX service: call `taiko_tdxBootstrap` first, unless the node loaded bootstrap data it saved earlier at startup.

All `taiko_` methods are in the [eth namespace](./json-rpc-ns/eth.md#taiko_getsyncmode) reference. `taikoAuth_` and `taikoDebug_` are in the [engine namespace](./json-rpc-ns/engine.md#taikoauth_setheadl1origin) reference.

## XDC

The XDC plugin loads when the chainspec seal engine is `XDPoS`: the `xdc`, `xdc-testnet` and `xdc_archive` presets. These presets do not turn on JSON-RPC. The `xdc` and `xdc-testnet` presets have no `JsonRpc` section, so the default `JsonRpc.Enabled` of `false` applies, and `xdc_archive` sets it to `false`. Start with `--JsonRpc.Enabled true`. For the full command, see [XDC](../get-started/running-node/xdc.md#json-rpc).

- **`XDPoS_` methods.** The 15 [`XDPoS_` methods](./json-rpc-ns/xdc.md) are in the `Xdc` module, which is not on by default. Add `Xdc` to the URL's module list.
- **XDC `eth_` methods.** The plugin adds 12 methods to the `Eth` module, so the default URL serves them: `eth_getBlockFinalityByHash`, `eth_getBlockFinalityByNumber`, `eth_getBlockSignersByHash`, `eth_getBlockSignersByNumber`, `eth_getCandidateStatus`, `eth_getCandidates`, `eth_getOwnerByCoinbase`, `eth_getRewardByHash`, `eth_getStakerROI`, `eth_getStakerROIMasternode`, `eth_getTokenStats` and `eth_getTransactionAndReceiptProof`. They are marked "Available on XDC networks only" in the [eth namespace](./json-rpc-ns/eth.md#eth_getblocksignersbyhash).
- **`eth_getAccountInfo`.** XDC replaces it with a version that returns the address, balance, nonce, code hash, code size and storage root, instead of the code itself. For an account that does not exist, these values are zero. See [eth_getAccountInfo (XDC)](./json-rpc-ns/eth.md#eth_getaccountinfo-xdc).

## Linea and other Clique chains

Nethermind 2.3.0 has no Linea-specific namespace. The `linea-mainnet` and `linea-sepolia` chainspecs use Clique, so the [`clique_` namespace](./json-rpc-ns/clique.md) is registered there. `Clique` is not in the default `JsonRpc.EnabledModules`, and the Linea presets do not add it; add `Clique` to the URL's module list.

## Plugin namespaces

These namespaces are not tied to a chain.

- **Flashbots.** With [`Flashbots.Enabled`](../fundamentals/configuration.md#flashbots-enabled) set to `true` (default `false`), the plugin registers [`flashbots_validateBuilderSubmissionV3`](./json-rpc-ns/flashbots.md), which validates builder submissions as a relay receives them, and the [`rbuilder_` methods](./json-rpc-ns/rbuilder.md) (`rbuilder_calculateStateRoot`, `rbuilder_getAccount`, `rbuilder_getBlockHash`, `rbuilder_getCodeByHash`). Add `Flashbots` or `Rbuilder` to the URL's module list. The `flashbots` pool has one instance per logical core unless you set `Flashbots.FlashbotsModuleConcurrentInstances`.
- **Trusted input.** With [`TrustedInput.Enabled`](../fundamentals/configuration.md#trustedinput-enabled) set to `true` (default `false`), [`trustedinput_getInput`](./json-rpc-ns/trustedinput.md) returns the zkVM guest input of a block: the block and its execution witness. It re-executes a block that was not captured while processed. See [Stateless execution](../zk/stateless-execution.md#capture-trusted-inputs-in-a-node).
- **Overlay.** New in 2.3.0 and always loaded. [`overlay_callConstructor` and `overlay_getLogs`](./json-rpc-ns/overlay.md) re-run history with modified contract code. [`JsonRpc.OverlayMaxBlockRange`](../fundamentals/configuration.md#jsonrpc-overlaymaxblockrange) (default `1000`) limits the block range. Add `Overlay` to the URL's module list.
- **Otterscan.** The `ots_` namespace needs TraceStore. See [Otterscan API](./otterscan.md).

## Find chain-specific methods in the OpenRPC document

The [OpenRPC document](./openrpc.md) tags each chain-specific method with `x-nethermind-chain` (`OP Stack`, `Taiko` or `XDC`). When a chain declares its own version of a standard method, the document keeps the standard signature and lists the chain version under `x-nethermind-variants`. 13 methods have variants: the OP Stack and Taiko `engine_*` methods above and the XDC `eth_getAccountInfo`.

_Last verified: Nethermind 2.3.0_

<!-- facts: RPC-0001, RPC-0010, RPC-0016, RPC-0022, RPC-0023, RPC-0024, RPC-0027, RPC-0030, RPC-0257, RPC-0273, RPC-0275, RPC-0307, RPC-0561, RPC-0608, RPC-0614, RPC-0616, RPC-0626, RPC-0627, RPC-0628, RPC-0629, RPC-0630, RPC-0640, RPC-0641, RPC-0642, RPC-0643, RPC-0644, RPC-0645, RPC-0646, RPC-0647, RPC-0648, RPC-0649, RPC-0650, RPC-0662, CFG-0077, CFG-0079, CFG-0248, CFG-0370, CFG-0445, CFG-0489, NET-0119, NET-0127, NEW-W1GetStarted-0007, NEW-W1GetStarted-0008, NEW-W1GetStarted-0012, NEW-W2Overview-0014, NEW-W3Interacting-0001, NEW-W3Interacting-0036, NEW-W3Interacting-0050, NEW-W3Interacting-0054, NEW-W3Interacting-0055, NEW-W3Interacting-0056, NEW-W3Interacting-0057, NEW-W3Interacting-0060, NEW-W3Interacting-0071 -->
