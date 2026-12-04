---
title: Hosted accounts and send policy
description: Keep the complete state of selected accounts in memory with --host-accounts, and refuse transactions that break a rule file with --send-policy-rules.
sidebar_position: 5
---

Two options change how the Nethermind light client handles specific accounts:

- `--host-accounts` keeps the complete, verified state of the accounts you list in memory.
- `--send-policy-rules` checks every submitted transaction against a rule file and refuses the ones that break it.

:::info Trust model
The light client trusts one checkpoint, a finalized beacon block root, and the Ethereum sync committee that signs every update after it. `latest` is an optimistic head signed by the sync committee and can be reorganized. `finalized` needs a verified finality proof signed by at least two-thirds of the 512-member sync committee. Blocks, receipts and state come from P2P peers and are served only after they verify against these authenticated roots. Hosted account snapshots follow the same rules. See [Trust model](trust-model.md).
:::

## Hosted accounts

### What it keeps

For each listed account, the light client keeps a snapshot of the balance, nonce, bytecode and **all nonzero storage slots**, not only the slots that RPC requests have touched. The snapshot:

- stays in RAM without cache eviction,
- keeps only the latest completed version of each account,
- is not saved to disk, so a restart downloads it again,
- follows the authenticated optimistic `latest` head.

No accounts are hosted by default. A hosted account keeps all of its storage in RAM, so list only the accounts you need.

### Enable it

Pass a comma-separated list of `0x`-prefixed, 20-byte hex addresses. Spaces around entries are trimmed and duplicates are ignored. An invalid entry stops startup.

```bash
docker run -d --name nethermind-lc --restart unless-stopped \
  -p 127.0.0.1:8545:8545 \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9050:9050/tcp -p 9050:9050/udp -p 9051:9051/udp \
  -v nethermind-lc-sepolia:/data \
  nethermindeth/nethermind:light-client-1.0.2 \
  --network sepolia \
  --host-accounts 0x1111111111111111111111111111111111111111,0x2222222222222222222222222222222222222222
```

Replace the example addresses with your own.

### How snapshots stay current

A worker per account follows the authenticated `latest` head. It wakes on each new head and retries every second. Up to 4 accounts refresh at once, so a slow account does not hold up the others, and heads that arrive during a refresh are merged into the next one. Each refresh takes a fresh account proof and reuses storage and bytecode whose roots and hashes have not changed. When storage changes, the light client updates it from [EIP-7928](https://eips.ethereum.org/EIPS/eip-7928) block access lists from the block where they activate. Otherwise it tries an incremental SNAP/1 trie update, and falls back to a complete verified range download. A new snapshot replaces the old one in one step, and only after all its data has verified. If a refresh fails, the previous snapshot stays in place at its original root.

The light client answers from a snapshot only when it matches the authenticated data: account fields when the snapshot's state root equals the selected head's state root, storage when the snapshot's storage root equals the authenticated account's storage root, and bytecode when the code hash matches. Other accounts, historical blocks, and requests made while a snapshot catches up use the regular proof-backed P2P path. `eth_getProof` always requests its witnesses from peers.

### Monitor hosted accounts

`GET /status` lists each hosted account under `hostedAccounts` with these fields: `address`, `blockNumber`, `blockHash`, `stateRoot`, `storageSlots`, `codeBytes`, `current`, `stage`, `refreshBlock` and `lastError`.

`current: true` means a completed snapshot exists and its state root equals the state root of the reported `latest` head. It does not mean `latest` is fresh; check `latest.fresh` separately.

Two metrics track hosted accounts:

- `nethermind_light_client_hosted_accounts`, with label `state` set to `total`, `current` or `failed`.
- `nethermind_light_client_hosted_storage_slots`: nonzero storage slots across all snapshots.

## Send policy

`--send-policy-rules <path>` makes the light client check each submitted transaction against a SendPolicy rule file. Without the option, the light client relays submissions without a policy check.

The light client does not sign transactions and stores no signing keys. The policy decides from the signed transaction bytes, recovering the sender and any authorization authorities from the signatures; it does not simulate the transaction.

### Where the check runs

The check applies to `eth_sendRawTransaction` and `eth_sendRawTransactionSync`. It runs after the light client's own validation of the transaction and before the relay to execution peers.

A refused transaction returns error `-32003` with a message that starts with `send policy,` and names the reason, for example:

```text
send policy, unlisted destination 0x…, add 'to 0x…'
```

The full Nethermind node returns `-32000` for the same refusal. The light client also returns `-32003` when its own validation fails, for example on an invalid encoding, a fork-rule violation or a frame-transaction validation failure, so match on the `send policy,` prefix to tell them apart.

### Rule file

The light client uses the rule format of the Nethermind SendPolicy plugin. The file is plain text with one rule per line. Text after `#` is a comment, and keywords are case-sensitive.

| Rule                       | Meaning                                                                                                                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `from <address>`           | A guarded account. The policy checks transactions it sends and EIP-7702 authorizations it signs, including authorizations carried by another sender. Other transactions are not checked. |
| `to <address> [<max wei>]` | A destination a guarded sender may call, up to the per-transaction value limit, which defaults to zero. Recognized token calls must still pass the beneficiary and `grant` checks.       |
| `token <address>`          | A destination where a guarded sender may make only decoded token calls, with no value.                                                                                                   |
| `grant <address>`          | An address that may receive tokens, an allowance or a guarded account's EIP-7702 delegation.                                                                                             |
| `fee <max wei>`            | Ceiling on gas limit times max fee per gas.                                                                                                                                              |
| `cap <max wei> <seconds>`  | The most value plus fee ceiling one guarded sender may submit through this node in any period of that length.                                                                            |

Example:

```text
# Guard this sender
from 0x1111111111111111111111111111111111111111
# It may call this contract with up to 0.1 ETH per transaction
to 0x2222222222222222222222222222222222222222 100000000000000000
# Fee ceiling per transaction: 0.01 ETH
fee 10000000000000000
# At most 1 ETH of value plus fees per day
cap 1000000000000000000 86400
```

Guarded senders cannot submit frame transactions, contract creations or blob transactions. For the full rule reference and examples, see [Send policy](../ai/send-policy.md).

### Run with a rule file

Put the rule file in its own directory and mount the directory, not the single file. The cap journal is written next to the rule file as `<path>.journal`, and updates replace the file inside that directory. The container runs as UID `1654`, so the directory must be writable by that user.

```bash
mkdir -p ./send-policy
cp rules.txt ./send-policy/rules.txt
sudo chown -R 1654:1654 ./send-policy

docker run -d --name nethermind-lc --restart unless-stopped \
  -p 127.0.0.1:8545:8545 \
  -p 30303:30303/tcp -p 30303:30303/udp \
  -p 9050:9050/tcp -p 9050:9050/udp -p 9051:9051/udp \
  -v nethermind-lc-sepolia:/data \
  -v "$PWD/send-policy:/send-policy" \
  nethermindeth/nethermind:light-client-1.0.2 \
  --network sepolia \
  --send-policy-rules /send-policy/rules.txt
```

### Behavior to know

- **Startup.** If the path is empty, or the rule file is missing, unreadable or cannot be parsed, startup fails before the RPC listener starts. The policy is never silently disabled.
- **Updates.** Write a temporary file in the same directory, close it, then atomically rename it over the rule file. In-place writes can expose incomplete rules.
- **Bad file at runtime.** The policy fails closed. It keeps the guarded senders of the last good file, drops its destinations, grants, fee and cap, and logs an error. It then refuses every transaction from those senders or with a guarded authorization. Other senders stay unchecked. A later valid file restores normal checks.
- **Caps are per node.** A `cap` counts only transactions submitted through this light client. Transactions sent elsewhere are not counted, so a cap is not a wallet-wide spend limit.
- **Only the rule path is configurable.** The light client sets the rule path and nothing else. The SendPolicy `WarnOnly` and `JournalPath` settings of the full node are not available.

_Last verified: Nethermind light client 1.0.2_

<!-- facts: LC-0206, LC-0209, NEW-W2LightClient-0026, LC-0067, LC-0068, NEW-W2LightClient-0024, NEW-W2LightClient-0001, NEW-W2LightClient-0002, NEW-W2LightClient-0006, NEW-W2LightClient-0042, LC-0035, LC-0002, NEW-W2LightClient-0007, LC-0118, NEW-W2LightClient-0041, LC-0133, LC-0134, NEW-W2LightClient-0019, SP-0074, NEW-W2LightClient-0011, SP-0048, NEW-W2LightClient-0008, SP-0076, SP-0077, LC-0098, SP-0066, NEW-W2LightClient-0010, SP-0075, SP-0033, SP-0011, SP-0012, SP-0013, SP-0014, SP-0016, SP-0017, SP-0018, SP-0055, SP-0044, LC-0006, NEW-W2LightClient-0009, SP-0046, SP-0062, NEW-W2LightClient-0052, SP-0034, SP-0035, SP-0053, SP-0037 -->
