#!/usr/bin/env node
import { readFile, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { unmatchedRecords } from './perf-tables.mjs';

export const siteRoot = fileURLToPath(new URL('../', import.meta.url));
const schema = JSON.parse(
  await readFile(new URL('../static/data/performance/results.schema.json', import.meta.url), 'utf8')
);

function matchesFormat(value, format) {
  if (format === 'date') {
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) &&
      new Date(value).toISOString().slice(0, 10) === value
    );
  }
  if (format === 'date-time') {
    return (
      /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(
        value
      ) &&
      matchesFormat(value.slice(0, 10), 'date') &&
      Number.isFinite(Date.parse(value))
    );
  }
  if (format === 'uri') {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
    } catch {
      return false;
    }
  }
  throw new Error(`Unsupported schema format: ${format}`);
}

const supported = new Set([
  '$schema',
  '$defs',
  '$ref',
  'title',
  'type',
  'additionalProperties',
  'required',
  'properties',
  'items',
  'enum',
  'minLength',
  'minimum',
  'pattern',
  'format',
  'uniqueItems'
]);

// Implements the keywords used by results.schema.json; rejects unsupported keywords
// so schema changes cannot silently weaken validation. No runtime dependencies.
function validateSchema(value, rule, location, errors) {
  for (const key of Object.keys(rule)) {
    if (!supported.has(key)) throw new Error(`Unsupported schema keyword: ${key}`);
  }
  if (rule.$ref) {
    if (!rule.$ref.startsWith('#/$defs/')) throw new Error(`Unsupported reference: ${rule.$ref}`);
    const target = schema.$defs[rule.$ref.slice('#/$defs/'.length)];
    if (!target) throw new Error(`Missing schema reference: ${rule.$ref}`);
    validateSchema(value, target, location, errors);
    return;
  }
  const types = {
    object: () => value !== null && typeof value === 'object' && !Array.isArray(value),
    array: () => Array.isArray(value),
    string: () => typeof value === 'string',
    number: () => typeof value === 'number' && Number.isFinite(value),
    integer: () => Number.isSafeInteger(value)
  };
  if (rule.type && !types[rule.type]?.()) {
    errors.push(`${location}: expected ${rule.type}`);
    return;
  }
  if (rule.enum && !rule.enum.includes(value)) errors.push(`${location}: invalid enum value`);
  if (typeof value === 'string') {
    if (rule.minLength && [...value].length < rule.minLength) errors.push(`${location}: too short`);
    if (rule.pattern && !new RegExp(rule.pattern).test(value))
      errors.push(`${location}: invalid pattern`);
    if (rule.format && !matchesFormat(value, rule.format))
      errors.push(`${location}: invalid ${rule.format}`);
  }
  if (rule.minimum !== undefined && value < rule.minimum) errors.push(`${location}: below minimum`);
  if (rule.type === 'object') {
    for (const key of rule.required ?? []) {
      if (!Object.hasOwn(value, key)) errors.push(`${location}.${key}: required`);
    }
    for (const key of Object.keys(value)) {
      if (Object.hasOwn(rule.properties ?? {}, key)) {
        validateSchema(value[key], rule.properties[key], `${location}.${key}`, errors);
      } else if (rule.additionalProperties === false) {
        errors.push(`${location}.${key}: additional property forbidden`);
      }
    }
  }
  if (rule.type === 'array') {
    if (
      rule.uniqueItems &&
      new Set(value.map(item => JSON.stringify(item))).size !== value.length
    ) {
      errors.push(`${location}: duplicate items`);
    }
    for (const [index, item] of value.entries()) {
      validateSchema(item, rule.items, `${location}[${index}]`, errors);
    }
  }
}

export async function validatePerfData(data, { root = siteRoot, archives = new Map() } = {}) {
  const errors = [];
  validateSchema(data, schema, 'results', errors);
  if (errors.length) throw new Error(errors.join('\n'));
  const ids = new Set();
  const sources = path.join(root, 'static/data/performance/sources');
  for (const record of data.records) {
    if (ids.has(record.id)) errors.push(`${record.id}: duplicate id`);
    ids.add(record.id);
    if (record.window.from > record.window.to)
      errors.push(`${record.id}: window ends before it starts`);
    for (const archivedPath of [record.archived_path, record.rank?.archived_path].filter(Boolean)) {
      if (archives.has(archivedPath)) continue;
      try {
        const resolved = await realpath(path.join(root, 'static', archivedPath.slice(1)));
        const actualSources = await realpath(sources);
        if (
          !resolved.startsWith(`${actualSources}${path.sep}`) ||
          !(await stat(resolved)).isFile()
        ) {
          throw new Error('not a source file');
        }
      } catch {
        errors.push(`${record.id}: missing or unsafe archive ${archivedPath}`);
      }
    }
  }
  for (const record of await unmatchedRecords(data.records, { root })) {
    errors.push(`${record.id}: no published performance selector matches this record`);
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return data.records.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    const filename = process.argv[2] ?? path.join(siteRoot, 'static/data/performance/results.json');
    const data = JSON.parse(await readFile(filename, 'utf8'));
    const count = await validatePerfData(data);
    const { syncPerfTables } = await import('./perf-tables.mjs');
    const stale = await syncPerfTables(data.records);
    if (stale.length) {
      throw new Error(
        `Stale performance tables in ${stale.join(', ')}; run node scripts/perf-tables.mjs`
      );
    }
    console.log(`Performance data valid: ${count} record(s); page tables current.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
