---
title: Archive snapshots
description: Restore a published Mainnet or Gnosis flat archive using a manifest, checksum, and Nethermind's Snapshot plugin.
sidebar_position: 9
---

Published flat archive snapshots are available for Mainnet and Gnosis, with a separate option that includes historical-proof commitments. They require Nethermind 2.1.0 or later. This guide targets 2.3.0.

Use a snapshot when you need an [archive database](./archive-nodes.md). For a fresh non-archive node, see [Snap sync](./sync.md#snap-sync).

## Available snapshots

Read the manifest for the network and archive type you need:

| Network | Archive                                                                                 | Archive with historical proofs                                                                 |
| ------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Mainnet | [Manifest](https://mainnet-archive-snapshot.nethermind.dev/mainnet/archive/latest.json) | [Manifest](https://mainnet-archive-snapshot.nethermind.dev/mainnet/archive-proofs/latest.json) |
| Gnosis  | [Manifest](https://mainnet-archive-snapshot.nethermind.dev/gnosis/archive/latest.json)  | [Manifest](https://mainnet-archive-snapshot.nethermind.dev/gnosis/archive-proofs/latest.json)  |

The manifests supply the artifact URL, SHA-256 checksum, download size, snapshot head, minimum client version, `snapshotConfig`, and `requiredNodeFlags`. Read one manifest once and use the URL and checksum from that same copy.

## Choosing a snapshot

The ordinary archive contains flat historical state. The proof variant also supplies commitments for [historical `eth_getProof`](./archive-nodes.md#historical-proofs).

For a proof snapshot, enable `FlatDb.ArchiveProofServeEnabled` to serve covered heights and `FlatDb.ArchiveProofBuildEnabled` to keep building commitments for new history. Leave `FlatDb.ArchiveProofRecentEpochs=0` if you intend to keep all commitment epochs.

The Mainnet archive manifest fetched on December 4, 2026 describes approximately 2.2 TB of extracted data. Use the manifest's current size and restore-footprint fields when planning capacity, rather than treating that example as a fixed storage requirement.

## Restoring with the Snapshot plugin

:::danger
Use an empty database directory. If a database exists and the snapshot checkpoint is below `Extracted`, the plugin waits five seconds, deletes that database, and starts the restore again. A checkpoint of `Extracted` or later skips snapshot initialization. Remove the snapshot options after completion.
:::

Keep the data directory and snapshot checkpoint directory on persistent storage. Use the same network preset and data directory after the restore.

| Option                          | Default        | Restore choice                                          |
| ------------------------------- | -------------- | ------------------------------------------------------- |
| `Snapshot.Enabled`              | `false`        | `true` during restoration                               |
| `Snapshot.Streaming`            | `false`        | `true` to extract without storing the archive           |
| `Snapshot.StreamingConnections` | `4`            | Between `1` and `16`; the published examples select `8` |
| `Snapshot.StripComponents`      | `1`            | Match the archive's top-level directory structure       |
| `Snapshot.SnapshotFileName`     | `snapshot.zip` | Set the manifest's `.tar.zst` artifact name             |
| `Snapshot.DownloadUrl`          | Unset          | Use the manifest URL                                    |
| `Snapshot.Checksum`             | Unset          | Use the manifest's SHA-256 value                        |

Streaming requires `Snapshot.SnapshotFileName` to end in `.tar`, `.zst`, `.zstd`, or `.gz`; `.bz2`, `.xz`, and `.zip` are rejected. Parallel download connections are used when the server supports range requests.

### Latest snapshot for automation

For example, fetch the Gnosis archive manifest with `curl` and extract the required values with `jq`:

```bash
curl -fsS \
  https://mainnet-archive-snapshot.nethermind.dev/gnosis/archive/latest.json \
  -o gnosis-archive-manifest.json

jq '{artifact, url, sha256, sizeBytes, headBlock, minNethermindVersion, requiredNodeFlags}' \
  gnosis-archive-manifest.json
```

Review these values before starting the restore. The following Bash command uses that saved manifest:

```bash
manifest=gnosis-archive-manifest.json
nethermind --config gnosis_archive --data-dir /var/lib/nethermind \
  --FlatDb.Enabled true \
  --FlatDb.HistoryEnabled true \
  --Snapshot.Enabled true \
  --Snapshot.Streaming true \
  --Snapshot.StreamingConnections 8 \
  --Snapshot.StripComponents 1 \
  --Snapshot.SnapshotFileName "$(jq -er '.artifact' "$manifest")" \
  --Snapshot.DownloadUrl "$(jq -er '.url' "$manifest")" \
  --Snapshot.Checksum "$(jq -er '.sha256' "$manifest")"
```

For Mainnet, use its manifest and `mainnet_archive` preset together. For a proof variant, add the proof switches described above. Configure your [consensus connection](../get-started/running-node/consensus-clients.md), or the [built-in beacon node](../get-started/running-node/built-in-beacon-node.md) where appropriate, for continued synchronization.

Successful streaming extraction logs:

```text
Database successfully initialized from streamed snapshot.
```

Without `Snapshot.Checksum`, the plugin warns `Snapshot checksum is not configured.` Always supply the manifest's checksum.

## Disk and time

Streaming buffers up to `(connections + 1) × 64 MiB`. At `8` connections that is `576 MiB`; this is the download buffer budget, not a total process-memory limit.

A streaming restore resumes dropped connections within the same run, but cannot resume extraction across a node restart. A restart deletes the partial database and starts over. If you need a retained archive download, set `Snapshot.Streaming=false` and reserve space for both the archive and extraction.

Use the manifest's `restoreFootprint` and `sizeBytes` for disk planning, and leave additional headroom for database growth.

## Manual download

You can download and verify the artifact before extracting it. For the saved Gnosis manifest:

```bash
url=$(jq -er '.url' gnosis-archive-manifest.json)
artifact=$(jq -er '.artifact' gnosis-archive-manifest.json)
sha256=$(jq -er '.sha256' gnosis-archive-manifest.json)
curl -fL -C - "$url" -o "$artifact"
printf '%s  %s\n' "${sha256#0x}" "$artifact" | sha256sum -c -
```

Stop Nethermind and use an empty destination matching your preset. Extract the archive as the user that runs the node:

```bash
DB=/var/lib/nethermind/nethermind_db/gnosis_archive
mkdir -p "$DB"
tar -I zstd -xf "$artifact" -C "$DB" --strip-components=1
```

Start with `--config gnosis_archive --data-dir /var/lib/nethermind`, without `Snapshot.*` options. The preset enables flat state and flat history.

## Troubleshooting

| Symptom                                  | What to check                                                                                                                                                                 |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Streaming reports an unsupported archive | Set `Snapshot.SnapshotFileName` to the `.tar.zst` artifact, not the default `snapshot.zip`.                                                                                   |
| Restore restarts from the beginning      | Check whether the process restarted during streaming.                                                                                                                         |
| Checksum verification fails              | Match the URL and checksum from one saved manifest. Streaming failure deletes the extracted database and the node can continue without the snapshot; stop it before retrying. |
| Existing database disappears             | Check whether snapshot initialization remained enabled with a checkpoint below `Extracted`.                                                                                   |

_Last verified: Nethermind 2.3.0_
<!-- facts: CFG-0418, CFG-0419, CFG-0420, CFG-0421, CFG-0422, CFG-0423, CFG-0424, CFG-0425, FLAT-0022, FLAT-0023, FLAT-0029, FLAT-0119, OPS-0133, CLI-0001, CLI-0003, CLI-0276, CLI-0277, CLI-0658, CLI-0659, CLI-0660, CLI-0662, CLI-0663, CLI-0664, CLI-0665, BCN-0086, BCN-0104, BCN-0105, NEW-W1Fundamentals-0010, NEW-W1Fundamentals-0015, NEW-W1Fundamentals-0016, NEW-W1Fundamentals-0017, NEW-W1Fundamentals-0018, NEW-W1Fundamentals-0019, NEW-W1Fundamentals-0020, exec:s1-help.txt -->
