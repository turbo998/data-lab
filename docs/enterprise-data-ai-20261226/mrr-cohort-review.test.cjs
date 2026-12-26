const test = require('node:test');
const assert = require('node:assert/strict');
const {mrrCohortReview} = require('./mrr-cohort-review.cjs');
const rows = [
  {customer_id: 'a', opening_cents: 10000, closing_cents: 16000},
  {customer_id: 'b', opening_cents: 10000, closing_cents: 6000},
  {customer_id: 'new', opening_cents: 0, closing_cents: 5000}
];
const input = {rows, currency: 'USD', complete: true, mature: true};
test('NRR includes opening-cohort expansion, GRR caps each member and excludes new customers', () => {
  const result = mrrCohortReview(input);
  assert.equal(result.nrr_fraction, 1.1);
  assert.equal(result.grr_fraction, 0.8);
  assert.equal(result.gross_retained_cents, 16000);
  assert.equal(result.expansion_cents, 6000);
  assert.equal(result.contraction_cents, 4000);
  assert.equal(result.new_mrr_excluded_cents, 5000);
  assert.equal(result.accounting_revenue_verified, false);
  assert.equal(result.customer_action_authorized, false);
  assert.equal(mrrCohortReview({...input, rows: [{customer_id: 'churn', opening_cents: 100, closing_cents: 0}]}).nrr_fraction, 0);
});
test('unknown, empty-opening, incomplete and immature cohorts HOLD without smaller retained denominators', () => {
  for (const value of [
    {...input, rows: []}, {...input, rows: [rows[2]]},
    {...input, complete: false}, {...input, mature: false},
    {...input, rows: [...rows, {customer_id: 'unknown', opening_cents: 1000, closing_cents: null}]}
  ]) {
    const result = mrrCohortReview(value);
    assert.equal(result.state, 'hold');
    assert.equal(result.nrr_fraction, null);
    assert.equal(result.grr_fraction, null);
    assert.equal(result.opening_mrr_cents, null);
    assert.equal(result.declared_customers, value.rows.length);
  }
});
test('duplicate IDs, currencies, malformed and overflowing normalized amounts fail explicitly', () => {
  assert.throws(() => mrrCohortReview({...input, rows: [...rows, rows[0]]}), /unique/);
  assert.throws(() => mrrCohortReview({...input, currency: 'EUR'}), /USD/);
  assert.throws(() => mrrCohortReview({...input, rows: [{customer_id: 'bad', opening_cents: 1, closing_cents: -1}]}), /nonnegative/);
  assert.throws(() => mrrCohortReview({...input, rows: [{customer_id: 'max', opening_cents: Number.MAX_SAFE_INTEGER, closing_cents: 0}, rows[0]]}), /range|safe integer/);
});
