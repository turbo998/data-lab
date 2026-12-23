'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {FunnelInputError, reviewFunnel} = require('./onboarding-funnel.cjs');
const fixtures = require('./saas-onboarding-funnel-order.fixtures.json');
const first = fixtures.cases[0];

test('ordered presence, total window and tied-time evidence have separate outcomes', () => {
  for (const item of fixtures.cases) {
    const result = reviewFunnel(item.input);
    assert.equal(result.state, item.expected_state, item.id);
    assert.equal(result.prefix_steps, item.expected_prefix, item.id);
    assert.equal(result.marketing_action_authorized, false);
    assert.equal(result.source_completeness_verified, false);
  }
  assert.equal(reviewFunnel(fixtures.cases[1].input).all_steps_present, true);
});

test('input row order does not replace event time and declared tie ordering', () => {
  const input = structuredClone(first.input);
  input.events.reverse();
  assert.deepEqual(reviewFunnel(input), reviewFunnel(first.input));
});

test('first-entry anchoring does not silently restart on a later signup', () => {
  const input = structuredClone(first.input);
  input.events[2].event_utc = '2026-12-23T03:20:00.000Z';
  input.events.push({...input.events[0], event_id: 'later-start', event_utc: '2026-12-23T03:00:00.000Z'},
    {...input.events[1], event_id: 'later-workspace', event_utc: '2026-12-23T03:10:00.000Z'});
  assert.equal(reviewFunnel(input).state, 'prefix_only');
});

test('intervening noise is allowed but duplicate event identities are held', () => {
  const input = structuredClone(first.input);
  input.events.push({...input.events[0], event_id: 'noise', event_utc: '2026-12-23T00:05:00.000Z', step: 'noise'});
  assert.equal(reviewFunnel(input).state, 'completed_in_supplied_trace');
  input.events.push(structuredClone(input.events[0]));
  assert.ok(reviewFunnel(input).reasons.includes('duplicate_event_id'));
});

test('unknown metric versions, mixed subjects and duplicate tie keys cannot certify a funnel', () => {
  assert.ok(reviewFunnel({...first.input, metric_version: 'other/v2'}).reasons.includes('metric_version_mismatch'));
  const input = structuredClone(first.input);
  input.events[1].subject_id = 'OTHER';
  assert.ok(reviewFunnel(input).reasons.includes('subject_scope_mismatch'));
  const tied = structuredClone(fixtures.cases[5].input);
  tied.events[1].order_key = tied.events[0].order_key;
  assert.equal(reviewFunnel(tied).state, 'ordering_unknown');
});

test('malformed dates, types and empty traces remain explicit, not converted dropouts', () => {
  assert.equal(reviewFunnel({...first.input, events: []}).state, 'no_entry_in_supplied_trace');
  for (const max_window_minutes of [null, 0, -1, 1.5, '120']) {
    assert.throws(() => reviewFunnel({...first.input, max_window_minutes}), FunnelInputError);
  }
  const input = structuredClone(first.input);
  input.events[0].event_utc = '2026-02-30T00:00:00.000Z';
  assert.throws(() => reviewFunnel(input), FunnelInputError);
  assert.throws(() => reviewFunnel({...first.input, auto_message: true}), FunnelInputError);
});

test('funnel worksheet CSP covers normalized script bytes in both languages', () => {
  for (const locale of ['zh-CN', 'en']) {
    const html = fs.readFileSync(path.join(__dirname, 'saas-onboarding-funnel-order',
      `workbench.${locale}.html`), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n?/g, '\n');
    const digest = crypto.createHash('sha256').update(script).digest('base64');
    assert.ok(html.includes(`script-src 'sha256-${digest}'`), locale);
  }
});
