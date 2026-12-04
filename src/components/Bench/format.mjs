// Display precision only; results.json keeps the computed values.
export function formatValue(record) {
  if (record.statistic === 'throughput') return String(Math.round(record.value));
  if (record.statistic === 'mean') return record.value.toFixed(1);
  return String(record.value);
}
