---
title: Networking and resource limits
description: Diagnose missing Nethermind peers, distinguish execution and beacon ports, and correct open-file limits for the actual launch environment.
sidebar_position: 4
---

## NoPeers or no useful peers

`NoPeers` means the execution peer count is zero.
`SyncDegraded` applies to a post-Merge node with terminal total difficulty (TTD) set that is still syncing in `SyncMode.Disconnected`, with no useful peers; investigate connectivity before deleting its database.

Check the network preset, firewall rules, container port publication, and advertised address.
Use the [security guidance](../fundamentals/security.md) when deciding which ports to expose.
Do not expose the Engine API to solve peer-discovery problems.

| Traffic                   | Configuration            | Default     |
| ------------------------- | ------------------------ | ----------- |
| Execution P2P             | `Network.P2PPort`        | TCP `30303` |
| Execution discovery       | `Network.DiscoveryPort`  | UDP `30303` |
| Built-in beacon P2P       | `BeaconChain.P2PPort`    | TCP `9060`  |
| Built-in beacon discovery | `BeaconChain.Discv5Port` | UDP `9060`  |

The built-in beacon node uses separate peers and ports from the execution layer.
For that mode, also follow the [beacon networking guide](../get-started/running-node/built-in-beacon-node.md).

Review `Network.OnlyStaticPeers` if you intentionally restrict peers: its default is `false`, and `Network.StaticPeers` defaults to `null`.
The default maximum active execution peer count is `50`.
For peer inspection methods, see the [Net](../interacting/json-rpc-ns/net.md) and [Admin](../interacting/json-rpc-ns/admin.md) RPC references; check module exposure before using administrative methods.

## Address already in use

Identify which process or container owns the conflicting listener.
Stop the unintended instance or assign distinct ports, then update any dependent client endpoint and firewall mapping.
Check execution P2P, discovery, JSON-RPC, and beacon listeners separately rather than changing every port at once.

## Too many open files

Change the open-file limit in the environment that actually launches Nethermind, not only in an unrelated terminal.
For Linux login sessions, PAM's `nofile` limits apply per login for that session and match the running user's identity, not a process name.
Use the account that runs Nethermind when editing `/etc/security/limits.d/` configuration as an administrator; see [limits.conf](https://man7.org/linux/man-pages/man5/limits.conf.5.html).

For a systemd service, set `LimitNOFILE=` in the unit; otherwise the service takes `DefaultLimitNOFILE=` from `systemd-system.conf`.
For Docker Compose, set the service's `ulimits.nofile` soft and hard limits; [Compose's ulimits reference](https://docs.docker.com/reference/compose-file/container-spec/#ulimits) documents the mapping.
Choose limits consistent with the host policy, then restart through the same launch mechanism and check the resulting process limits.

Use an administrator-owned editor or privileged file-writing tool for root-owned limit configuration.

_Last verified: Nethermind 2.3.0_
<!-- facts: OPS-0044, OPS-0045, OPS-0046, CFG-0358, CFG-0362, BCN-0006, BCN-0007, NEW-W1OpsValidators-0002, NEW-W1OpsValidators-0017, NEW-W1OpsValidators-0018 -->
