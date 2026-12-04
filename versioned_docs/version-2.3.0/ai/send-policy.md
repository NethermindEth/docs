---
title: Restrict transaction submission with SendPolicy
description: Set node-local transaction rules for destinations, token recipients, delegation, fees and rolling submission caps.
sidebar_position: 3
---

SendPolicy is an opt-in full-node plugin that checks transactions submitted through the node's JSON-RPC send paths against a local rule file. It can restrict guarded senders' destinations, native value, token beneficiaries, EIP-7702 delegation targets and maximum outflow.

It does not simulate contract execution. Rules inspect signed transaction data; they cannot predict every effect of a contract call or turn a node-local cap into a wallet-wide spending limit.

## Where checks apply

| Interface                                                                               | Policy path                                                                                 | Refusal code   |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------- |
| Full-node `eth_sendRawTransaction`                                                      | Decodes the transaction and sends it through the policy-wrapped transaction sender.         | `-32000`       |
| Full-node `eth_sendRawTransactionSync`                                                  | Calls `eth_sendRawTransaction` before waiting for a receipt, so the same policy applies.    | `-32000`       |
| Full-node `eth_sendTransaction`                                                         | Signs, or retains a supplied signature, before using the policy-wrapped transaction sender. | `-32000`       |
| Nethermind light client 1.0.2 `eth_sendRawTransaction` and `eth_sendRawTransactionSync` | Optional policy relay checks the validated transaction before broadcasting.                 | `-32003`       |
| MCP                                                                                     | No transaction submission exists. Read tools and simulations do not use SendPolicy.         | Not applicable |

Peer transactions and transactions re-added after a reorganization enter the pool directly and bypass these checks. A cap counts submissions through this node, not transactions sent elsewhere.

Only senders named by `from` receive sender checks. An unlisted sender can still carry an EIP-7702 authorization from a guarded account; the policy checks only that delegation's grant, not the unlisted sender's destination, value, fee or cap.

## Enable the full-node plugin

Create a rules file before enabling the plugin. Add these options to your normal full-node launch configuration:

```bash
nethermind --config mainnet --SendPolicy.Enabled true --SendPolicy.RulesPath "$PWD/send-policy.rules"
```

A missing or unusable rules file stops startup. For a JSON configuration, merge this category into the node's configuration file:

```json
{
  "SendPolicy": {
    "Enabled": true,
    "RulesPath": "/absolute/path/to/send-policy.rules",
    "JournalPath": "/absolute/path/to/send-policy.journal",
    "WarnOnly": false
  }
}
```

| Key                      | Default | Purpose                                                    | Environment variable                      |
| ------------------------ | ------- | ---------------------------------------------------------- | ----------------------------------------- |
| `SendPolicy.Enabled`     | `false` | Enable the plugin.                                         | `NETHERMIND_SENDPOLICYCONFIG_ENABLED`     |
| `SendPolicy.RulesPath`   | `null`  | Rule file; required when enabled.                          | `NETHERMIND_SENDPOLICYCONFIG_RULESPATH`   |
| `SendPolicy.JournalPath` | `null`  | Cap journal; if unset, use the rules path plus `.journal`. | `NETHERMIND_SENDPOLICYCONFIG_JOURNALPATH` |
| `SendPolicy.WarnOnly`    | `false` | Log violations but submit anyway.                          | `NETHERMIND_SENDPOLICYCONFIG_WARNONLY`    |

:::warning
`WarnOnly=true` observes violations; it does not prevent them. The node logs `would refuse` and forwards the transaction, including submissions over the cap.
:::

## Rule file format

Use plain text, not JSON. Put one rule on each line; whitespace separates arguments, and `#` starts a comment. Keywords are case-sensitive. Blank and comment-only lines have no effect.

| Rule                       | Fields                                                               | Meaning                                                                                                                                                                 |
| -------------------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `from <address>`           | Sender address                                                       | Guard this account's transactions and its EIP-7702 authorizations, including authorizations in another sender's transaction. Repeat for each account.                   |
| `to <address> [<max wei>]` | Top-level destination; optional per-transaction native-value ceiling | Permit this destination, with a default value ceiling of zero. Recognized token calls still undergo calldata and beneficiary-grant checks; other calldata is permitted. |
| `token <address>`          | Top-level destination                                                | Permit only recognized token selectors, with zero native value. This rule does not verify that the contract implements a token standard.                                |
| `grant <address>`          | Token recipient, allowance operator or delegation code address       | Permit the decoded beneficiary or a guarded authority's EIP-7702 delegation target. This does not replace a `to` or `token` destination rule.                           |
| `fee <max wei>`            | Maximum fee ceiling                                                  | Refuse when `gas limit × max fee per gas` exceeds this value. This is the maximum fee, not the actual mined fee.                                                        |
| `cap <max wei> <seconds>`  | Maximum outflow; rolling period in seconds                           | Limit each guarded sender's submissions through this node to native value plus fee ceiling over the period. Token quantities do not count.                              |

Wei amounts must use decimal ASCII digits and fit an unsigned 256-bit integer. Seconds must be a positive unsigned 64-bit integer. Do not use hex, signs or zero seconds.

A destination can have only one `to` or `token` rule. A file can have at most one `fee` and one `cap`; repeated `from` and `grant` entries are harmless. Invalid rules report `line <number>: <reason>`.

### Example adapted from the released tests

Replace these illustrative addresses with your own reviewed addresses before using this policy. The structure follows the [2.3.0 test fixture](https://github.com/NethermindEth/nethermind/blob/2.3.0/src/Nethermind/Nethermind.SendPolicy.Plugin.Test/SendPolicyTxSenderTests.cs#L45-L53): a guarded owner, a value-limited destination, another destination, a beneficiary grant, a fee ceiling and a token-only destination.

```text
# Guarded owner
from 0x1111111111111111111111111111111111111111

# Destination allowed up to one ether of native value per transaction
to 0x2222222222222222222222222222222222222222 1000000000000000000

# Destination allowed with zero native value; token beneficiary checks still apply
to 0x3333333333333333333333333333333333333333

# Beneficiary allowed for recognized token calls and delegation
grant 0x4444444444444444444444444444444444444444

fee 10000000000000000

# Only recognized token calls, zero native value
token 0x0000000000000000000000000000000000001155
```

The cap test appends this rule:

```text
cap 1000360000000000000 3600
```

Its two half-ether submissions, each with a fee ceiling of 60,000 gas at 3 gwei, fit the cap. A third submission in the same period fails; the test permits it after 3,601 seconds. The cap includes maximum fees, not just transferred value.

### Token selectors and revocations

At a `token` destination, the policy accepts only these selectors. At a `to` destination, recognized selectors still receive the same beneficiary checks.

| Function signature                                                 | Selector     | Beneficiary argument, zero-based |
| ------------------------------------------------------------------ | ------------ | -------------------------------- |
| `approve(address,uint256)`                                         | `0x095ea7b3` | `0`                              |
| `increaseAllowance(address,uint256)`                               | `0x39509351` | `0`                              |
| `setApprovalForAll(address,bool)`                                  | `0xa22cb465` | `0`                              |
| `transfer(address,uint256)`                                        | `0xa9059cbb` | `0`                              |
| `transferFrom(address,address,uint256)`                            | `0x23b872dd` | `1`                              |
| `safeTransferFrom(address,address,uint256)`                        | `0x42842e0e` | `1`                              |
| `safeTransferFrom(address,address,uint256,bytes)`                  | `0xb88d4fde` | `1`                              |
| `safeTransferFrom(address,address,uint256,uint256,bytes)`          | `0xf242432a` | `1`                              |
| `safeBatchTransferFrom(address,address,uint256[],uint256[],bytes)` | `0x2eb2c2d6` | `1`                              |

The decoder reads a fixed ABI beneficiary word and requires that word and the following word. It does not decode or simulate all arguments, nested calls or contract effects.

`approve` to the zero address and `setApprovalForAll` with an all-zero second word pass without a grant. An `approve` with zero amount to a nonzero beneficiary still needs a grant because ERC-20 and ERC-721 share that selector. EIP-7702 delegation to the zero code address also needs no grant because it revokes delegation.

For guarded senders, frame transactions ([EIP-8141](https://eips.ethereum.org/EIPS/eip-8141), type `0x06`), contract creation and blob transactions fail before destination checks. A zero-value self-send with empty calldata and no authorization list skips destination and grant checks, but the fee rule and cap still apply.

## Journal and rule updates

With a `cap`, the node reserves outflow before forwarding a submission. It commits the reservation only when the inner sender accepts the transaction; rejected submissions release it. Same-sender, same-nonce replacements count once at their largest outflow. Submissions with node-managed nonces reserve separately until committed with their assigned nonce.

The journal defaults to `<RulesPath>.journal`. Each accepted capped submission records one space-separated line:

```text
<unix seconds> <sender address> <nonce> <max outflow wei>
```

Existing entries count after restart. Entries strictly older than the rolling period drop out; an entry exactly on the boundary still counts. The journal records nothing while no cap exists, so adding or lengthening a cap later cannot recover previously discarded or unrecorded submissions.

An unreadable or malformed journal, or a later write failure, refuses capped transactions with `journal unusable (<reason>)` unless `WarnOnly` bypasses enforcement. The journal error persists until restart. Preserve the journal when restarting if you need earlier accepted submissions to remain counted.

The node re-reads rule-file content on every send. Write and close a complete temporary file in the same directory, then atomically replace the configured rule file; an in-place edit can expose an incomplete but valid policy. At runtime, an unreadable or malformed rule file retains the last good guarded sender set and refuses guarded senders and guarded authorizations; other senders remain unchecked. A later valid file restores normal checks.

## Refusal messages

The usual full-node error is `-32000` with message `send policy, <refusal reason>`. For `eth_sendTransaction`, an unknown-account error can take precedence when the node has no key for the requested sender and did not retain a supplied signature. Do not assume every failed submission exposes a policy message.

| Refusal text or template                                                  | Meaning                                                                       |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `unlisted destination <address>, add 'to <address>'`                      | No destination rule permits this address. Review it before adding permission. |
| `value <wei> wei is over the limit <limit> of rule line <line>`           | The transaction exceeds the destination's native-value ceiling.               |
| `fee ceiling <wei> wei is over 'fee <max>'`                               | The maximum fee exceeds the rule.                                             |
| `only token calls are allowed at 'token <address>'`                       | Calldata is shorter than a selector at a token-only destination.              |
| `call 0x<selector> is not allowed at 'token <address>'`                   | The token-only rule does not recognize this selector.                         |
| `short calldata for a token call`                                         | The recognized call lacks required ABI words.                                 |
| `<address> may not receive tokens or an allowance, add 'grant <address>'` | The decoded beneficiary lacks a grant.                                        |
| `delegation of <authority> to <code> needs 'grant <code>'`                | A guarded authority's delegation target lacks a grant.                        |
| `frame transaction is not allowed`                                        | Guarded senders cannot submit frame transactions.                             |
| `contract creation is not allowed`                                        | Guarded senders cannot deploy contracts.                                      |
| `blob transaction is not allowed`                                         | Guarded senders cannot submit blob transactions.                              |
| `over 'cap <max> <seconds>': <wei> wei with this transaction`             | The rolling cap would be exceeded.                                            |
| `journal unusable (<reason>)`                                             | The cap journal cannot support enforcement.                                   |
| `rule file unusable (<reason>)`                                           | The current rule file cannot support enforcement.                             |

## Nethermind light client 1.0.2

The separate Nethermind light client accepts `--send-policy-rules <path>`. It reuses the rules and journal implementation around outgoing `eth_sendRawTransaction` and `eth_sendRawTransactionSync` broadcasts; without that option, it applies no send policy. It does not expose the full node's `WarnOnly` or `JournalPath` settings. Its refusal code is `-32003`, with the same `send policy, <reason>` message shape.

Trust model: the light client starts from a trusted checkpoint and authenticates beacon headers through sync-committee verification. `latest` is an optimistic head, not a finalized head; select `finalized` when you require finality. SendPolicy adds submission restrictions, not a different consensus trust model.

For setup, see [hosted accounts and send policy](../light-client/hosted-accounts-and-send-policy.md) and the [light-client trust model](../light-client/trust-model.md). Do not confuse this separate client with the full node's [built-in beacon node](../get-started/running-node/built-in-beacon-node.md).

_Last verified: Nethermind 2.3.0_
<!-- facts: GLANCE-0001, SP-0001, SP-0002, SP-0003, SP-0004, SP-0005, SP-0006, SP-0007, SP-0008, SP-0011, SP-0012, SP-0013, SP-0014, SP-0015, SP-0016, SP-0017, SP-0018, SP-0019, SP-0020, SP-0021, SP-0022, SP-0023, SP-0024, SP-0025, SP-0026, SP-0027, SP-0028, SP-0029, SP-0030, SP-0031, SP-0032, SP-0033, SP-0034, SP-0035, SP-0036, SP-0037, SP-0038, SP-0039, SP-0040, SP-0041, SP-0042, SP-0043, SP-0044, SP-0045, SP-0046, SP-0047, SP-0048, SP-0049, SP-0050, SP-0051, SP-0052, SP-0053, SP-0054, SP-0055, SP-0056, SP-0057, SP-0058, SP-0059, SP-0060, SP-0061, SP-0062, SP-0063, SP-0064, SP-0065, SP-0066, SP-0067, SP-0068, SP-0069, SP-0070, SP-0071, SP-0072, SP-0073, SP-0074, SP-0075, SP-0076, SP-0077, CFG-0401, CFG-0402, CFG-0403, CFG-0404, CLI-0001, CLI-0632, CLI-0634, LC-0043, LC-0055, LC-0067, LC-0068, NEW-W2AI-0006, NEW-W2AI-0007, NEW-W2AI-0008, NEW-W2LightClient-0008, exec:s1-help.txt -->
