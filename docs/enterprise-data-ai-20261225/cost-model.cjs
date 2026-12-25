function cents(value, label) {
  if (typeof value !== 'string' || !/^\d+(?:\.\d{1,2})?$/.test(value)) {
    throw new Error(`${label}: enter a nonnegative USD amount with at most two decimal places; blank is unknown`);
  }
  const [whole, fraction = ''] = value.split('.');
  const result = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
  if (result > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error(`${label}: amount exceeds the exact calculation range`);
  return result;
}

function months(value, label, minimum) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) throw new Error(`${label}: enter whole months`);
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < minimum || result > 120) {
    throw new Error(`${label}: enter whole months between ${minimum} and 120`);
  }
  return BigInt(result);
}

const fields = ['compute', 'storage', 'ingestion', 'network', 'bi', 'ai', 'operations'];

function quoteTco(input) {
  const horizon = months(input.horizon, 'horizon', 1);
  const overlap = months(input.overlap, 'overlap', 0);
  if (overlap > horizon) throw new Error('overlap: cannot exceed the comparison horizon');
  const monthly = fields.reduce((total, field) => total + cents(input[field], field), 0n);
  const migration = cents(input.migration, 'migration');
  const oldMonthly = cents(input.old_monthly, 'old_monthly');
  const total = monthly * horizon + migration + oldMonthly * overlap;
  if (total > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('TCO exceeds the exact calculation range');
  return {
    monthly_cents: Number(monthly),
    migration_cents: Number(migration),
    overlap_cents: Number(oldMonthly * overlap),
    total_cents: Number(total)
  };
}

function formatUsdCents(value, locale) {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error('Currency display requires exact nonnegative integer cents');
  const amount = BigInt(value);
  const whole = new Intl.NumberFormat(locale, {maximumFractionDigits: 0}).format(amount / 100n);
  return `USD ${whole}.${(amount % 100n).toString().padStart(2, '0')}`;
}

if (typeof module !== 'undefined') module.exports = {cents, months, fields, quoteTco, formatUsdCents};
