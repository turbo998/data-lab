function inspectionReview(input) {
  if (!input || !Array.isArray(input.rows) || typeof input.complete !== 'boolean' || typeof input.mature !== 'boolean') {
    throw new Error('Inspection cohort requires rows and explicit complete/mature booleans');
  }
  const ids = new Set();
  const counts = {pass: 0, fail: 0, pending: 0, unknown: 0};
  for (const row of input.rows) {
    if (!row || typeof row.inspection_id !== 'string' || !row.inspection_id.trim() || ids.has(row.inspection_id)) {
      throw new Error('Normalized inspection IDs must be nonempty and unique');
    }
    if (!Object.hasOwn(row, 'outcome') || !['pass', 'fail', 'pending', null].includes(row.outcome)) {
      throw new Error('Inspection outcome must be pass/fail/pending or explicit unknown null');
    }
    ids.add(row.inspection_id);
    counts[row.outcome === null ? 'unknown' : row.outcome]++;
  }
  const finalized = counts.pass + counts.fail;
  const reviewable = input.complete && input.mature && input.rows.length > 0 && counts.unknown === 0 && finalized > 0;
  return {
    state: reviewable ? (counts.pending > 0 ? 'review-ready-with-pending' : 'review-ready') : 'hold',
    declared_count: input.rows.length, finalized_count: finalized, counts,
    finalized_pass_fraction: reviewable ? counts.pass / finalized : null,
    completion_fraction: reviewable ? finalized / input.rows.length : null,
    supplier_action_authorized: false,
    source_verified: false
  };
}
module.exports = {inspectionReview};
