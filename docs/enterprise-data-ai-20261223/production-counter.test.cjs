'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {CounterInputError, reviewCounterInterval} = require('./production-counter.cjs');
const fixtures = require('./manufacturing-counter-quantity.fixtures.json');
const first = fixtures.cases[0];

test('declared epochs preserve known deltas, missing baselines and unknown resets without control authority', () => {
  for (const item of fixtures.cases) {
    const result = reviewCounterInterval(item.input);
    assert.equal(result.state, item.expected_state, item.id);
    assert.equal(result.declared_interval_delta, item.expected_delta, item.id);
    assert.equal(result.telemetry_truth_verified, false);
    assert.equal(result.shift_allocation_verified, false);
    assert.equal(result.control_action_authorized, false);
  }
});

test('missing readings or epochs never become an observed zero', () => {
  for (const patch of [{cumulative_count: null}, {epoch_id: null}]) {
    const input = structuredClone(first.input);
    Object.assign(input.current, patch);
    assert.equal(reviewCounterInterval(input).declared_interval_delta, null);
  }
});

test('counter and device/version contracts must match before differencing', () => {
  for (const key of ['device_id', 'counter_id', 'counter_version']) {
    const input = structuredClone(first.input);
    input.current[key] = 'OTHER';
    assert.equal(reviewCounterInterval(input).state, 'contract_mismatch', key);
  }
});

test('reversed/equal timestamps and duplicate sample identities are held', () => {
  for (const patch of [{at: first.input.previous.at}, {sample_id: first.input.previous.sample_id},
    {at: '2026-12-22T23:59:59.999Z'}]) {
    const input = structuredClone(first.input);
    Object.assign(input.current, patch);
    assert.equal(reviewCounterInterval(input).state, 'order_or_sample_identity_invalid');
  }
});

test('exact interval arithmetic does not allocate units across a shift boundary', () => {
  const result = reviewCounterInterval(fixtures.cases[6].input);
  assert.equal(result.declared_interval_delta, '4');
  assert.equal(result.interval_ms, 240000);
  assert.equal(result.shift_allocation_verified, false);
});

test('coercible counts, malformed dates and extra authority fields fail explicitly', () => {
  const input = structuredClone(first.input);
  input.current.cumulative_count = 105;
  assert.throws(() => reviewCounterInterval(input), CounterInputError);
  input.current.cumulative_count = '105';
  input.current.at = '2026-02-30T00:00:00.000Z';
  assert.throws(() => reviewCounterInterval(input), CounterInputError);
  assert.throws(() => reviewCounterInterval({...first.input, auto_control: true}), CounterInputError);
});

test('counter worksheet CSP covers normalized script bytes in both languages', () => {
  for (const locale of ['zh-CN', 'en']) {
    const html = fs.readFileSync(path.join(__dirname, 'manufacturing-counter-quantity',
      `workbench.${locale}.html`), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n?/g, '\n');
    const digest = crypto.createHash('sha256').update(script).digest('base64');
    assert.ok(html.includes(`script-src 'sha256-${digest}'`), locale);
  }
});
