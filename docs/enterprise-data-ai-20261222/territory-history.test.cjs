const test = require('node:test');
const assert = require('node:assert/strict');
const {territoryAt} = require('./territory-history.cjs');
const base = {
  tenant_id: 'demo-retail', store_id: 'store-one',
  valid_from: '2026-01-01T00:00:00Z', valid_to: null,
  known_from: '2026-01-01T00:00:00Z', known_to: null
};
const rows = [
  {...base, version_id: 'old-belief', territory: 'East', known_to: '2026-12-20T00:00:00Z'},
  {...base, version_id: 'corrected-east', territory: 'East', valid_to: '2026-12-01T00:00:00Z', known_from: '2026-12-20T00:00:00Z'},
  {...base, version_id: 'corrected-west', territory: 'West', valid_from: '2026-12-01T00:00:00Z', known_from: '2026-12-20T00:00:00Z'}
];
const query = {
  tenant_id: 'demo-retail', store_id: 'store-one',
  business_at: '2026-12-15T00:00:00Z', known_at: '2026-12-16T00:00:00Z'
};

test('a late correction changes current belief without rewriting the earlier known view', () => {
  assert.equal(territoryAt(rows, query).territory, 'East');
  assert.equal(territoryAt(rows, {...query, known_at: '2026-12-21T00:00:00Z'}).territory, 'West');
});

test('half-open boundaries select the new row rather than two adjacent versions', () => {
  assert.deepEqual(territoryAt(rows, {...query, business_at: '2026-12-01T00:00:00Z', known_at: '2026-12-20T00:00:00Z'}).version_ids,
    ['corrected-west']);
});

test('missing history and overlapping candidates remain explicit, never first-match defaults', () => {
  assert.equal(territoryAt(rows, {...query, tenant_id: 'other-demo'}).status, 'unknown');
  const result = territoryAt([...rows, {...rows[0], version_id: 'conflicting-row', territory: 'North'}], query);
  assert.equal(result.status, 'ambiguous');
  assert.equal(result.territory, null);
});

test('invalid instants, missing open-end markers, duplicates and reversed intervals fail', () => {
  assert.throws(() => territoryAt(rows, {...query, known_at: '2026-02-30T00:00:00Z'}), /valid UTC/);
  assert.throws(() => territoryAt([{...rows[0], valid_to: undefined}], query), /explicit UTC/);
  assert.throws(() => territoryAt([...rows, rows[0]], query), /Duplicate/);
  assert.throws(() => territoryAt([{...rows[0], valid_to: base.valid_from}], query), /positive duration/);
});
