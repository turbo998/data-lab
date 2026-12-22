class SourceBudgetInputError extends Error {}

function sourceBudget(input) {
  const fields = ['users', 'visuals_per_refresh', 'refreshes_per_hour', 'source_calls_per_visual',
    'cache_hit_fraction', 'source_cpu_ms_per_call', 'analysis_cpu_seconds_per_hour'];
  if (!input || fields.some(field => !Number.isFinite(input[field]) || input[field] < 0)) {
    throw new SourceBudgetInputError('All source-budget assumptions must be explicit finite nonnegative numbers');
  }
  if (![input.users, input.visuals_per_refresh].every(Number.isSafeInteger) || input.cache_hit_fraction > 1) {
    throw new SourceBudgetInputError('User/visual counts require safe integers and cache fraction must be in [0,1]');
  }
  const logical = input.users * input.visuals_per_refresh * input.refreshes_per_hour;
  const calls = logical * (1 - input.cache_hit_fraction) * input.source_calls_per_visual;
  const cpu = calls * input.source_cpu_ms_per_call / 1000;
  const remaining = input.analysis_cpu_seconds_per_hour - cpu;
  if (![logical, calls, cpu, remaining].every(Number.isFinite)) {
    throw new SourceBudgetInputError('Source-budget arithmetic exceeds finite numeric range');
  }
  return {
    modeled_logical_requests_per_hour: logical,
    modeled_source_calls_per_hour: calls,
    modeled_source_cpu_seconds_per_hour: cpu,
    remaining_assumed_cpu_seconds_per_hour: remaining,
    state: remaining >= 0 ? 'within_assumption_budget' : 'exceeds_assumption_budget'
  };
}

module.exports = {SourceBudgetInputError, sourceBudget};
