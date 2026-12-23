'use strict';

class FinancialNumberInputError extends Error {}

function normalizeFinancialNumber(input) {
  const keys = ['schema_version', 'source_revision', 'raw_value', 'convention', 'scale_unit', 'currency'];
  if (!input || Array.isArray(input) || typeof input !== 'object' ||
      Object.keys(input).length !== keys.length || keys.some(key => !Object.hasOwn(input, key))) {
    throw new FinancialNumberInputError('Exact presentation-contract fields required');
  }
  for (const key of ['schema_version', 'source_revision']) {
    if (typeof input[key] !== 'string' || !input[key] || input[key].trim() !== input[key]) {
      throw new FinancialNumberInputError(`${key}: nonempty trimmed string required`);
    }
  }
  for (const key of ['raw_value', 'convention', 'scale_unit', 'currency']) {
    if (input[key] !== null && typeof input[key] !== 'string') {
      throw new FinancialNumberInputError(`${key}: explicit string or null required; no numeric coercion`);
    }
  }
  const base = {
    normalized_amount: null, declared_currency: input.currency,
    source_revision: input.source_revision, financial_context_verified: false,
    native_target_fit_verified: false, posting_authorized: false,
    scope: 'Declared two-format presentation grammar and scale only; no source truth, period/GAAP validation, FX conversion, native type-fit or posting approval.'
  };
  const reasons = [];
  if (input.schema_version !== 'financial-number/v1') reasons.push('schema_version_mismatch');
  if (!['en-US', 'de-DE'].includes(input.convention)) reasons.push('unknown_number_convention');
  if (!['units', 'thousands', 'millions'].includes(input.scale_unit)) reasons.push('unknown_scale_unit');
  if (!['USD', 'EUR'].includes(input.currency)) reasons.push('unknown_currency');
  if (input.raw_value === null || input.raw_value === '' || ['-', '\u2014'].includes(input.raw_value)) reasons.push('missing_or_marker_value');
  if (reasons.length) return {...base, state: 'needs_review', reasons};
  const pattern = input.convention === 'en-US'
    ? /^-?(?:(?:0|[1-9]\d{0,29})|(?:[1-9]\d{0,2}(?:,\d{3}){1,9}))(?:\.\d{1,6})?$/
    : /^-?(?:(?:0|[1-9]\d{0,29})|(?:[1-9]\d{0,2}(?:\.\d{3}){1,9}))(?:,\d{1,6})?$/;
  if (!pattern.test(input.raw_value)) return {...base, state: 'needs_review', reasons: ['outside_declared_grammar']};
  const negative = input.raw_value.startsWith('-');
  const unsigned = negative ? input.raw_value.slice(1) : input.raw_value;
  const group = input.convention === 'en-US' ? ',' : '.';
  const decimal = input.convention === 'en-US' ? '.' : ',';
  const [whole, fraction = ''] = unsigned.replaceAll(group, '').split(decimal);
  const factor = {units: 1n, thousands: 1000n, millions: 1000000n}[input.scale_unit];
  const coefficient = (BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, '0'))) * factor;
  const tail = String(coefficient % 1000000n).padStart(6, '0').replace(/0+$/, '');
  const amount = `${negative && coefficient !== 0n ? '-' : ''}${coefficient / 1000000n}${tail ? '.' + tail : ''}`;
  return {...base, state: 'presentation_normalized_for_review', reasons: [], normalized_amount: amount};
}

module.exports = {FinancialNumberInputError, normalizeFinancialNumber};
