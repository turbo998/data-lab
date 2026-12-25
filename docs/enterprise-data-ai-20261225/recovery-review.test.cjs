const test = require('node:test');
const assert = require('node:assert/strict');
const {recoveryReview} = require('./recovery-review.cjs');
const checks = {data_scope_complete: true, point_in_time_consistent: true, metadata_ready: true, tenant_policies_tested: true, bi_agent_routing_tested: true, primary_writer_fenced: true};
const input = {rpo_target_minutes: 15, replica_lag_minutes: 15, checks};

test('declared RPO boundary is inclusive but never validates cloud recovery or authorizes failover', () => {
  assert.equal(recoveryReview(input).state, 'review-ready');
  assert.equal(recoveryReview({...input, replica_lag_minutes: 15.001}).state, 'hold');
  assert.equal(recoveryReview({...input, replica_lag_minutes: 14.999}).state, 'review-ready');
  assert.equal(recoveryReview(input).measured_rto_minutes, null);
  assert.equal(recoveryReview(input).failover_authorized, false);
});

test('a small known lag cannot compensate for unknown scope, tenant policy, routing or primary fencing', () => {
  for (const field of Object.keys(checks)) {
    for (const value of [false, null]) {
      const result = recoveryReview({...input, replica_lag_minutes: 0, checks: {...checks, [field]: value}});
      assert.equal(result.state, 'hold');
      assert.equal(result.failover_authorized, false);
    }
  }
  assert.equal(recoveryReview({...input, replica_lag_minutes: null}).declared_lag_within_target, null);
  assert.equal(recoveryReview({...input, rpo_target_minutes: null}).state, 'hold');
  assert.equal(recoveryReview({...input, rpo_target_minutes: 0, replica_lag_minutes: 0}).state, 'review-ready');
});

test('malformed or absent recovery declarations fail explicitly', () => {
  for (const replica_lag_minutes of ['', -1, Infinity, NaN]) assert.throws(() => recoveryReview({...input, replica_lag_minutes}));
  assert.throws(() => recoveryReview({...input, checks: {}}));
  assert.throws(() => recoveryReview({...input, checks: {...checks, metadata_ready: 'true'}}));
  const missing = {...input};
  delete missing.rpo_target_minutes;
  assert.throws(() => recoveryReview(missing), /Missing/);
});
