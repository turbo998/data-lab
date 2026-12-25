function cohortRetention(input) {
  if (!input || !Array.isArray(input.cohort_ids) || !Array.isArray(input.events)) {
    throw new Error('Retention requires an explicit cohort and event array');
  }
  if (!['exact-day', 'on-or-after'].includes(input.mode)) throw new Error('Retention mode must be exact-day or on-or-after');
  for (const name of ['target_day', 'observed_through_day']) {
    if (!Number.isSafeInteger(input[name]) || input[name] < 0) throw new Error(`${name}: use a nonnegative whole day`);
  }
  if (![true, false, null].includes(input.scope_complete)) throw new Error('scope_complete: use true, false or explicit null');
  const cohort = new Set();
  for (const id of input.cohort_ids) {
    if (typeof id !== 'string' || !id.trim() || cohort.has(id)) throw new Error('Cohort identities must be nonempty and unique');
    cohort.add(id);
  }
  const seen = new Map();
  const retained = new Set();
  for (const event of input.events) {
    if (!event || typeof event.id !== 'string' || !event.id.trim() ||
      typeof event.player_id !== 'string' || !event.player_id.trim() ||
      !Number.isSafeInteger(event.relative_day) || event.relative_day < 0 || typeof event.active !== 'boolean') {
      throw new Error('Events require a stable ID, player ID, whole relative day and explicit active flag');
    }
    const content = JSON.stringify([event.player_id, event.relative_day, event.active]);
    if (seen.has(event.id) && seen.get(event.id) !== content) throw new Error('A repeated event ID has conflicting content');
    seen.set(event.id, content);
    const qualifies = input.mode === 'exact-day' ? event.relative_day === input.target_day : event.relative_day >= input.target_day;
    if (cohort.has(event.player_id) && event.active && qualifies && event.relative_day <= input.observed_through_day) retained.add(event.player_id);
  }
  const issues = [];
  if (!cohort.size) issues.push('No cohort denominator');
  if (input.observed_through_day < input.target_day) issues.push('Target day is not yet observed');
  if (input.scope_complete !== true) issues.push('Source completeness is not declared');
  return {
    state: issues.length ? 'hold' : 'declared-analysis-ready',
    mode: input.mode,
    denominator: cohort.size,
    retained_players: [...retained].sort(),
    retained_count: retained.size,
    retention_fraction: issues.length ? null : retained.size / cohort.size,
    issues,
    business_actions_authorized: false
  };
}
if (typeof module !== 'undefined') module.exports = {cohortRetention};
