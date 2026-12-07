import useBaseUrl from '@docusaurus/useBaseUrl';
import results from '@site/static/data/performance/results.json';
import React from 'react';
import { formatValue } from './format.mjs';
import { selectRecords } from './select.mjs';
import styles from './styles.module.css';

export function getRecord(id) {
  const record = results.records.find(item => item.id === id);
  if (!record) throw new Error(`Unknown performance record: ${id}`);
  return record;
}

export function RecordWindow({ window }) {
  return (
    <span>
      <time dateTime={window.from}>{window.from}</time> to{' '}
      <time dateTime={window.to}>{window.to}</time> (UTC)
    </span>
  );
}

export function SourceLinks({ record }) {
  const archive = useBaseUrl(record.archived_path);
  return (
    <span className={styles.links}>
      <a href={record.source_url}>Public source</a>
      <a href={archive}>Archived data</a>
    </span>
  );
}

export default function Bench({ id, label }) {
  const record = getRecord(id);
  return (
    <figure className={styles.bench}>
      <figcaption className={styles.title}>{label ?? record.metric}</figcaption>
      <p className={styles.value}>
        {formatValue(record)} <span className={styles.unit}>{record.unit}</span>
      </p>
      <p>
        {record.statistic} · {record.boundary}
      </p>
      <dl className={styles.details}>
        <dt>Measured</dt>
        <dd>
          <RecordWindow window={record.window} />
        </dd>
        <dt>Nethermind</dt>
        <dd>{record.nethermind_version}</dd>
        <dt>Hardware</dt>
        <dd>{record.hardware}</dd>
        <dt>Network</dt>
        <dd>{record.network}</dd>
        <dt>Samples</dt>
        <dd>{record.sample_size}</dd>
        <dt>Measurement class</dt>
        <dd>
          <span className={styles.badge}>{record.class}</span>
        </dd>
      </dl>
      {record.notes && <p>{record.notes}</p>}
      <SourceLinks record={record} />
    </figure>
  );
}

const sharedFields = [
  ['boundary', 'Boundary'],
  ['nethermind_version', 'Version'],
  ['network', 'Network'],
  ['hardware', 'Hardware']
];
const cohortKeys = [
  'window',
  'nethermind_version',
  'network',
  'hardware',
  'sample_size',
  'source_url',
  'archived_path',
  'notes'
];

export function BenchTable({ filter = {} }) {
  const records = selectRecords(results.records, filter);
  if (!records.length) return <p>No published performance records match this selection.</p>;
  // Fields equal across every row are stated once above the table. Records from the same
  // measurement run (cohort) share one header row with their window, environment and evidence.
  const shared = key => records.every(record => record[key] === records[0][key]);
  const sharedKeys = sharedFields.filter(([key]) => shared(key));
  const sharedMetric = shared('metric');
  const cohorts = new Map();
  for (const record of records) {
    const key = cohortKeys.map(field => JSON.stringify(record[field])).join('|');
    if (!cohorts.has(key)) cohorts.set(key, []);
    cohorts.get(key).push(record);
  }
  const columns = sharedMetric ? 2 : 3;
  return (
    <div className={styles.benchTable}>
      <dl className={styles.details}>
        {sharedMetric && (
          <>
            <dt>Metric</dt>
            <dd>{records[0].metric}</dd>
          </>
        )}
        {sharedKeys.map(([key, label]) => (
          <React.Fragment key={key}>
            <dt>{label}</dt>
            <dd>{records[0][key]}</dd>
          </React.Fragment>
        ))}
        <dt>Measurement class</dt>
        <dd>{[...new Set(records.map(record => record.class))].join(', ')}</dd>
      </dl>
      <div
        className={styles.tableScroll}
        role="region"
        aria-label="Performance results"
        tabIndex={0}
      >
        <table className={styles.table}>
          <thead>
            <tr>
              {!sharedMetric && <th scope="col">Metric</th>}
              <th scope="col">Statistic</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          {[...cohorts.values()].map(group => {
            const first = group[0];
            return (
              <tbody key={first.id}>
                <tr className={styles.cohort}>
                  <th scope="colgroup" colSpan={columns}>
                    <RecordWindow window={first.window} />
                    {!shared('nethermind_version') && <> · {first.nethermind_version}</>}
                    {!shared('network') && <> · {first.network}</>}
                    {' · '}
                    {first.sample_size} samples
                    {!shared('hardware') && (
                      <span className={styles.cohortDetail}>Hardware: {first.hardware}</span>
                    )}
                    <SourceLinks record={first} />
                    {first.notes && (
                      <details className={styles.notes}>
                        <summary>Notes</summary>
                        {first.notes}
                      </details>
                    )}
                  </th>
                </tr>
                {group.map(record => (
                  <tr key={record.id}>
                    {!sharedMetric && (
                      <td className={styles.metric}>
                        {record.metric}
                        {!shared('boundary') && (
                          <span className={styles.cohortDetail}>{record.boundary}</span>
                        )}
                      </td>
                    )}
                    <th scope="row">{record.statistic}</th>
                    <td className={styles.nowrap}>
                      {formatValue(record)} {record.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </div>
  );
}
