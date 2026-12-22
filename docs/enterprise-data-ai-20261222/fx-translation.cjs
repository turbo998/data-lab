function translateAssignedRates(input) {
  const currency = value => typeof value === 'string' && /^[A-Z]{3}$/.test(value);
  const identifier = value => typeof value === 'string' && value.trim().length > 0;
  const minor = value => typeof value === 'string' && /^(?:0|[1-9]\d*|-[1-9]\d*)$/.test(value);
  const quote = value => typeof value === 'string' && /^[1-9]\d*$/.test(value);
  if (!input || !currency(input.target_currency) || !Array.isArray(input.rows) || !Array.isArray(input.rates)) {
    throw new TypeError('Explicit target currency, rows and rates are required');
  }
  const rates = new Map();
  for (const rate of input.rates) {
    if (!rate || !identifier(rate.key) || !currency(rate.from_currency) ||
      !currency(rate.to_currency) || !quote(rate.quote_scaled_10000)) {
      throw new TypeError('Rates require explicit keys, currency labels and positive canonical scaled-integer strings');
    }
    const candidates = rates.get(rate.key) || [];
    candidates.push(rate);
    rates.set(rate.key, candidates);
  }
  let total = 0n;
  let translated = 0;
  const seen = new Set();
  const issues = [];
  for (const row of input.rows) {
    if (!row || !identifier(row.id) || !currency(row.currency) || !minor(row.amount_minor) ||
      !identifier(row.rate_key) || seen.has(row.id)) {
      throw new TypeError('Rows require unique IDs, currency labels, canonical minor-unit strings and assigned rate keys');
    }
    seen.add(row.id);
    const candidates = rates.get(row.rate_key) || [];
    if (candidates.length !== 1) {
      issues.push({row_id: row.id, reason: candidates.length ? 'ambiguous_rate' : 'missing_rate', candidates: candidates.length});
      continue;
    }
    const rate = candidates[0];
    if (rate.from_currency !== row.currency || rate.to_currency !== input.target_currency) {
      issues.push({row_id: row.id, reason: 'currency_direction_mismatch', candidates: 1});
      continue;
    }
    const product = BigInt(row.amount_minor) * BigInt(rate.quote_scaled_10000);
    const magnitude = ((product < 0n ? -product : product) + 5000n) / 10000n;
    total += product < 0n ? -magnitude : magnitude;
    translated++;
  }
  return {
    state: issues.length ? 'incomplete_rate_coverage' : 'complete_assigned_rate_arithmetic',
    target_currency: input.target_currency,
    translated_amount_minor: issues.length ? null : total.toString(),
    total_rows: input.rows.length, translated_rows: translated, issues,
    scope: 'Assigned rate keys only; equal two-decimal minor scales, quote=target/source major units times 10000, line-half-away-from-zero; not accounting-policy or rate approval'
  };
}

module.exports = {translateAssignedRates};
