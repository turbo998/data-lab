function recoveryReview(input) {
  if (!input || !input.checks || typeof input.checks !== 'object' || Array.isArray(input.checks)) throw new Error('Declared recovery checks are required');
  const numeric = ['rpo_target_minutes', 'replica_lag_minutes'];
  for (const field of numeric) {
    if (!Object.hasOwn(input, field)) throw new Error(`Missing ${field}`);
    if (input[field] !== null && (!Number.isFinite(input[field]) || input[field] < 0)) throw new Error(`${field} must be finite nonnegative or explicit null`);
  }
  const fields = ['data_scope_complete', 'point_in_time_consistent', 'metadata_ready', 'tenant_policies_tested', 'bi_agent_routing_tested', 'primary_writer_fenced'];
  const reasons = [];
  for (const field of fields) {
    if (!Object.hasOwn(input.checks, field) || ![true, false, null].includes(input.checks[field])) throw new Error(`Invalid or missing ${field}`);
    if (input.checks[field] !== true) reasons.push(`${field}: ${input.checks[field] === null ? 'unknown' : 'not satisfied'}`);
  }
  const lagFits = numeric.some(field => input[field] === null) ? null : input.replica_lag_minutes <= input.rpo_target_minutes;
  if (lagFits !== true) reasons.push(lagFits === null ? 'Unknown RPO target or replica lag' : 'Declared lag exceeds declared target');
  return {state: reasons.length ? 'hold' : 'review-ready', reasons,
    declared_lag_within_target: lagFits, measured_rto_minutes: null,
    cloud_recovery_verified: false, failover_authorized: false,
    scope: 'Supplied declarations only; not telemetry verification, native replication guarantees, recovery testing or approval'};
}

module.exports = {recoveryReview};
