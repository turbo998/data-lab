function mrrCohortReview(input) {
  if (!input || input.currency !== 'USD' || !Array.isArray(input.rows) ||
      typeof input.complete !== 'boolean' || typeof input.mature !== 'boolean') {
    throw new Error('MRR declarations require USD, normalized rows and complete/mature booleans');
  }
  const ids = new Set();
  let opening = 0, retained = 0, gross = 0, expansion = 0, contraction = 0, newMrr = 0, unknown = 0;
  const add = (left, right) => {
    const total = left + right;
    if (!Number.isSafeInteger(total)) throw new Error('MRR total exceeds safe integer cents');
    return total;
  };
  for (const row of input.rows) {
    if (!row || typeof row.customer_id !== 'string' || !row.customer_id.trim() || ids.has(row.customer_id)) {
      throw new Error('Normalized customer IDs must be nonempty and unique');
    }
    ids.add(row.customer_id);
    for (const field of ['opening_cents', 'closing_cents']) {
      if (!Object.hasOwn(row, field) || (row[field] !== null && (!Number.isSafeInteger(row[field]) || row[field] < 0))) {
        throw new Error('Normalized MRR must be nonnegative safe integer cents or explicit unknown null');
      }
    }
    if (row.opening_cents === null || row.closing_cents === null) {
      unknown++;
      continue;
    }
    if (row.opening_cents > 0) {
      opening = add(opening, row.opening_cents);
      retained = add(retained, row.closing_cents);
      gross = add(gross, Math.min(row.opening_cents, row.closing_cents));
      expansion = add(expansion, Math.max(row.closing_cents - row.opening_cents, 0));
      contraction = add(contraction, Math.max(row.opening_cents - row.closing_cents, 0));
    } else newMrr = add(newMrr, row.closing_cents);
  }
  const ready = input.complete && input.mature && unknown === 0 && opening > 0;
  return {
    state: ready ? 'descriptive-only' : 'hold', declared_customers: input.rows.length, unknown_customers: unknown,
    opening_mrr_cents: ready ? opening : null, retained_mrr_cents: ready ? retained : null,
    gross_retained_cents: ready ? gross : null, expansion_cents: ready ? expansion : null,
    contraction_cents: ready ? contraction : null, new_mrr_excluded_cents: ready ? newMrr : null,
    nrr_fraction: ready ? retained / opening : null, grr_fraction: ready ? gross / opening : null,
    accounting_revenue_verified: false, source_verified: false, customer_action_authorized: false
  };
}
module.exports = {mrrCohortReview};
