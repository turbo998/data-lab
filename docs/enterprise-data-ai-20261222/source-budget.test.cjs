const test = require('node:test');
const assert = require('node:assert/strict');
const {SourceBudgetInputError, sourceBudget} = require('./source-budget.cjs');
const input = {
  users: 100, visuals_per_refresh: 6, refreshes_per_hour: 12,
  source_calls_per_visual: 1, cache_hit_fraction: 0.5,
  source_cpu_ms_per_call: 20, analysis_cpu_seconds_per_hour: 120
};

test('logical visual demand differs from modeled cache-adjusted source work', () => {
  const result = sourceBudget(input);
  assert.equal(result.modeled_logical_requests_per_hour, 7200);
  assert.equal(result.modeled_source_calls_per_hour, 3600);
  assert.equal(result.modeled_source_cpu_seconds_per_hour, 72);
  assert.equal(result.remaining_assumed_cpu_seconds_per_hour, 48);
});

test('cache loss can exceed the assumed source budget and preserves a negative gap', () => {
  const result = sourceBudget({...input, cache_hit_fraction: 0});
  assert.equal(result.modeled_source_cpu_seconds_per_hour, 144);
  assert.equal(result.remaining_assumed_cpu_seconds_per_hour, -24);
  assert.equal(result.state, 'exceeds_assumption_budget');
});

test('budget boundaries use unrounded model values and known zero stays explicit', () => {
  assert.equal(sourceBudget({...input, analysis_cpu_seconds_per_hour: 72}).state, 'within_assumption_budget');
  assert.equal(sourceBudget({...input, analysis_cpu_seconds_per_hour: 71.999}).state, 'exceeds_assumption_budget');
  assert.equal(sourceBudget({...input, users: 0, analysis_cpu_seconds_per_hour: 0}).modeled_source_cpu_seconds_per_hour, 0);
});

test('unknowns, invalid fractions, fractional users and overflow are rejected', () => {
  for (const change of [{source_cpu_ms_per_call: null}, {cache_hit_fraction: 1.01},
    {cache_hit_fraction: -0.01}, {users: 1.5}, {refreshes_per_hour: 1e308}]) {
    assert.throws(() => sourceBudget({...input, ...change}), SourceBudgetInputError);
  }
});
