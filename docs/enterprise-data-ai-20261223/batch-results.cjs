function reconcileDeclaredBatch(input) {
  if (!input || typeof input.job_status !== 'string' || !input.job_status.trim() ||
    !Array.isArray(input.expected_ids) || !Array.isArray(input.results)) {
    throw new Error('Declare a job-status label, expected request IDs and normalized results');
  }
  const validId = id => typeof id === 'string' && id.trim() !== '';
  if (input.expected_ids.some(id => !validId(id)) ||
    new Set(input.expected_ids).size !== input.expected_ids.length) {
    throw new Error('Expected request IDs must be unique nonempty strings');
  }
  const expected = new Set(input.expected_ids);
  const seen = new Set();
  const duplicates = new Set();
  const unexpected = new Set();
  const errors = new Set();
  const pending = new Set();
  for (const result of input.results) {
    if (!result || !validId(result.id) || !['success', 'error', 'pending'].includes(result.state)) {
      throw new Error('Normalized results need explicit IDs and success/error/pending states');
    }
    if (seen.has(result.id)) duplicates.add(result.id);
    seen.add(result.id);
    if (!expected.has(result.id)) unexpected.add(result.id);
    if (result.state === 'error') errors.add(result.id);
    if (result.state === 'pending') pending.add(result.id);
  }
  const missing = input.expected_ids.filter(id => !seen.has(id)).sort();
  const covered = !missing.length && !duplicates.size && !unexpected.size;
  const complete = covered && !errors.size && !pending.size;
  return {
    job_status_label: input.job_status,
    state: complete ? 'ready_for_result_review' : 'reconcile_or_retry_review',
    declared_manifest_covered: covered, declared_successful_results_complete: complete,
    missing, duplicates: [...duplicates].sort(), unexpected: [...unexpected].sort(),
    errors: [...errors].sort(), pending: [...pending].sort(),
    business_approved: false,
    scope: 'Normalized declared IDs/states only; not a provider SDK, source completeness, model accuracy, retry authorization or business approval'
  };
}

module.exports = {reconcileDeclaredBatch};
