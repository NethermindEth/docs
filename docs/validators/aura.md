---
title: AuRa validators
description: Configure authority-chain block production with the shipped Energy Web preset and the current Mining, Blocks, and KeyStore settings.
sidebar_position: 1
---

Use this guide for AuRa authority-chain sealing, with Energy Web as the example.
Select the shipped `energyweb` preset rather than copying an old network configuration: it sets the chainspec, synchronization pivot, and `Merge.Enabled=false`.
The preset's gas token is `EWT`.

## Prepare the author account

Review the [security guidance](../fundamentals/security.md) before placing a signing key on the node.
Arrange the authority account and its authorization with your network operator before enabling sealing.

1. Put the encrypted account keyfile in the directory selected by `KeyStore.KeyStoreDirectory`, whose default is `keystore`. Use an explicit path if you need to avoid working-directory ambiguity.
2. Keep the lowercase account address without `0x` in the keyfile name. Nethermind matches that address within filenames and reads the first match; keep only the intended matching keyfile. The zero address returns no key.
3. Store the account password in a file readable by the Nethermind service account. Configure `KeyStore.PasswordFiles` with that file's path.
4. Put the same account address in `KeyStore.UnlockAccounts` and `KeyStore.BlockAuthorAccount`.

Do not confuse the author account with the networking identity.
If you plan to keep execution signing outside the process, read the [Clef integration's scope and account selection](external-signer.md) before replacing local signing.

## Configure block production

Select `energyweb` with the `--config` option, choose a persistent location with `--data-dir`, and apply the following settings through the [configuration mechanisms](../fundamentals/configuration.md).
Keep the remaining shipped network settings.

| Setting                       | Value for this setup                                       | Meaning                                                   |
| ----------------------------- | ---------------------------------------------------------- | --------------------------------------------------------- |
| `Mining.Enabled`              | `true`                                                     | Enable block production; default is `false`               |
| `Blocks.MinGasPrice`          | `1` wei, unless your network policy requires another value | Minimum producer priority fee, or gas price before London |
| `KeyStore.KeyStoreDirectory`  | Your encrypted-key directory                               | Locate the author key                                     |
| `KeyStore.PasswordFiles`      | An array containing your password-file path                | Supply the password for the unlocked account              |
| `KeyStore.UnlockAccounts`     | An array containing your author address                    | Unlock the account at startup                             |
| `KeyStore.BlockAuthorAccount` | Your author address                                        | Select the block author                                   |
| `Aura.ForceSealing`           | `true`                                                     | Seal empty blocks; already the default                    |
| `Merge.Enabled`               | `false`                                                    | Already set by the Energy Web preset                      |

Use `Mining.Enabled`, not `Init.IsMining`, and put `MinGasPrice` under `Blocks`, not `Mining`.
Do not copy `Sync.FastSyncCatchUpHeightDelta` into a new configuration; it is deprecated and hidden from the reference.

### Optional transaction priority

| Setting                                                     | Default | Purpose                                                                   |
| ----------------------------------------------------------- | ------- | ------------------------------------------------------------------------- |
| `Aura.TxPriorityContractAddress`                            | `null`  | Transaction-priority contract address                                     |
| `Aura.TxPriorityConfigFilePath`                             | `null`  | Local transaction-priority configuration file                             |
| `Aura.AllowAuRaPrivateChains`                               | `false` | Private AuRa chains only; do not enable for an existing public AuRa chain |
| `Aura.Minimum2MlnGasPerBlockWhenUsingBlockGasLimitContract` | `false` | Use a 2-million-gas minimum when the gas-limit contract returns less      |

Leave these at their defaults unless your network's configuration calls for them.
See the [AuRa source configuration](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.Consensus.AuRa/Config/IAuraConfig.cs) for the option descriptions.

## Check operation

Start the configured node, then inspect its [logs](../fundamentals/logs.md) for account-loading or block-production errors.
Check [node health](../monitoring/health-check.md) and the network's view of your author account before treating the deployment as ready.
If no blocks appear, check the selected preset, author address, password-file access, and the network's authority authorization before changing sync settings.

For Ethereum or Gnosis PoS staking, use the [validator stack guide](validators.md), not this authority-chain recipe.

_Last verified: Nethermind 2.3.0_
<!-- facts: NET-0047, OPS-0047, OPS-0136, OPS-0167, OPS-0168, OPS-0169, OPS-0170, OPS-0171, OPS-0172, OPS-0174, OPS-0176, OPS-0178, OPS-0179, OPS-0128, CLI-0460, CLI-0473, CLI-0478, NEW-W1OpsValidators-0007, NEW-W1OpsValidators-0008, NEW-W1OpsValidators-0014, NEW-W1OpsValidators-0021 -->
