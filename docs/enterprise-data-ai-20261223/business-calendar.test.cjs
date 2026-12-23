'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {CalendarInputError, assignBusinessDay} = require('./business-calendar.cjs');
const fixtures = require('./retail-business-calendar-close.fixtures.json');
const copy = value => structuredClone(value);
const first = fixtures.cases[0];

test('declared fixture windows preserve versions, exclusive ends, unknowns and non-24-hour duration', () => {
  for (const item of fixtures.cases) {
    const result = assignBusinessDay(item.event, fixtures.calendars[item.calendar]);
    assert.equal(result.state, item.expected_state, item.id);
    assert.equal(result.business_date, item.expected_date, item.id);
    assert.equal(result.interval_minutes, item.expected_minutes, item.id);
    assert.equal(result.daily_close_authorized, false);
  }
});

test('the same UTC event maps differently only when an explicit calendar version changes', () => {
  const a = assignBusinessDay(first.event, fixtures.calendars.cutoff_versions);
  const b = assignBusinessDay({...first.event, calendar_version: 'cutoff-03-v2'}, fixtures.calendars.cutoff_versions);
  assert.notEqual(a.business_date, b.business_date);
  assert.equal(first.event.event_utc, fixtures.cases[1].event.event_utc);
});

test('offset-free, offset-bearing, impossible dates and unknown fields are not coerced', () => {
  for (const event_utc of ['', null, '2026-12-22 19:30', '2026-12-23T03:30:00.000+08:00', '2026-02-30T00:00:00.000Z']) {
    assert.throws(() => assignBusinessDay({...first.event, event_utc}, []), CalendarInputError);
  }
  assert.throws(() => assignBusinessDay({...first.event, ingestion_utc: first.event.event_utc}, []), CalendarInputError);
  assert.throws(() => assignBusinessDay(first.event, null), CalendarInputError);
});

test('unknown stores or gaps remain unmapped, not a UTC-date fallback', () => {
  const calendar = fixtures.calendars.cutoff_versions;
  assert.equal(assignBusinessDay({...first.event, store_id: 'UNKNOWN'}, calendar).business_date, null);
  assert.equal(assignBusinessDay({...first.event, event_utc: '2026-12-24T12:00:00.000Z'}, calendar).state, 'unmapped');
});

test('invalid range geometry, invalid day labels and missing fields raise explicit input errors', () => {
  for (const patch of [
    {end_utc: '2026-12-20T00:00:00.000Z'},
    {end_utc: fixtures.calendars.cutoff_versions[0].start_utc},
    {business_date: '2026-02-30'}
  ]) {
    const calendar = copy(fixtures.calendars.cutoff_versions);
    calendar[0] = {...calendar[0], ...patch};
    assert.throws(() => assignBusinessDay(first.event, calendar), CalendarInputError);
  }
  const calendar = copy(fixtures.calendars.cutoff_versions);
  delete calendar[0].calendar_version;
  assert.throws(() => assignBusinessDay(first.event, calendar), CalendarInputError);
});

test('row order cannot change assignment and duplicate IDs cannot certify a calendar', () => {
  const calendar = fixtures.calendars.cutoff_versions;
  assert.deepEqual(assignBusinessDay(first.event, calendar), assignBusinessDay(first.event, [...calendar].reverse()));
  const duplicate = copy(calendar);
  duplicate[1].interval_id = duplicate[0].interval_id;
  const result = assignBusinessDay(first.event, duplicate);
  assert.equal(result.state, 'calendar_conflict');
  assert.equal(result.reason, 'duplicate_interval_id');
  assert.equal(result.daily_close_authorized, false);
});

test('calendar worksheet CSP covers normalized script bytes in both languages', () => {
  for (const locale of ['zh-CN', 'en']) {
    const html = fs.readFileSync(path.join(__dirname, 'retail-business-calendar-close',
      `workbench.${locale}.html`), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n?/g, '\n');
    const digest = crypto.createHash('sha256').update(script).digest('base64');
    assert.ok(html.includes(`script-src 'sha256-${digest}'`), locale);
  }
});
