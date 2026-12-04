import Link from '@docusaurus/Link';
import { isLabResponseTime } from '@site/src/components/Bench/select.mjs';
import StatTile from '@site/src/components/StatTile';
import results from '@site/static/data/performance/results.json';
import Heading from '@theme/Heading';
import Layout from '@theme/Layout';
import React, { type ReactNode } from 'react';
import styles from './index.module.css';

type PerfRecord = {
  id: string;
  metric: string;
  statistic: string;
  network: string;
  hardware: string;
  source_url: string;
  archived_path: string;
  window: { from: string; to: string };
};

const records: PerfRecord[] = results.records;

// Newest window first (later end date, then later start date) among the
// records that match `predicate`.
function newest(description: string, predicate: (record: PerfRecord) => boolean): PerfRecord {
  const [record] = records
    .filter(predicate)
    .sort(
      (a, b) => b.window.to.localeCompare(a.window.to) || b.window.from.localeCompare(a.window.from)
    );
  if (!record) throw new Error(`No performance record for the landing page: ${description}`);
  return record;
}

const labMedian = newest('Lab median', r => isLabResponseTime(r) && r.statistic === 'median');
const labP99 = newest(
  'Lab p99 in the window of the newest Lab median',
  r =>
    isLabResponseTime(r) &&
    r.statistic === 'p99' &&
    r.window.from === labMedian.window.from &&
    r.window.to === labMedian.window.to &&
    r.archived_path === labMedian.archived_path
);
const syncMedian = newest(
  'syncoor sync median',
  r =>
    r.source_url.startsWith('https://syncoor-data.ethpandaops.io/networks/') &&
    r.metric === 'Sync duration' &&
    r.statistic === 'median'
);

// "AMD Ryzen 7 7700, 64 GB RAM" from the record's full hardware description.
// Falls back to the full description when the pattern does not match.
function shortHardware(hardware: string): string {
  const cpu = /(?:AMD|Intel)[^;(,]*?\d{3,5}[A-Z]*/.exec(hardware)?.[0];
  const ram = /(\d+)\s?(GB|GiB)\b/.exec(hardware);
  if (!cpu || !ram) return hardware;
  return `${cpu}, ${ram[1]} ${ram[2]} RAM`;
}

// Short forms of each record's `boundary`; the full text is on /performance/results/.
const newPayloadBoundary =
  "End-to-end response time as seen by the consensus client. On the normal new-block path, the response can return while the block's state commit still runs, and the measurement does not isolate or subtract that overlap.";
const tiles = [
  {
    record: labMedian,
    label: 'engine_newPayload response time (ethPandaOps Lab)',
    boundary: newPayloadBoundary
  },
  {
    record: labP99,
    label: 'engine_newPayload response time (ethPandaOps Lab)',
    boundary: newPayloadBoundary
  },
  {
    record: syncMedian,
    label: `Sync duration on ${syncMedian.network} (ethPandaOps syncoor)`,
    boundary: `Duration syncoor reports for each successful ${syncMedian.network} sync run. Not comparable with sync times on other networks.`
  }
];

type Path = {
  title: string;
  body: ReactNode;
  trust?: ReactNode;
  links: { to: string; label: string }[];
};

const paths: Path[] = [
  {
    title: 'Run a full node',
    body: (
      <>
        Install Nethermind 2.3.0 from Docker, a release zip or a package manager, choose a network
        preset with <code>-c</code>, and pair it with a consensus client.
      </>
    ),
    links: [
      { to: '/get-started/installing-nethermind/', label: 'Install Nethermind' },
      { to: '/get-started/running-node/', label: 'Run a node' }
    ]
  },
  {
    title: 'Built-in beacon node',
    body: (
      <>
        Follow Mainnet, Sepolia, Hoodi, Gnosis or Chiado without a separate consensus client. The
        2.3.0 release notes label it experimental, and it is off by default: turn it on with{' '}
        <code>
          <span className={styles.nowrap}>--BeaconChain.Enabled</span> true
        </code>
        . It does not attest or propose blocks, so validators still need an external consensus
        client.
      </>
    ),
    links: [
      {
        to: '/get-started/running-node/built-in-beacon-node/',
        label: 'Set up the built-in beacon node'
      }
    ]
  },
  {
    title: 'Nethermind light client',
    body: (
      <>
        A separate program, version 1.0.2, that serves a JSON-RPC endpoint on your machine and
        answers from P2P data it has verified, without a full node.
      </>
    ),
    trust: (
      <>
        Trust model: one checkpoint plus sync committee signatures. <code>latest</code> is an
        optimistic head that can be reorganized; <code>finalized</code> needs a verified finality
        proof.
      </>
    ),
    links: [
      { to: '/light-client/quickstart/', label: 'Light client quickstart' },
      { to: '/light-client/trust-model/', label: 'Light client trust model' }
    ]
  },
  {
    title: 'Use with AI',
    body: (
      <>
        Give assistants versioned Markdown pages and <code>llms.txt</code>, or let them query your
        node through its read-only MCP server with 27 tools. MCP is off by default; enable it with{' '}
        <code>
          <span className={styles.nowrap}>--Mcp.Enabled</span> true
        </code>
        .
      </>
    ),
    links: [
      { to: '/ai/use-with-ai/', label: 'Use Nethermind with AI' },
      { to: '/ai/node-mcp/', label: 'Query your node with MCP' }
    ]
  }
];

function PathCard({ title, body, trust, links }: Path): ReactNode {
  return (
    <li className={styles.card}>
      <Heading as="h3" className={styles.cardTitle}>
        {title}
      </Heading>
      <p>{body}</p>
      {trust && <p className={styles.trust}>{trust}</p>}
      <ul className={styles.cardLinks}>
        {links.map(link => (
          <li key={link.to}>
            <Link to={link.to}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout description="Documentation for Nethermind 2.3.0, an Ethereum execution client in C# on .NET 11, and the Nethermind light client 1.0.2.">
      <header className={styles.hero}>
        <div className="container">
          <Heading as="h1" className={styles.heroTitle}>
            Nethermind documentation
          </Heading>
          <p className={styles.heroLead}>
            Nethermind is an open-source Ethereum execution client written in C# on .NET 11 and
            licensed under LGPL-3.0-only.
          </p>
          <p>These pages cover Nethermind 2.3.0 and the Nethermind light client 1.0.2.</p>
          <div className={styles.heroActions}>
            <Link className="button button--primary button--lg" to="/get-started/quickstart/">
              Quickstart
            </Link>
            <Link className="button button--secondary button--lg" to="/get-started/intro/">
              Read the introduction
            </Link>
          </div>
        </div>
      </header>
      <main>
        <section className={styles.section} aria-labelledby="choose-your-path">
          <div className="container">
            <Heading as="h2" id="choose-your-path">
              Choose your path
            </Heading>
            <ul className={styles.cards}>
              {paths.map(path => (
                <PathCard key={path.title} {...path} />
              ))}
            </ul>
          </div>
        </section>
        <section className={styles.section} aria-labelledby="measured-in-public">
          <div className="container">
            <Heading as="h2" id="measured-in-public">
              Measured in public
            </Heading>
            <p>
              Nethermind's own numbers from public ethPandaOps data, with the date window, version
              and hardware of each measurement. The Lab node runs development builds, not the 2.3.0
              release build. Data file updated{' '}
              <time dateTime={results.generated}>{results.generated.slice(0, 10)}</time>.
            </p>
            <ul className={styles.stats}>
              {tiles.map(({ record, label, boundary }) => (
                <li key={record.id}>
                  <StatTile
                    compact
                    id={record.id}
                    label={label}
                    boundary={boundary}
                    hardware={shortHardware(record.hardware)}
                  />
                </li>
              ))}
            </ul>
            <p>
              <Link to="/performance/results/">
                All performance results, boundaries and sources
              </Link>
            </p>
          </div>
        </section>
      </main>
    </Layout>
  );
}

// facts: NEW-W6Blog-0001, GLANCE-0001, GLANCE-0008, GLANCE-0011, GLANCE-0016, GLANCE-0017, GLANCE-0018, BCN-0001,
// BCN-0105, NET-0385, OPS-0025, NEW-W1GetStarted-0005, LC-0001, LC-0067, LC-0068,
// NEW-W2LightClient-0001, NEW-W2LightClient-0016, NEW-W2LightClient-0024, CFG-0295, CLI-0035;
// tiles: fact_ids of each selected record in static/data/performance/results.json
