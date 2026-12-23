'use strict';

class CounterInputError extends Error {}

function exactFields(value, keys, label) {
  if (!value || Array.isArray(value) || typeof value !== 'object' ||
      Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new CounterInputError(`${label}: exact declared fields required`);
  }
}

function nonemptyKey(value, label) {
  if (typeof value !== 'string' || !value || value.trim() !== value) {
    throw new CounterInputError(`${label}: nonempty trimmed string required`);
  }
}

function sampleValue(sample) {
  exactFields(sample, ['sample_id', 'device_id', 'counter_id', 'counter_version', 'epoch_id', 'at', 'cumulative_count'], 'sample');
  for (const key of ['sample_id', 'device_id', 'counter_id', 'counter_version']) nonemptyKey(sample[key], key);
  if (sample.epoch_id !== null) nonemptyKey(sample.epoch_id, 'epoch_id');
  if (sample.cumulative_count !== null &&
      (typeof sample.cumulative_count !== 'string' || !/^(?:0|[1-9]\d*)$/.test(sample.cumulative_count))) {
    throw new CounterInputError('cumulative_count: nonnegative exact decimal string or explicit null required');
  }
  if (typeof sample.at !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(sample.at)) {
    throw new CounterInputError('at: canonical millisecond UTC ending in Z required');
  }
  const at = Date.parse(sample.at);
  if (!Number.isFinite(at) || new Date(at).toISOString() !== sample.at) throw new CounterInputError('at: invalid UTC instant');
  return {...sample, time: at};
}

function reviewCounterInterval(input) {
  exactFields(input, ['device_id', 'counter_id', 'counter_version', 'previous', 'current'], 'input');
  for (const key of ['device_id', 'counter_id', 'counter_version']) nonemptyKey(input[key], key);
  const current = sampleValue(input.current);
  const previous = input.previous === null ? null : sampleValue(input.previous);
  const base = {
    declared_interval_delta: null, interval_ms: null,
    telemetry_truth_verified: false, shift_allocation_verified: false,
    control_action_authorized: false,
    scope: 'Declared two-reading same-epoch arithmetic only; not physical production, reset recovery, shift allocation, device authenticity or control approval.'
  };
  if (input.counter_version !== 'pieces-counter/v1' || [current, previous].filter(Boolean).some(sample =>
    ['device_id', 'counter_id', 'counter_version'].some(key => sample[key] !== input[key]))) {
    return {...base, state: 'contract_mismatch'};
  }
  if (previous === null) return {...base, state: 'baseline_missing'};
  if (previous.sample_id === current.sample_id || previous.time >= current.time) return {...base, state: 'order_or_sample_identity_invalid'};
  if (previous.cumulative_count === null || current.cumulative_count === null) return {...base, state: 'unknown_reading'};
  if (previous.epoch_id === null || current.epoch_id === null) return {...base, state: 'unknown_epoch'};
  if (previous.epoch_id !== current.epoch_id) return {...base, state: 'epoch_changed'};
  const delta = BigInt(current.cumulative_count) - BigInt(previous.cumulative_count);
  if (delta < 0n) return {...base, state: 'counter_decreased'};
  return {
    ...base, state: 'declared_same_epoch_delta',
    declared_interval_delta: String(delta), interval_ms: current.time - previous.time
  };
}

module.exports = {CounterInputError, reviewCounterInterval};
