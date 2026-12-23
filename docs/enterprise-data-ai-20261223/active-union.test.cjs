'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {ActivityInputError, analyzeActivity, scalarBounds} = require('./active-union.cjs');
const fixtures = require('./saas-active-users-merge-contract.fixtures.json');
const first = fixtures.cases[0];

test('synthetic unions preserve overlap, identity holds, nulls and known-empty versus absent partitions', () => {
  for (const item of fixtures.cases) {
    const result = analyzeActivity(item.input);
    assert.equal(result.state, item.expected_state, item.id);
    assert.equal(result.known_union_count, item.expected_union, item.id);
    assert.equal(result.sum_partition_known_counts, item.expected_sum, item.id);
    assert.equal(result.billing_authorized, false);
    assert.equal(result.source_completeness_verified, false);
    assert.equal(result.sketch_executed, false);
  }
});

test('identical scalar counts cannot distinguish overlapping and disjoint user sets', () => {
  const overlap = analyzeActivity(first.input);
  const disjoint = analyzeActivity(fixtures.cases[1].input);
  assert.deepEqual(overlap.scalar_only_bounds, disjoint.scalar_only_bounds);
  assert.equal(overlap.scalar_only_bounds.determined_union_count, null);
  assert.notEqual(overlap.known_union_count, disjoint.known_union_count);
});

test('exact scalar arithmetic preserves large counts without fabricating a union', () => {
  const result = scalarBounds(['9007199254740993', '2']);
  assert.equal(result.lower, '9007199254740993');
  assert.equal(result.upper, '9007199254740995');
  assert.equal(result.determined_union_count, null);
  assert.equal(scalarBounds(['0', '0']).determined_union_count, '0');
  assert.equal(scalarBounds(['7']).determined_union_count, '7');
  assert.equal(scalarBounds([]).determined_union_count, null);
});

test('duplicate events are idempotent inside a partition, but duplicate partition identities are held', () => {
  const input = structuredClone(first.input);
  input.partitions[0].members.push('u1', 'u1');
  assert.equal(analyzeActivity(input).known_union_count, '3');
  assert.equal(analyzeActivity(input).sum_partition_known_counts, '4');
  input.partitions[1].partition_id = input.partitions[0].partition_id;
  assert.ok(analyzeActivity(input).reasons.includes('duplicate_partition_id'));
});

test('case remains part of identity and metric-version mismatches cannot silently merge', () => {
  const input = structuredClone(first.input);
  input.partitions[0].members.push('U1');
  assert.equal(analyzeActivity(input).known_union_count, '4');
  input.partitions[1].metric_version = 'different-active-definition';
  assert.ok(analyzeActivity(input).reasons.includes('metric_version_mismatch'));
});

test('malformed scalar counts, unknown fields and coercible identities fail explicitly', () => {
  for (const value of [null, 2, '', '2.0', '-1', '01']) {
    assert.throws(() => scalarBounds([value]), ActivityInputError);
  }
  assert.throws(() => analyzeActivity({...first.input, auto_bill: true}), ActivityInputError);
  const input = structuredClone(first.input);
  input.partitions[0].members = [1];
  assert.throws(() => analyzeActivity(input), ActivityInputError);
});

test('active-user worksheet CSP covers normalized script bytes in both languages', () => {
  for (const locale of ['zh-CN', 'en']) {
    const html = fs.readFileSync(path.join(__dirname, 'saas-active-users-merge-contract',
      `workbench.${locale}.html`), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n?/g, '\n');
    const digest = crypto.createHash('sha256').update(script).digest('base64');
    assert.ok(html.includes(`script-src 'sha256-${digest}'`), locale);
  }
});
