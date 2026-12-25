function resumeBilling(input) {
  if (!input || typeof input.complete !== 'boolean') throw new Error('Declared completeness is required');
  const fields = ['resume_count', 'seconds_per_resume', 'minimum_seconds', 'milli_credits_per_hour'];
  for (const field of fields) {
    if (!Object.hasOwn(input, field)) throw new Error(`Missing ${field}`);
    if (input[field] !== null && (!Number.isSafeInteger(input[field]) || input[field] < 0)) {
      throw new Error(`${field} must be a nonnegative safe integer or explicit null`);
    }
  }
  const unknown = fields.filter(field => input[field] === null);
  if (!input.complete || unknown.length) {
    return {state: 'hold', reasons: [...(!input.complete ? ['Incomplete declared resume scope'] : []), ...unknown.map(field => `Unknown ${field}`)],
      billable_seconds: null, platform_credits: null, usd: null, cloud_billing_verified: false, business_action_authorized: false};
  }
  const billableSeconds = input.resume_count * Math.max(input.seconds_per_resume, input.minimum_seconds);
  const numerator = billableSeconds * input.milli_credits_per_hour;
  if (!Number.isSafeInteger(billableSeconds) || !Number.isSafeInteger(numerator)) throw new Error('Resume arithmetic exceeds safe integer range');
  return {state: 'illustrative', reasons: ['Each declared event is an independent start/resume subject to the supplied minimum, not a query count'],
    billable_seconds: billableSeconds, platform_credits: numerator / 3600000,
    usd: null, cloud_billing_verified: false, business_action_authorized: false};
}

module.exports = {resumeBilling};
