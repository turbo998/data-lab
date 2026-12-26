const test = require('node:test');
const assert = require('node:assert/strict');
const {inspectionReview} = require('./inspection-review.cjs');
const rows = Array.from({length: 10}, (_, index) => ({inspection_id: `i${index}`, outcome: index < 6 ? 'pass' : index < 8 ? 'fail' : 'pending'}));
test('finalized pass rate and cohort completion have different denominators and pending is not failed', () => {
  const result = inspectionReview({rows, complete: true, mature: true});
  assert.equal(result.state, 'review-ready-with-pending');
  assert.equal(result.finalized_pass_fraction, 0.75);
  assert.equal(result.completion_fraction, 0.8);
  assert.deepEqual(result.counts, {pass: 6, fail: 2, pending: 2, unknown: 0});
  assert.equal(result.supplier_action_authorized, false);
  assert.equal(inspectionReview({rows: [{inspection_id: 'f', outcome: 'fail'}], complete: true, mature: true}).finalized_pass_fraction, 0);
});
test('empty, all-pending, unknown, immature and incomplete cohorts keep rates unknown', () => {
  for (const input of [
    {rows: [], complete: true, mature: true},
    {rows: [{inspection_id: 'pending', outcome: 'pending'}], complete: true, mature: true},
    {rows: [...rows, {inspection_id: 'unknown', outcome: null}], complete: true, mature: true},
    {rows, complete: false, mature: true},
    {rows, complete: true, mature: false}
  ]) {
    const result = inspectionReview(input);
    assert.equal(result.state, 'hold');
    assert.equal(result.finalized_pass_fraction, null);
    assert.equal(result.completion_fraction, null);
    assert.equal(result.declared_count, input.rows.length);
  }
});
test('duplicate IDs, missing outcomes and invalid flags fail explicitly', () => {
  assert.throws(() => inspectionReview({rows: [...rows, rows[0]], complete: true, mature: true}), /unique/);
  assert.throws(() => inspectionReview({rows: [{inspection_id: 'missing'}], complete: true, mature: true}), /outcome/);
  assert.throws(() => inspectionReview({rows: [{inspection_id: 'invalid', outcome: true}], complete: true, mature: true}), /outcome/);
  assert.throws(() => inspectionReview({rows, complete: true}), /booleans/);
});
