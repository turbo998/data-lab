const test = require('node:test');
const assert = require('node:assert/strict');
const {refundReview} = require('./refund-review.cjs');
const rows = [
  {refund_id: 'r1', requested_cents: 10000, settled_cents: 10000},
  {refund_id: 'r2', requested_cents: 5000, settled_cents: 3000},
  {refund_id: 'r3', requested_cents: -1000, settled_cents: -1000}
];

test('request and settlement totals preserve partial amounts and signed reversals without refund authority', () => {
  assert.deepEqual(refundReview({rows, complete: true, mature: true}), {
    state: 'review-ready', declared_rows: 3, unknown_rows: 0,
    requested_cents: 14000, settled_cents: 12000, difference_cents: 2000,
    refund_authorized: false, source_verified: false
  });
  assert.equal(refundReview({rows: [{refund_id: 'zero', requested_cents: 0, settled_cents: 0}], complete: true, mature: true}).difference_cents, 0);
});

test('unknown settlements, empty, immature and incomplete scopes cannot become zero or smaller totals', () => {
  for (const input of [
    {rows: [], complete: true, mature: true},
    {rows, complete: false, mature: true},
    {rows, complete: true, mature: false},
    {rows: [...rows, {refund_id: 'r4', requested_cents: 500, settled_cents: null}], complete: true, mature: true}
  ]) {
    const result = refundReview(input);
    assert.equal(result.state, 'hold');
    assert.equal(result.requested_cents, null);
    assert.equal(result.settled_cents, null);
    assert.equal(result.difference_cents, null);
    assert.equal(result.declared_rows, input.rows.length);
  }
});

test('duplicate IDs, missing amounts, fractional cents and overflowing declarations fail explicitly', () => {
  assert.throws(() => refundReview({rows: [...rows, rows[0]], complete: true, mature: true}), /unique/);
  assert.throws(() => refundReview({rows: [{refund_id: 'missing', requested_cents: 1}], complete: true, mature: true}), /settled_cents/);
  assert.throws(() => refundReview({rows: [{refund_id: 'fraction', requested_cents: 1.1, settled_cents: 0}], complete: true, mature: true}), /integer/);
  assert.throws(() => refundReview({rows: [{refund_id: 'max', requested_cents: Number.MAX_SAFE_INTEGER, settled_cents: -1}], complete: true, mature: true}), /range|safe integer/);
  assert.throws(() => refundReview({rows, complete: true}), /booleans/);
});
