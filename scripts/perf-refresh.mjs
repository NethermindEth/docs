#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { syncPerfTables } from './perf-tables.mjs';
import { siteRoot, validatePerfData } from './validate-perf-data.mjs';

const DAY = 86400;
const DOCUMENTED_VERSION = '2.3.0';
const CBT =
  'https://cbt-api-mainnet.analytics.production.platform.ethpandaops.io/api/v1/int_engine_new_payload';
const SYNCOOR = 'https://syncoor-data.ethpandaops.io/networks/';
const HARDWARE_COMMIT = '8e57f02c742b7c917de70a63c71477a1aef677ab';
const HARDWARE_API = `https://api.github.com/repos/ethpandaops/lab/contents/src/constants/eip7870.ts?ref=${HARDWARE_COMMIT}`;
const HARDWARE_URL = `https://github.com/ethpandaops/lab/blob/${HARDWARE_COMMIT}/src/constants/eip7870.ts`;
const HARDWARE_HASH = '7437f44178dca790c78086186957fc494ad994dbae026c0517ded1db079b745b';
const ENGINE_HARDWARE =
  'AMD Ryzen 7 7700 (8 cores/16 threads); 64 GB DDR5 5200 MT/s; 2×954 GB Samsung MZVL21T0HCLR-00B00 NVMe (RAID)';
const ENGINE_BOUNDARY =
  "End-to-end engine_newPayload response time as seen by the consensus client on the reference node. On the normal new-block path the response does not wait for the block's own state commit; commit and disk work that overlaps the response is not isolated or subtracted. Blocks already executed and repeated calls can be answered without executing again, and a request can include waits for a parent to commit or an earlier copy of the block to leave the processing queue.";
const hosts = new Set([new URL(CBT).host, new URL(SYNCOOR).host, 'api.github.com']);
const digest = value => createHash('sha256').update(value).digest('hex');
const serialize = value => `${JSON.stringify(value, null, 2)}\n`;
const isoDay = seconds => new Date(seconds * 1000).toISOString().slice(0, 10);

class RefreshUnavailable extends Error {}

async function publicJson(url) {
  const parsed = new URL(url);
  if (
    parsed.protocol !== 'https:' ||
    !hosts.has(parsed.host) ||
    parsed.username ||
    parsed.password
  ) {
    throw new Error(`Not an allowed public API: ${url}`);
  }
  const headers = {
    'User-Agent': 'Nethermind-docs-performance-refresh',
    Accept: 'application/json'
  };
  if (parsed.hostname === 'api.github.com' && process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  const response = await fetch(url, {
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(60000)
  });
  if (parsed.hostname === 'api.github.com' && [403, 429].includes(response.status)) {
    throw new Error(
      `${url}: GitHub API rate limit or access restriction (HTTP ${response.status}). Set GITHUB_TOKEN to use authenticated requests; if already set, check its access and wait for the rate limit to reset.`
    );
  }
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

function nonempty(value, field) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Source missing ${field}`);
  return value;
}

function finite(value, field, minimum = 0) {
  if (!Number.isFinite(value) || value < minimum) throw new Error(`Source has invalid ${field}`);
  return value;
}

function versionPolicy(get, log) {
  const versions = new Map();
  const comparisons = new Map();
  return raw => {
    if (versions.has(raw)) return versions.get(raw);
    const decision = (async () => {
      const parsed = raw.match(
        /^(?:Nethermind\/)?v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(?:\+([0-9A-Za-z.-]+))?(?:\/[^\s]+)?$/i
      );
      if (parsed?.[1] === DOCUMENTED_VERSION) {
        return { label: `Nethermind ${DOCUMENTED_VERSION}`, note: `Reported build: ${raw}.` };
      }
      const commit = parsed?.[2]?.match(/^([0-9a-f]{7,40})(?:-f)?$/i)?.[1]?.toLowerCase();
      if (parsed?.[1] === `${DOCUMENTED_VERSION}-preview` && commit) {
        const url = `https://api.github.com/repos/NethermindEth/nethermind/compare/${DOCUMENTED_VERSION}...${commit}`;
        if (!comparisons.has(commit)) comparisons.set(commit, get(url));
        const comparison = await comparisons.get(commit);
        if (!['ahead', 'behind', 'identical', 'diverged'].includes(comparison.status)) {
          throw new Error(`${url}: missing or unknown GitHub comparison status`);
        }
        if (comparison.status === 'behind' || comparison.status === 'identical') {
          return {
            label: `Nethermind ${DOCUMENTED_VERSION}-preview development builds (ancestors of the ${DOCUMENTED_VERSION} tag)`,
            commit,
            comparison_url: url,
            comparison_status: comparison.status,
            note: `Development build commit: ${commit}; reported build: ${raw}. GitHub comparison ${url}: ${comparison.status}, an ancestor of or identical to tag ${DOCUMENTED_VERSION}.`
          };
        }
      }
      log(
        `Skip out-of-scope Nethermind build: ${raw}; documented release is ${DOCUMENTED_VERSION}.`
      );
      return null;
    })();
    versions.set(raw, decision);
    return decision;
  };
}

function stageArchive(archives, prefix, evidence) {
  const contents = serialize(evidence);
  const archivedPath = `/data/performance/sources/${prefix}-${digest(contents)}.json`;
  archives.set(archivedPath, contents);
  return archivedPath;
}

// Linear interpolation between closest ranks (numpy.quantile default, method='linear'):
// position (n - 1) * p, interpolated between the two neighbouring sorted values.
function quantile(sorted, p) {
  const position = (sorted.length - 1) * p;
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

function summarize(common, values) {
  values.sort((a, b) => a - b);
  const stats = {
    median: quantile(values, 0.5),
    p95: quantile(values, 0.95),
    p99: quantile(values, 0.99),
    mean: values.reduce((sum, value) => sum + value, 0) / values.length,
    min: values[0],
    max: values[values.length - 1]
  };
  return Object.entries(stats).map(([statistic, value]) => ({
    ...common,
    id: `${common.id}-${statistic}`,
    statistic,
    value,
    sample_size: values.length
  }));
}

async function collectEngine({ from, to, get, archives, eligibleVersion }) {
  const rows = [];
  for (let start = from; start < to; start += DAY) {
    let token = '';
    const tokens = new Set();
    do {
      const query = new URLSearchParams({
        slot_start_date_time_gte: String(start),
        slot_start_date_time_lt: String(start + DAY),
        node_class_eq: 'eip7870-block-builder',
        meta_client_name_contains: 'utility',
        status_eq: 'VALID',
        meta_execution_implementation_eq: 'Nethermind',
        page_size: '10000'
      });
      if (token) query.set('page_token', token);
      const url = `${CBT}?${query}`;
      const page = await get(url);
      if (!Array.isArray(page.int_engine_new_payload))
        throw new Error(`${url}: missing int_engine_new_payload array`);
      for (const row of page.int_engine_new_payload) {
        if (String(row.meta_execution_implementation).toLowerCase() !== 'nethermind') continue;
        const version = nonempty(row.meta_execution_version, 'meta_execution_version');
        if (!(await eligibleVersion(version))) continue;
        const node = nonempty(row.meta_client_name, 'meta_client_name');
        if (
          !/^(?:ethpandaops\/(?:mainnet\/)?)?utility-mainnet-/.test(node) ||
          row.node_class !== 'eip7870-block-builder' ||
          row.status !== 'VALID'
        ) {
          throw new Error(`${url}: Nethermind observation outside requested cohort`);
        }
        rows.push({
          day: isoDay(start),
          node,
          version,
          slot: finite(row.slot, 'slot'),
          block_number: finite(row.block_number, 'block_number'),
          duration_ms: finite(row.duration_ms, 'duration_ms'),
          gas_used: finite(row.gas_used, 'gas_used')
        });
      }
      token = page.next_page_token ?? '';
      if (typeof token !== 'string' || (token && tokens.has(token)) || tokens.size >= 1000) {
        throw new Error(`${url}: invalid or looping pagination`);
      }
      tokens.add(token);
    } while (token);
  }
  if (!rows.length) {
    throw new RefreshUnavailable(
      `${CBT}: no eligible data in window ${isoDay(from)}–${isoDay(to - DAY)} for documented release ${DOCUMENTED_VERSION}.`
    );
  }
  const hardware = await get(HARDWARE_API);
  if (hardware.encoding !== 'base64' || typeof hardware.content !== 'string') {
    throw new Error(`${HARDWARE_API}: missing base64 hardware source`);
  }
  const hardwareSource = Buffer.from(hardware.content, 'base64').toString('utf8');
  if (digest(hardwareSource) !== HARDWARE_HASH)
    throw new Error('Pinned Lab hardware source hash mismatch');
  const cohorts = new Map();
  for (const row of rows) {
    const key = JSON.stringify([row.node, row.version]);
    if (!cohorts.has(key)) cohorts.set(key, []);
    cohorts.get(key).push(row);
  }
  const records = [];
  for (const [key, samples] of cohorts) {
    samples.sort(
      (a, b) =>
        a.day.localeCompare(b.day) ||
        a.slot - b.slot ||
        a.duration_ms - b.duration_ms ||
        a.block_number - b.block_number ||
        a.gas_used - b.gas_used
    );
    const query = new URLSearchParams({
      slot_start_date_time_gte: String(from),
      slot_start_date_time_lt: String(to),
      node_class_eq: 'eip7870-block-builder',
      meta_client_name_contains: 'utility',
      status_eq: 'VALID',
      meta_execution_implementation_eq: 'Nethermind'
    });
    const sourceUrl = `${CBT}?${query}`;
    const eligibility = await eligibleVersion(samples[0].version);
    const archivedPath = stageArchive(archives, 'engine', {
      source_url: sourceUrl,
      hardware_source_url: HARDWARE_URL,
      hardware_source_sha256: HARDWARE_HASH,
      hardware_source: hardwareSource,
      version_eligibility: eligibility,
      selection:
        'Nethermind only; one node and exact reported version per cohort; all VALID response observations, including repeated slots.',
      samples
    });
    records.push(
      ...summarize(
        {
          id: `engine-mainnet-${isoDay(from)}-${isoDay(to - DAY)}-${digest(key).slice(0, 16)}`,
          metric: 'engine_newPayload response time',
          boundary: ENGINE_BOUNDARY,
          unit: 'ms',
          window: { from: samples[0].day, to: samples[samples.length - 1].day },
          nethermind_version: eligibility.label,
          hardware: ENGINE_HARDWARE,
          network: 'mainnet',
          source_url: sourceUrl,
          archived_path: archivedPath,
          class: 'independent',
          fact_ids: [],
          notes: `Node: ${samples[0].node}. ${eligibility.note} All VALID responses in this cohort; repeated slots count as separate observations. Median, p95 and p99 use linear interpolation between closest ranks (numpy method='linear'). Response time excludes work after the Engine response and is not durable-chain throughput. Hardware: ${HARDWARE_URL}.`
        },
        samples.map(row => row.duration_ms)
      )
    );
  }
  return records;
}

function runHardware(info) {
  if (!info || typeof info !== 'object') throw new Error('Syncoor run missing system_info');
  return {
    cpu_model: nonempty(info.cpu_model, 'system_info.cpu_model'),
    cpu_cores: finite(info.cpu_cores, 'system_info.cpu_cores', 1),
    cpu_threads: finite(info.cpu_threads, 'system_info.cpu_threads', 1),
    total_memory: finite(info.total_memory, 'system_info.total_memory', 1)
  };
}

async function collectSyncoor({ from, to, get, archives, eligibleVersion }) {
  const records = [];
  for (const network of ['mainnet', 'sepolia', 'hoodi']) {
    const base = `${SYNCOOR}${network}/`;
    const sourceUrl = `${base}index.json`;
    const index = await get(sourceUrl);
    if (!Array.isArray(index.entries)) throw new Error(`${sourceUrl}: missing entries array`);
    finite(index.generated, 'syncoor index.generated');
    if (index.generated < to) {
      throw new RefreshUnavailable(
        `${sourceUrl}: stale index generated ${new Date(index.generated * 1000).toISOString()}; requested window through ${isoDay(to - DAY)} UTC requires data generated at or after ${new Date(to * 1000).toISOString()}.`
      );
    }
    const runs = index.entries.filter(
      entry =>
        String(entry.execution_client_info?.type).toLowerCase() === 'nethermind' &&
        Number.isFinite(entry.timestamp) &&
        entry.timestamp >= from &&
        entry.timestamp < to
    );
    if (!runs.length)
      throw new RefreshUnavailable(
        `${sourceUrl}: no eligible data in window (no Nethermind runs).`
      );
    const cohorts = new Map();
    for (const entry of runs) {
      const status = nonempty(entry.sync_info?.status, 'sync_info.status');
      const version = nonempty(
        entry.execution_client_info?.version,
        'execution_client_info.version'
      );
      if (!(await eligibleVersion(version))) continue;
      const image = nonempty(entry.execution_client_info?.image, 'execution_client_info.image');
      const mainFile = nonempty(entry.main_file, 'main_file');
      const runUrl = new URL(mainFile, base);
      if (!runUrl.href.startsWith(base) || runUrl.search || runUrl.hash)
        throw new Error('Unsafe syncoor main_file');
      const detail = await get(runUrl.href);
      if (
        detail.run_id !== entry.run_id ||
        detail.network !== network ||
        detail.execution_client_info?.type !== 'nethermind' ||
        detail.execution_client_info.version !== version ||
        detail.execution_client_info.image !== image
      ) {
        throw new Error(`${runUrl.href}: run identity differs from index`);
      }
      const hardware = runHardware(detail.system_info);
      const key = JSON.stringify([version, image, hardware]);
      if (!cohorts.has(key)) cohorts.set(key, []);
      cohorts.get(key).push({
        run_id: nonempty(entry.run_id, 'run_id'),
        timestamp: entry.timestamp,
        version,
        image,
        hardware,
        status,
        source_url: runUrl.href,
        start: finite(entry.sync_info.start, 'sync_info.start'),
        end: finite(entry.sync_info.end, 'sync_info.end'),
        consensus_client: nonempty(entry.consensus_client_info?.type, 'consensus_client_info.type'),
        duration:
          status === 'success' ? finite(entry.sync_info.duration, 'sync_info.duration') : null
      });
    }
    for (const [key, samples] of cohorts) {
      samples.sort((a, b) => a.timestamp - b.timestamp || a.run_id.localeCompare(b.run_id));
      const success = samples.filter(sample => sample.status === 'success');
      if (!success.length) continue;
      const eligibility = await eligibleVersion(samples[0].version);
      const archivedPath = stageArchive(archives, `syncoor-${network}`, {
        source_url: sourceUrl,
        version_eligibility: eligibility,
        selection:
          'Nethermind only; exact reported version, image tag and CPU/memory cohort. Failed runs retained, not included in duration statistics.',
        samples
      });
      const hardware = samples[0].hardware;
      records.push(
        ...summarize(
          {
            id: `syncoor-${network}-${isoDay(from)}-${isoDay(to - DAY)}-${digest(key).slice(0, 16)}`,
            metric: 'Sync duration',
            boundary: 'syncoor sync_info.duration for successful runs',
            unit: 's',
            window: {
              from: isoDay(samples[0].timestamp),
              to: isoDay(
                samples.reduce((end, sample) => Math.max(end, sample.timestamp, sample.end), 0)
              )
            },
            nethermind_version: eligibility.label,
            hardware: `${hardware.cpu_model}; ${hardware.cpu_cores} cores/${hardware.cpu_threads} threads; ${hardware.total_memory} bytes RAM`,
            network,
            source_url: sourceUrl,
            archived_path: archivedPath,
            class: 'independent',
            fact_ids: [],
            notes: `${success.length}/${samples.length} runs completed in this version/image/CPU/memory cohort. ${eligibility.note} Runs started during ${isoDay(from)}–${isoDay(to - DAY)} UTC; the measurement window includes their end dates. Duration statistics include successful runs only. Image: ${samples[0].image}; version is reported by the runner, not inferred from its moving image tag. Consensus pairings and storage configuration are not controlled; this is not a matched-hardware experiment. Median, p95 and p99 use linear interpolation between closest ranks (numpy method='linear').`
          },
          success.map(sample => sample.duration)
        )
      );
    }
  }
  if (!records.length) {
    throw new RefreshUnavailable(
      `Syncoor: no eligible data in window for documented release ${DOCUMENTED_VERSION}.`
    );
  }
  return records;
}

export async function refresh({
  dryRun = false,
  days = 7,
  endDay,
  source = 'all',
  root = siteRoot,
  get = publicJson,
  log = console.log
} = {}) {
  if (!Number.isInteger(days) || days < 1 || days > 31)
    throw new Error('--days must be an integer from 1 to 31');
  if (!['all', 'engine', 'syncoor'].includes(source))
    throw new Error('--source must be all, engine or syncoor');
  const lastDay = endDay ?? isoDay(Math.floor(Date.now() / 1000 / DAY) * DAY - DAY);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(lastDay) ||
    !Number.isFinite(Date.parse(lastDay)) ||
    isoDay(Date.parse(lastDay) / 1000) !== lastDay
  ) {
    throw new Error('--to must be a valid YYYY-MM-DD date');
  }
  const to = Date.parse(lastDay) / 1000 + DAY;
  const from = to - days * DAY;
  const filename = path.join(root, 'static/data/performance/results.json');
  const current = JSON.parse(await readFile(filename, 'utf8'));
  await validatePerfData(current, { root });
  log(`${dryRun ? 'Dry run' : 'Refresh'}: ${source}, ${isoDay(from)} to ${lastDay} (UTC)`);
  const archives = new Map();
  const context = {
    from,
    to,
    archives,
    get: async url => {
      log(`GET ${url}`);
      return get(url);
    }
  };
  context.eligibleVersion = versionPolicy(context.get, log);
  const incoming = [];
  try {
    if (source !== 'syncoor') incoming.push(...(await collectEngine(context)));
    if (source !== 'engine') incoming.push(...(await collectSyncoor(context)));
  } catch (error) {
    if (!(error instanceof RefreshUnavailable)) throw error;
    log(`Notice: ${error.message} No performance files changed.`);
    if (process.env.GITHUB_STEP_SUMMARY) {
      await appendFile(
        process.env.GITHUB_STEP_SUMMARY,
        `### Performance refresh skipped\n\n${error.message}\n\nNo performance files changed.\n\n`
      );
    }
    return current;
  }
  const byId = new Map(current.records.map(record => [record.id, record]));
  for (const record of incoming) byId.set(record.id, record);
  const records = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
  const changed = JSON.stringify(records) !== JSON.stringify(current.records);
  const next = { generated: changed ? new Date().toISOString() : current.generated, records };
  await validatePerfData(next, { root, archives });
  for (const [archive, contents] of archives) {
    const target = path.join(root, 'static', archive.slice(1));
    let existing;
    try {
      existing = await readFile(target, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (existing === contents) continue;
    if (existing !== undefined) throw new Error(`Content-addressed archive changed: ${archive}`);
    log(`${dryRun ? 'Would write' : 'Write'} ${archive} (${Buffer.byteLength(contents)} bytes)`);
    if (!dryRun) {
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, contents, { flag: 'wx' });
    }
  }
  for (const record of incoming) {
    log(
      `${record.id}: ${record.statistic} ${record.value} ${record.unit} (n=${record.sample_size}, ${record.nethermind_version})`
    );
  }
  log(
    `${dryRun ? 'Would publish' : 'Publish'} ${incoming.length} refreshed record(s); ${next.records.length} total; ${changed ? 'results.json changed' : 'no data changes'}.`
  );
  if (!dryRun && changed) await writeFile(filename, serialize(next));
  for (const page of await syncPerfTables(next.records, { root, write: !dryRun })) {
    log(`${dryRun ? 'Would update' : 'Update'} tables in ${page}`);
  }
  await validatePerfData(next, { root, archives: dryRun ? archives : new Map() });
  return next;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const options = {};
    for (let index = 2; index < process.argv.length; index++) {
      const arg = process.argv[index];
      if (arg === '--dry-run') options.dryRun = true;
      else if (['--days', '--to', '--source'].includes(arg)) {
        const value = process.argv[++index];
        if (!value || value.startsWith('--')) throw new Error(`Missing value for ${arg}`);
        options[arg === '--days' ? 'days' : arg === '--to' ? 'endDay' : 'source'] =
          arg === '--days' ? Number(value) : value;
      } else throw new Error(`Unknown argument: ${arg}`);
    }
    await refresh(options);
  } catch (error) {
    console.error(`Performance refresh failed: ${error.message}`);
    process.exitCode = 1;
  }
}
