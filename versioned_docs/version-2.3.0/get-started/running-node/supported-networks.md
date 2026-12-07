---
title: Supported networks
sidebar_label: Supported networks
description: 'The 69 networks Nethermind 2.3.0 has built-in configurations for, with chain IDs, consensus engines, and archive presets.'
---

Nethermind 2.3.0 ships a built-in configuration, or preset, for each network below. Pass the preset name to `-c` (`--config`), for example `-c mainnet`. A preset with an archive variant runs as an archive node with `-c <preset>_archive`.

The table is generated from the presets and chain specifications bundled with the client.

## Layer 1 networks

| Network         | Preset        |   Chain ID | Network ID | Consensus                   | Engine API | Archive preset        | Other presets       |
| --------------- | ------------- | ---------: | ---------: | --------------------------- | ---------- | --------------------- | ------------------- |
| chiado          | `chiado`      |      10200 |      10200 | Proof of stake              | Yes        | `chiado_archive`      | -                   |
| EnergyWebChain  | `energyweb`   |        246 |        246 | AuRa (proof of authority)   | No         | `energyweb_archive`   | -                   |
| GnosisChain     | `gnosis`      |        100 |        100 | Proof of stake              | Yes        | `gnosis_archive`      | -                   |
| Hoodi           | `hoodi`       |     560048 |     560048 | Proof of stake              | Yes        | `hoodi_archive`       | -                   |
| JOC Mainnet     | `joc-mainnet` |         81 |         81 | Clique (proof of authority) | No         | `joc-mainnet_archive` | -                   |
| JOC Testnet     | `joc-testnet` |      10081 |  361257328 | Clique (proof of authority) | No         | `joc-testnet_archive` | -                   |
| Ethereum        | `mainnet`     |          1 |          1 | Proof of stake              | Yes        | `mainnet_archive`     | `mainnet_aztec`     |
| Plataberget     | `plataberget` | 7091047534 | 7091047534 | Proof of stake              | Yes        | `plataberget_archive` | -                   |
| Core            | `poacore`     |         99 |         99 | AuRa (proof of authority)   | No         | `poacore_archive`     | `poacore_validator` |
| Sepolia Testnet | `sepolia`     |   11155111 |   11155111 | Proof of stake              | Yes        | `sepolia_archive`     | -                   |
| Volta           | `volta`       |      73799 |      73799 | AuRa (proof of authority)   | No         | `volta_archive`       | -                   |
| xdc             | `xdc`         |         50 |         50 | XDPoS                       | No         | `xdc_archive`         | -                   |
| xdc-testnet     | `xdc-testnet` |         51 |         51 | XDPoS                       | No         | -                     | -                   |

## Layer 2 networks

| Network                     | Preset                    |  Chain ID | Network ID | Consensus                   | Engine API | Archive preset               | Other presets |
| --------------------------- | ------------------------- | --------: | ---------: | --------------------------- | ---------- | ---------------------------- | ------------- |
| Automata Mainnet            | `automata-mainnet`        |     65536 |      65536 | OP Stack                    | Yes        | -                            | -             |
| BOB                         | `bob-mainnet`             |     60808 |      60808 | OP Stack                    | Yes        | -                            | -             |
| Boba Mainnet                | `boba-mainnet`            |       288 |        288 | OP Stack                    | Yes        | -                            | -             |
| Boba Sepolia Testnet        | `boba-sepolia`            |     28882 |      28882 | OP Stack                    | Yes        | -                            | -             |
| Camp Network Testnet V2     | `camp-sepolia`            |    325000 |     325000 | OP Stack                    | Yes        | -                            | -             |
| Celo Sepolia Testnet        | `celo-sep-sepolia`        |  11142220 |   11142220 | OP Stack                    | Yes        | -                            | -             |
| Cyber Mainnet               | `cyber-mainnet`           |      7560 |       7560 | OP Stack                    | Yes        | -                            | -             |
| Cyber Testnet               | `cyber-sepolia`           | 111557560 |  111557560 | OP Stack                    | Yes        | -                            | -             |
| Ethernity                   | `ethernity-mainnet`       |       183 |        183 | OP Stack                    | Yes        | -                            | -             |
| Fraxtal                     | `fraxtal-mainnet`         |       252 |        252 | OP Stack                    | Yes        | -                            | -             |
| Funki                       | `funki-mainnet`           |     33979 |      33979 | OP Stack                    | Yes        | -                            | -             |
| Funki Sepolia Testnet       | `funki-sepolia`           |   3397901 |    3397901 | OP Stack                    | Yes        | -                            | -             |
| GIWA Sepolia Testnet        | `giwa-sepolia`            |     91342 |      91342 | OP Stack                    | Yes        | -                            | -             |
| HashKey Chain               | `hashkeychain-mainnet`    |       177 |        177 | OP Stack                    | Yes        | -                            | -             |
| Ink                         | `ink-mainnet`             |     57073 |      57073 | OP Stack                    | Yes        | -                            | -             |
| Ink Sepolia                 | `ink-sepolia`             |    763373 |     763373 | OP Stack                    | Yes        | -                            | -             |
| Linea Mainnet               | `linea-mainnet`           |     59144 |      59144 | Clique (proof of authority) | No         | `linea-mainnet_archive`      | -             |
| Linea Sepolia               | `linea-sepolia`           |     59141 |      59141 | Clique (proof of authority) | No         | `linea-sepolia_archive`      | -             |
| Lisk                        | `lisk-mainnet`            |      1135 |       1135 | OP Stack                    | Yes        | -                            | -             |
| Lisk Sepolia Testnet        | `lisk-sepolia`            |      4202 |       4202 | OP Stack                    | Yes        | -                            | -             |
| Lyra Chain                  | `lyra-mainnet`            |       957 |        957 | OP Stack                    | Yes        | -                            | -             |
| Metal L2                    | `metal-mainnet`           |      1750 |       1750 | OP Stack                    | Yes        | -                            | -             |
| Metal L2 Testnet            | `metal-sepolia`           |      1740 |       1740 | OP Stack                    | Yes        | -                            | -             |
| Mint Mainnet                | `mint-mainnet`            |       185 |        185 | OP Stack                    | Yes        | -                            | -             |
| Mode                        | `mode-mainnet`            |     34443 |      34443 | OP Stack                    | Yes        | -                            | -             |
| Mode Testnet                | `mode-sepolia`            |       919 |        919 | OP Stack                    | Yes        | -                            | -             |
| OP Mainnet                  | `op-mainnet`              |        10 |         10 | OP Stack                    | Yes        | `op-mainnet_archive`         | -             |
| OP Sepolia Testnet          | `op-sepolia`              |  11155420 |   11155420 | OP Stack                    | Yes        | `op-sepolia_archive`         | -             |
| Orderly Mainnet             | `orderly-mainnet`         |       291 |        291 | OP Stack                    | Yes        | -                            | -             |
| Ozean Poseidon Testnet      | `ozean-sepolia`           |   7849306 |    7849306 | OP Stack                    | Yes        | -                            | -             |
| Pivotal Sepolia             | `pivotal-sepolia`         |     16481 |      16481 | OP Stack                    | Yes        | -                            | -             |
| Polynomial                  | `polynomial-mainnet`      |      8008 |       8008 | OP Stack                    | Yes        | -                            | -             |
| RACE Mainnet                | `race-mainnet`            |      6805 |       6805 | OP Stack                    | Yes        | -                            | -             |
| RACE Testnet                | `race-sepolia`            |      6806 |       6806 | OP Stack                    | Yes        | -                            | -             |
| Redstone                    | `redstone-mainnet`        |       690 |        690 | OP Stack                    | Yes        | -                            | -             |
| Settlus Mainnet             | `settlus-mainnet-mainnet` |      5371 |       5371 | OP Stack                    | Yes        | -                            | -             |
| Settlus Sepolia             | `settlus-sepolia-sepolia` |      5373 |       5373 | OP Stack                    | Yes        | -                            | -             |
| Shape                       | `shape-mainnet`           |       360 |        360 | OP Stack                    | Yes        | -                            | -             |
| Shape Sepolia Testnet       | `shape-sepolia`           |     11011 |      11011 | OP Stack                    | Yes        | -                            | -             |
| Soneium                     | `soneium-mainnet`         |      1868 |       1868 | OP Stack                    | Yes        | -                            | -             |
| Soneium Testnet Minato      | `soneium-minato-sepolia`  |      1946 |       1946 | OP Stack                    | Yes        | -                            | -             |
| Superseed                   | `sseed-mainnet`           |      5330 |       5330 | OP Stack                    | Yes        | -                            | -             |
| surge-hoodi                 | `surge-hoodi`             |    763375 |     763375 | Taiko                       | Yes        | -                            | -             |
| Swan Chain Mainnet          | `swan-mainnet`            |       254 |        254 | OP Stack                    | Yes        | -                            | -             |
| Taiko Alethia               | `taiko-alethia`           |    167000 |     167000 | Taiko                       | Yes        | -                            | -             |
| Taiko Hoodi                 | `taiko-hoodi`             |    167013 |     167013 | Taiko                       | Yes        | -                            | -             |
| Binary Mainnet              | `tbn-mainnet`             |       624 |        624 | OP Stack                    | Yes        | -                            | -             |
| Binary Sepolia              | `tbn-sepolia`             |       625 |        625 | OP Stack                    | Yes        | -                            | -             |
| Unichain                    | `unichain-mainnet`        |       130 |        130 | OP Stack                    | Yes        | -                            | -             |
| Unichain Sepolia Testnet    | `unichain-sepolia`        |      1301 |       1301 | OP Stack                    | Yes        | -                            | -             |
| World Chain                 | `worldchain-mainnet`      |       480 |        480 | OP Stack                    | Yes        | `worldchain-mainnet_archive` | -             |
| World Chain Sepolia Testnet | `worldchain-sepolia`      |      4801 |       4801 | OP Stack                    | Yes        | `worldchain-sepolia_archive` | -             |
| Xterio Chain (ETH)          | `xterio-eth-mainnet`      |   2702128 |    2702128 | OP Stack                    | Yes        | -                            | -             |
| Zora                        | `zora-mainnet`            |   7777777 |    7777777 | OP Stack                    | Yes        | -                            | -             |
| Zora Sepolia Testnet        | `zora-sepolia`            | 999999999 |  999999999 | OP Stack                    | Yes        | -                            | -             |

## Development networks

| Network   | Preset      | Chain ID | Network ID | Consensus | Engine API | Archive preset | Other presets          |
| --------- | ----------- | -------: | ---------: | --------- | ---------- | -------------- | ---------------------- |
| Spaceneth | `spaceneth` |       99 |         99 | NethDev   | No         | -              | `spaceneth_persistent` |

_Engine API_ is _Yes_ for a network whose node follows a consensus client, or a rollup client on layer 2, through the Engine API.
