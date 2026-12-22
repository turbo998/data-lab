function recoveryBudget(input) {
  const fields = ['snapshot_rows', 'scan_rows_per_second', 'source_events_per_second',
    'apply_events_per_second', 'validation_seconds'];
  if (!input || fields.some(field => !Number.isFinite(input[field]) || input[field] < 0)) {
    throw new Error('All recovery inputs must be explicit finite nonnegative numbers');
  }
  if (input.scan_rows_per_second === 0) throw new Error('Snapshot scan rate must be positive');
  const snapshot = input.snapshot_rows / input.scan_rows_per_second;
  const backlog = snapshot * input.source_events_per_second;
  const headroom = input.apply_events_per_second - input.source_events_per_second;
  const catchup = backlog === 0 ? 0 : headroom > 0 ? backlog / headroom : null;
  const total = catchup === null ? null : snapshot + catchup + input.validation_seconds;
  if (![snapshot, backlog, headroom, catchup, total].every(value => value === null || Number.isFinite(value))) {
    throw new Error('Recovery calculation exceeds finite numeric range');
  }
  return {
    snapshot_seconds: snapshot, accumulated_events: backlog,
    net_apply_events_per_second: headroom,
    catchup_seconds: catchup, modeled_elapsed_seconds: total,
    sustainable_after_recovery: headroom > 0
  };
}

module.exports = {recoveryBudget};
