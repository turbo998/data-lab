'use strict';

class CalendarInputError extends Error {}

function fields(value, names, label) {
  if (!value || Array.isArray(value) || typeof value !== 'object' ||
      Object.keys(value).length !== names.length || names.some(name => !Object.hasOwn(value, name))) {
    throw new CalendarInputError(`${label}: exact declared fields required`);
  }
}

function identifier(value, label) {
  if (typeof value !== 'string' || !value || value.trim() !== value) {
    throw new CalendarInputError(`${label}: nonempty trimmed string required`);
  }
}

function utc(value, label) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value)) {
    throw new CalendarInputError(`${label}: canonical UTC with milliseconds and Z required`);
  }
  const millis = Date.parse(value);
  if (!Number.isFinite(millis) || new Date(millis).toISOString() !== value) {
    throw new CalendarInputError(`${label}: invalid UTC instant`);
  }
  return millis;
}

function assignBusinessDay(event, intervals) {
  fields(event, ['store_id', 'event_utc', 'calendar_version'], 'event');
  identifier(event.store_id, 'store_id');
  identifier(event.calendar_version, 'calendar_version');
  const instant = utc(event.event_utc, 'event_utc');
  if (!Array.isArray(intervals)) throw new CalendarInputError('intervals: an explicit array is required');
  const selected = intervals.map(row => {
    fields(row, ['interval_id', 'store_id', 'calendar_version', 'business_date', 'start_utc', 'end_utc'], 'interval');
    for (const name of ['interval_id', 'store_id', 'calendar_version']) identifier(row[name], name);
    if (typeof row.business_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.business_date)) {
      throw new CalendarInputError('business_date: explicit ISO date label required');
    }
    utc(`${row.business_date}T00:00:00.000Z`, 'business_date');
    const start = utc(row.start_utc, 'start_utc');
    const end = utc(row.end_utc, 'end_utc');
    if (start >= end) throw new CalendarInputError('interval: start must precede exclusive end');
    return {...row, start, end};
  }).filter(row => row.store_id === event.store_id && row.calendar_version === event.calendar_version)
    .sort((a, b) => a.start - b.start);
  const base = {
    business_date: null, interval_id: null, interval_minutes: null,
    daily_close_authorized: false,
    scope: 'Declared UTC interval assignment only; no timezone database conversion, source completeness or daily-close approval.'
  };
  const ids = new Set();
  for (let index = 0; index < selected.length; index++) {
    const row = selected[index];
    if (ids.has(row.interval_id)) return {...base, state: 'calendar_conflict', reason: 'duplicate_interval_id'};
    ids.add(row.interval_id);
    if (index && selected[index - 1].end > row.start) {
      return {...base, state: 'calendar_conflict', reason: 'overlapping_intervals'};
    }
  }
  const match = selected.find(row => row.start <= instant && instant < row.end);
  if (!match) return {...base, state: 'unmapped', reason: selected.length ? 'outside_supplied_intervals' : 'store_version_not_supplied'};
  return {
    ...base, state: 'assigned_for_review', reason: null,
    business_date: match.business_date, interval_id: match.interval_id,
    interval_minutes: (match.end - match.start) / 60000
  };
}

module.exports = {CalendarInputError, assignBusinessDay};
