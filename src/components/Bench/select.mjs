const filterKeys = new Set(['id', 'metric', 'network', 'statistic', 'class', 'nethermind_version']);

export function selectRecords(records, filter) {
  const entries = Object.entries(filter);
  for (const [key] of entries) {
    if (!filterKeys.has(key)) throw new Error(`Unknown benchmark filter: ${key}`);
  }
  return records.filter(record =>
    entries.every(([key, value]) =>
      Array.isArray(value) ? value.includes(record[key]) : record[key] === value
    )
  );
}

export function isLabResponseTime(record) {
  return (
    record.source_url.split('?')[0] ===
      'https://cbt-api-mainnet.analytics.production.platform.ethpandaops.io/api/v1/int_engine_new_payload' &&
    record.network === 'mainnet' &&
    record.metric === 'engine_newPayload response time'
  );
}
