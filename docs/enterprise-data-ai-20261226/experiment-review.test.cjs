const test = require('node:test');
const assert = require('node:assert/strict');
const {experimentReview} = require('./experiment-review.cjs');
const input = {complete: true, mature: true, control: {eligible: 1000, converted: 50}, treatment: {eligible: 1000, converted: 60}};
test('descriptive one-point and twenty-percent relative differences are not causal effects or winners', () => {
  const result = experimentReview(input);
  assert.equal(result.state, 'descriptive-only');
  assert.equal(result.control_fraction, 0.05);
  assert.equal(result.treatment_fraction, 0.06);
  assert.ok(Math.abs(result.difference_percentage_points - 1) < 1e-12);
  assert.ok(Math.abs(result.relative_difference - 0.2) < 1e-12);
  assert.equal(result.causal_effect_verified, false);
  assert.equal(result.experiment_winner, null);
  assert.equal(result.marketing_action_authorized, false);
  assert.equal(experimentReview({...input, control: {eligible: 1000, converted: 0}}).relative_difference, null);
});
test('empty-arm, immature, incomplete and unknown counts HOLD without inventing zeros or shrinking units', () => {
  for (const value of [
    {...input, control: {eligible: 0, converted: 0}},
    {...input, mature: false}, {...input, complete: false},
    {...input, treatment: {eligible: 1000, converted: null}}
  ]) {
    const result = experimentReview(value);
    assert.equal(result.state, 'hold');
    assert.equal(result.control_fraction, null);
    assert.equal(result.treatment_fraction, null);
    assert.equal(result.difference_percentage_points, null);
    assert.deepEqual(result.arms.control, value.control);
  }
});
test('invalid counts, impossible conversion populations and missing declarations fail explicitly', () => {
  assert.throws(() => experimentReview({...input, treatment: {eligible: 10, converted: 11}}), /exceed/);
  assert.throws(() => experimentReview({...input, treatment: {eligible: 100, converted: 1.5}}), /integers/);
  assert.throws(() => experimentReview({...input, control: {eligible: 1000}}), /counts/);
  assert.throws(() => experimentReview({...input, complete: undefined}), /booleans/);
});
