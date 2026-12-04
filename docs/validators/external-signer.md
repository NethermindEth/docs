---
title: External execution signer
description: Configure Nethermind's Clef integration through Mining.Signer, select the author account, and understand its execution-side scope.
sidebar_position: 2
---

Nethermind 2.3.0 includes a Clef integration for remote execution-side signing over JSON-RPC.
Set `Mining.Signer` to the signer's absolute URL to enable it; the default is `null`.

This is not a Beacon validator signing service.
Ethereum staking still needs the [external consensus and validator stack](validators.md).

## Connect the signer

1. Configure your Clef instance and its account policy using its own documentation. Keep its endpoint private and reachable only by authorized callers.
2. Set `Mining.Signer` to the instance's absolute URL using the [configuration reference](../fundamentals/configuration.md). Do not use a filesystem path in place of a URL.
3. If you need the execution block-author signer, enable `Mining.Enabled` and set `KeyStore.BlockAuthorAccount` to the intended remote account. Use the correct network preset and consensus setup independently.
4. Start Nethermind and inspect the account-selection and signer-connection logs before relying on block production.

Setting `Mining.Signer` replaces Nethermind's wallet with the remote Clef wallet.
With `Mining.Enabled=true`, it also replaces the block-author signer and signer store.

## Account selection

| Configuration or response                                     | Result                                                                     |
| ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `KeyStore.BlockAuthorAccount` names an account in Clef's list | Select that account                                                        |
| A configured author is absent from Clef's list                | Setup fails with `Remote signer cannot sign for …`                         |
| No author configured, but Clef returns accounts               | Select the first returned account                                          |
| Clef returns no accounts                                      | Setup fails with `Remote signer has not been configured with any signers.` |

Set the author explicitly rather than relying on remote account ordering.
The signer does not return its private key to Nethermind; attempting to read it throws `Cannot get private keys from remote signer.`

## Remote interface and failure checks

| Remote RPC method         | Use                                                   |
| ------------------------- | ----------------------------------------------------- |
| `account_list`            | Discover available accounts                           |
| `account_signData`        | Sign data through the remote wallet                   |
| `account_signTransaction` | Request transaction signing through the remote wallet |

The remote request timeout is `10` seconds.
If setup reports `Remote signer did not respond during setup.`, check reachability, the URL, and the signer process before changing the author account.
If setup reports an unavailable author, check Clef's account list and policy instead.

Do not interpret the wallet's transaction-signing RPC support as a promise that every block-author signing path supports transactions: the block-author signer's transaction method throws `Remote signing of transactions is not supported.`
For a chain-specific deployment, confirm the required signing method and Clef policy before using the integration.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0172, OPS-0173, MISC-0064, MISC-0093, MISC-0094, MISC-0095, MISC-0096, BCN-0105, NEW-W1OpsValidators-0005, NEW-W1OpsValidators-0006, NEW-W1OpsValidators-0016, NEW-W1OpsValidators-0020 -->
