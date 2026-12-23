'use strict';

class FunnelInputError extends Error {}

function shape(value, keys, label) {
  if (!value || Array.isArray(value) || typeof value !== 'object' ||
      Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new FunnelInputError(`${label}: exact declared fields required`);
  }
}

function text(value, label) {
  if (typeof value !== 'string' || !value || value.trim() !== value) {
    throw new FunnelInputError(`${label}: nonempty trimmed string required`);
  }
}

function instant(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
    throw new FunnelInputError('event_utc: canonical millisecond UTC ending in Z required');
  }
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString() !== value) throw new FunnelInputError('event_utc: invalid date');
  return parsed;
}

function reviewFunnel(input) {
  shape(input, ['tenant_id', 'subject_id', 'metric_version', 'max_window_minutes', 'events'], 'input');
  for (const key of ['tenant_id', 'subject_id', 'metric_version']) text(input[key], key);
  if (!Number.isSafeInteger(input.max_window_minutes) || input.max_window_minutes <= 0 ||
      !Number.isSafeInteger(input.max_window_minutes * 60000) || !Array.isArray(input.events)) {
    throw new FunnelInputError('Explicit events and positive safe-integer window minutes required');
  }
  const base = {
    prefix_steps: null, all_steps_present: null, matched_event_ids: [],
    completed_duration_ms: null, source_completeness_verified: false,
    marketing_action_authorized: false,
    scope: 'One declared synthetic subject, first-entry anchor, intervening events allowed, inclusive total deadline. Not a native pattern engine, conversion rate or causal/action approval.'
  };
  const reasons = new Set();
  if (input.metric_version !== 'onboarding-first-entry/v1') reasons.add('metric_version_mismatch');
  const ids = new Set();
  const rows = input.events.map(event => {
    shape(event, ['event_id', 'tenant_id', 'subject_id', 'event_utc', 'step', 'order_key'], 'event');
    for (const key of ['event_id', 'tenant_id', 'subject_id']) text(event[key], key);
    if (!['signup', 'workspace', 'first_query', 'noise'].includes(event.step) ||
        (event.order_key !== null && (!Number.isSafeInteger(event.order_key) || event.order_key < 0))) {
      throw new FunnelInputError('step or declared source order_key is invalid');
    }
    if (event.tenant_id !== input.tenant_id || event.subject_id !== input.subject_id) reasons.add('subject_scope_mismatch');
    if (ids.has(event.event_id)) reasons.add('duplicate_event_id');
    ids.add(event.event_id);
    return {...event, time: instant(event.event_utc)};
  }).sort((a, b) => a.time - b.time || (a.order_key ?? 0) - (b.order_key ?? 0));
  if (reasons.size) return {...base, state: 'contract_mismatch', reasons: [...reasons].sort()};
  for (let begin = 0; begin < rows.length;) {
    let end = begin + 1;
    while (end < rows.length && rows[end].time === rows[begin].time) end++;
    const ties = rows.slice(begin, end);
    if (ties.length > 1 && (ties.some(event => event.order_key === null) ||
        new Set(ties.map(event => event.order_key)).size !== ties.length)) {
      return {...base, state: 'ordering_unknown', reasons: ['tied_time_without_unique_source_order']};
    }
    begin = end;
  }
  const steps = ['signup', 'workspace', 'first_query'];
  const present = steps.every(step => rows.some(event => event.step === step));
  const anchorIndex = rows.findIndex(event => event.step === 'signup');
  if (anchorIndex < 0) return {...base, state: 'no_entry_in_supplied_trace', reasons: [], prefix_steps: 0, all_steps_present: present};
  const anchor = rows[anchorIndex];
  const deadline = anchor.time + input.max_window_minutes * 60000;
  if (!Number.isSafeInteger(deadline)) throw new FunnelInputError('Window exceeds exact timestamp arithmetic range');
  const matched = [anchor];
  for (let index = anchorIndex + 1; index < rows.length && matched.length < steps.length; index++) {
    const event = rows[index];
    if (event.time > deadline) break;
    if (event.step === steps[matched.length]) matched.push(event);
  }
  const completed = matched.length === steps.length;
  return {
    ...base, state: completed ? 'completed_in_supplied_trace' : 'prefix_only',
    reasons: [], prefix_steps: matched.length, all_steps_present: present,
    matched_event_ids: matched.map(event => event.event_id),
    completed_duration_ms: completed ? matched[2].time - anchor.time : null
  };
}

module.exports = {FunnelInputError, reviewFunnel};
