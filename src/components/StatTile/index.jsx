import Link from '@docusaurus/Link';
import React from 'react';
import Bench, { getRecord, RecordWindow, SourceLinks } from '../Bench';
import { formatValue } from '../Bench/format.mjs';
import styles from './styles.module.css';

function CompactTile({ id, label, boundary, hardware, href }) {
  const record = getRecord(id);
  return (
    <figure className={styles.compact}>
      <figcaption className={styles.label}>{label ?? record.metric}</figcaption>
      <p className={styles.value}>
        {formatValue(record)} <span className={styles.unit}>{record.unit}</span>
      </p>
      <p className={styles.statistic}>
        {record.statistic}, {record.network}
      </p>
      <p className={styles.boundary}>{boundary ?? record.boundary}</p>
      <dl className={styles.details}>
        <dt>Measured</dt>
        <dd>
          <RecordWindow window={record.window} />
        </dd>
        <dt>Version</dt>
        <dd>{record.nethermind_version}</dd>
        <dt>Hardware</dt>
        <dd>{hardware ?? record.hardware}</dd>
        <dt>Class</dt>
        <dd>
          <Link to="/performance/methodology/#sources">{record.class}</Link>
        </dd>
      </dl>
      <p className={styles.links}>
        <Link to={href}>Boundary and method</Link>
        <SourceLinks record={record} />
      </p>
    </figure>
  );
}

// `compact` renders a short tile for summary strips: the caller supplies a
// short label, a short form of the record's boundary and a hardware summary, and `href` points to the full
// record. Without `compact` the tile renders the full <Bench> figure.
export default function StatTile({
  id,
  label,
  boundary,
  compact = false,
  hardware,
  href = '/performance/results/'
}) {
  return (
    <div className={styles.tile}>
      {compact ? (
        <CompactTile id={id} label={label} boundary={boundary} hardware={hardware} href={href} />
      ) : (
        <Bench id={id} label={label} />
      )}
    </div>
  );
}
