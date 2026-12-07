---
title: Light client release notes
description: Release dates, image revisions and changes for Nethermind light client 1.0.0, 1.0.1 and 1.0.2.
sidebar_position: 7
---

The Nethermind light client has its own version numbers, separate from the Nethermind client. Each release is published as a Docker image tag `nethermindeth/nethermind:light-client-<version>`. Light client 1.0.2 is not part of the Nethermind client 2.3.0 release.

:::info Trust model
The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. `latest` is an optimistic head signed by the sync committee and can be reorganized. `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee. Blocks, receipts and state come from P2P peers and are served only after they verify against these authenticated roots. See [Trust model](trust-model.md).
:::

| Version | Image pushed (UTC) | Source revision                                                                                               | .NET runtime |
| ------- | ------------------ | ------------------------------------------------------------------------------------------------------------- | ------------ |
| 1.0.2   | 2026-11-30         | [`4f97b78bd8e2`](https://github.com/NethermindEth/nethermind/commit/4f97b78bd8e28396f6c1c35c521e97866064cdf6) | 11.0.0       |
| 1.0.1   | 2026-11-17         | `ca071f686539`                                                                                                | 10.0.13      |
| 1.0.0   | 2026-11-16         | `e7435dfb75ce`                                                                                                | 10.0.13      |

## 1.0.2

Pushed 2026-11-30.

Light client 1.0.2 is the first release built from the main source tree. Its revision is a single version commit, "Bump light client to 1.0.2", on top of `master` commit `29a6934ea5`. That commit is not itself on `master`; it is the tip of the public branch `light-client-1.0.2`. It includes [#14457](https://github.com/NethermindEth/nethermind/pull/14457), which merged the light client into the main source tree on 2026-11-23.

Changes in 1.0.2 include:

- Verified state history extended to 128 blocks ([#16309](https://github.com/NethermindEth/nethermind/pull/16309)).
- `eth_call`, `eth_estimateGas`, `eth_createAccessList` and `eth_simulateV1` with `pending` use the authenticated `latest` head ([#16310](https://github.com/NethermindEth/nethermind/pull/16310)).
- Better peer recovery and bulk downloads ([#16311](https://github.com/NethermindEth/nethermind/pull/16311)).
- Large HTTP batches accepted for EVM calls ([#16313](https://github.com/NethermindEth/nethermind/pull/16313)).
- Lower memory use and metrics traffic ([#16396](https://github.com/NethermindEth/nethermind/pull/16396)).
- SSZ parent hashing reused for branch verification ([#16429](https://github.com/NethermindEth/nethermind/pull/16429)).
- New option `--send-policy-rules`. See [Hosted accounts and send policy](hosted-accounts-and-send-policy.md#send-policy).
- `--AllowedHosts` is not new: 1.0.0 and 1.0.1 already honored it through ASP.NET Core host filtering. 1.0.2 is the first release that reads it in light client code and lists it in `--help`. See [Operations](operations.md#command-line-options).
- Runtime moved to .NET 11.0.0 on the `aspnet:11.0.0-resolute-chiseled` base image.
- The Dockerfile, Compose stack and deployment guide moved from `tools/LightClient` to `src/Nethermind/Nethermind.LightClient/Deployment`.

## 1.0.1

Pushed 2026-11-17. Built from a feature branch.

- Added the `gnosis` network.
- Hosted accounts are updated from verified trie differences.

## 1.0.0

Pushed 2026-11-16. Built from a feature branch.

- First release. Networks: `mainnet`, `hoodi` and `sepolia`.
- The Dockerfile, Compose stack and deployment guide were in `tools/LightClient`.

## Upgrade

To move to 1.0.2, see [Operations: Upgrades](operations.md#upgrades).

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0001, LC-0002, NEW-W2LightClient-0016, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, NEW-W2LightClient-0001, NEW-W2LightClient-0002, LC-0177, LC-0178, LC-0179, LC-0180, LC-0181, LC-0182, LC-0183, LC-0184, LC-0186, LC-0187, LC-0188, NEW-W2LightClient-0015, LC-0189, LC-0190, LC-0191, LC-0192, LC-0193, LC-0194, LC-0195, NEW-W2LightClient-0014, LC-0003, LC-0185, NEW-W2LightClient-0013, NEW-W2LightClient-0045 -->
