'use strict';

class ActivityInputError extends Error {}

function record(value, names, label) {
  if (!value || Array.isArray(value) || typeof value !== 'object' ||
      Object.keys(value).length !== names.length || names.some(name => !Object.hasOwn(value, name))) {
    throw new ActivityInputError(`${label}: exact declared fields required`);
  }
}

function key(value, label) {
  if (typeof value !== 'string' || !value || value.trim() !== value) {
    throw new ActivityInputError(`${label}: nonempty trimmed string required`);
  }
}

function scalarBounds(counts) {
  if (!Array.isArray(counts)) throw new ActivityInputError('counts: explicit decimal-string array required');
  if (!counts.length) return {state: 'no_counts', lower: null, upper: null, determined_union_count: null};
  let lower = 0n;
  let upper = 0n;
  for (const count of counts) {
    if (typeof count !== 'string' || !/^(?:0|[1-9]\d*)$/.test(count)) {
      throw new ActivityInputError('count: exact nonnegative decimal string required; unknown is not zero');
    }
    const value = BigInt(count);
    if (value > lower) lower = value;
    upper += value;
  }
  return {
    state: lower === upper ? 'determined_by_declared_counts' : 'underdetermined',
    lower: String(lower), upper: String(upper),
    determined_union_count: lower === upper ? String(lower) : null
  };
}

function analyzeActivity(input) {
  record(input, ['tenant_id', 'identity_version', 'metric_version', 'partitions'], 'input');
  for (const name of ['tenant_id', 'identity_version', 'metric_version']) key(input[name], name);
  if (!Array.isArray(input.partitions)) throw new ActivityInputError('partitions: explicit array required');
  const base = {
    known_union_count: null, sum_partition_known_counts: null, unknown_member_rows: null,
    partition_counts: [], scalar_only_bounds: scalarBounds([]),
    source_completeness_verified: false, billing_authorized: false, sketch_executed: false
  };
  if (!input.partitions.length) return {...base, state: 'no_partitions', reasons: ['no_source_partition_evidence']};
  const ids = new Set();
  const contracts = new Set();
  for (const partition of input.partitions) {
    record(partition, ['partition_id', 'tenant_id', 'identity_version', 'metric_version', 'members'], 'partition');
    for (const name of ['partition_id', 'tenant_id', 'identity_version', 'metric_version']) key(partition[name], name);
    if (!Array.isArray(partition.members) || partition.members.some(member =>
      member !== null && (typeof member !== 'string' || !member || member.trim() !== member))) {
      throw new ActivityInputError('members: synthetic nonempty string IDs or explicit null required');
    }
    if (ids.has(partition.partition_id)) contracts.add('duplicate_partition_id');
    ids.add(partition.partition_id);
    for (const name of ['tenant_id', 'identity_version', 'metric_version']) {
      if (partition[name] !== input[name]) contracts.add(`${name}_mismatch`);
    }
  }
  if (contracts.size) return {...base, state: 'contract_mismatch', reasons: [...contracts].sort()};
  const union = new Set();
  let unknown = 0;
  let sum = 0;
  const partitionCounts = input.partitions.map(partition => {
    const known = new Set();
    for (const member of partition.members) {
      if (member === null) unknown++;
      else {
        known.add(member);
        union.add(member);
      }
    }
    sum += known.size;
    if (!Number.isSafeInteger(sum) || !Number.isSafeInteger(unknown)) throw new ActivityInputError('Synthetic row count exceeds exact integer range');
    return {partition_id: partition.partition_id, known_count: String(known.size)};
  });
  return {
    ...base, state: unknown ? 'known_members_only' : 'synthetic_union_available', reasons: [],
    known_union_count: String(union.size), sum_partition_known_counts: String(sum),
    unknown_member_rows: String(unknown), partition_counts: partitionCounts,
    scalar_only_bounds: scalarBounds(partitionCounts.map(partition => partition.known_count))
  };
}

module.exports = {ActivityInputError, analyzeActivity, scalarBounds};
