const test = require('node:test');
const assert = require('node:assert/strict');
const {recoveryBudget} = require('./reseed-budget.cjs');
const input = {
  snapshot_rows: 1200000, scan_rows_per_second: 10000,
  source_events_per_second: 500, apply_events_per_second: 1500, validation_seconds: 120
};

test('catchup consumes net headroom, not the gross apply rate', () => {
  assert.deepEqual(recoveryBudget(input), {
    snapshot_seconds: 120, accumulated_events: 60000,
    net_apply_events_per_second: 1000, catchup_seconds: 60,
    modeled_elapsed_seconds: 300, sustainable_after_recovery: true
  });
});

test('equal or slower apply rate cannot clear a positive backlog', () => {
  for (const apply of [500, 400, 0]) {
    const result = recoveryBudget({...input, apply_events_per_second: apply});
    assert.equal(result.catchup_seconds, null);
    assert.equal(result.modeled_elapsed_seconds, null);
    assert.equal(result.sustainable_after_recovery, false);
  }
});

test('no initial backlog is distinct from sustainable continuous operation', () => {
  const result = recoveryBudget({...input, snapshot_rows: 0, apply_events_per_second: 0});
  assert.equal(result.catchup_seconds, 0);
  assert.equal(result.modeled_elapsed_seconds, 120);
  assert.equal(result.sustainable_after_recovery, false);
  assert.equal(recoveryBudget({...input, source_events_per_second: 0}).catchup_seconds, 0);
});

test('missing, zero-rate and overflow assumptions fail instead of inventing recovery time', () => {
  assert.throws(() => recoveryBudget({...input, validation_seconds: null}), /explicit/);
  assert.throws(() => recoveryBudget({...input, scan_rows_per_second: 0}), /positive/);
  assert.throws(() => recoveryBudget({...input, source_events_per_second: -1}), /nonnegative/);
  assert.throws(() => recoveryBudget({...input, snapshot_rows: 1e308, source_events_per_second: 1e308}), /numeric range/);
});
