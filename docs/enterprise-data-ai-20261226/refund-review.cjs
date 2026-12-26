function refundReview(input) {
  if (!input || !Array.isArray(input.rows) || typeof input.complete !== 'boolean' || typeof input.mature !== 'boolean') {
    throw new Error('Refund declarations require rows and explicit complete/mature booleans');
  }
  const ids = new Set();
  let requested = 0, settled = 0, unknown = 0;
  const add = (sum, value) => {
    const total = sum + value;
    if (!Number.isSafeInteger(total)) throw new Error('Refund amount exceeds safe integer cents');
    return total;
  };
  for (const row of input.rows) {
    if (!row || typeof row.refund_id !== 'string' || !row.refund_id.trim() || ids.has(row.refund_id)) {
      throw new Error('Normalized refund IDs must be nonempty and unique');
    }
    ids.add(row.refund_id);
    for (const field of ['requested_cents', 'settled_cents']) {
      if (!Object.hasOwn(row, field) || (row[field] !== null && !Number.isSafeInteger(row[field]))) {
        throw new Error(`${field} must be signed safe integer cents or explicit unknown null`);
      }
    }
    if (row.requested_cents === null || row.settled_cents === null) unknown++;
    if (row.requested_cents !== null) requested = add(requested, row.requested_cents);
    if (row.settled_cents !== null) settled = add(settled, row.settled_cents);
  }
  const reviewable = input.complete && input.mature && input.rows.length > 0 && unknown === 0;
  return {
    state: reviewable ? 'review-ready' : 'hold',
    declared_rows: input.rows.length,
    unknown_rows: unknown,
    requested_cents: reviewable ? requested : null,
    settled_cents: reviewable ? settled : null,
    difference_cents: reviewable ? add(requested, -settled) : null,
    refund_authorized: false,
    source_verified: false
  };
}
module.exports = {refundReview};
