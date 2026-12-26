function batchManifestReview(input) {
  if (!input || !Array.isArray(input.request_ids) || !Array.isArray(input.results) ||
      typeof input.complete !== 'boolean' || typeof input.terminal !== 'boolean') {
    throw new Error('Batch declarations require request IDs, normalized results and complete/terminal booleans');
  }
  const expected = new Set();
  for (const id of input.request_ids) {
    if (typeof id !== 'string' || !id.trim() || expected.has(id)) throw new Error('Request IDs must be nonempty and unique');
    expected.add(id);
  }
  const returned = new Set();
  let successful = 0, errors = 0, unknown = 0, unvalidated = 0;
  for (const row of input.results) {
    if (!row || typeof row.request_id !== 'string' || !expected.has(row.request_id) || returned.has(row.request_id)) {
      throw new Error('Each normalized result must reference one unique expected request ID');
    }
    if (!['success', 'error', 'unknown'].includes(row.status) || !Object.hasOwn(row, 'validated') ||
        ![true, false, null].includes(row.validated)) {
      throw new Error('Result status and explicit validation declaration are required');
    }
    returned.add(row.request_id);
    if (row.status === 'success') successful++;
    if (row.status === 'error') errors++;
    if (row.status === 'unknown') unknown++;
    if (row.validated !== true) unvalidated++;
  }
  const missing = [...expected].filter(id => !returned.has(id));
  const completeResults = input.complete && input.terminal && expected.size > 0 && missing.length === 0 && unknown === 0;
  return {
    state: !completeResults ? 'hold' : errors > 0 || unvalidated > 0 ? 'review-required' : 'review-ready',
    expected_count: expected.size, returned_count: returned.size, successful_count: successful,
    error_count: errors, unknown_count: unknown, unvalidated_count: unvalidated, missing_ids: missing,
    model_accuracy: null, source_verified: false, publish_authorized: false, rerun_authorized: false
  };
}
module.exports = {batchManifestReview};
