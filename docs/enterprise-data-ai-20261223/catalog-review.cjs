'use strict';

class CatalogInputError extends Error {}

const CONTRACT = Object.freeze({
  schema_version: 'catalog-candidate/1',
  taxonomy_version: 'retail-taxonomy/2026-12',
  categories: Object.freeze(['beverages.water', 'beverages.juice']),
  unit_factors: Object.freeze({mL: 1n, ml: 1n, '毫升': 1n, L: 1000n, '升': 1000n})
});

function object(value, keys, label) {
  if (!value || Array.isArray(value) || typeof value !== 'object' ||
      Object.keys(value).length !== keys.length || keys.some(key => !Object.hasOwn(value, key))) {
    throw new CatalogInputError(`${label}: exact declared fields required`);
  }
}

function nonempty(value, label) {
  if (typeof value !== 'string' || value.trim() !== value || !value) {
    throw new CatalogInputError(`${label}: a nonempty trimmed string is required`);
  }
}

function decimal(value) {
  if (typeof value !== 'string' || !/^(?:0|[1-9]\d{0,6})(?:\.\d{1,3})?$/.test(value)) {
    throw new CatalogInputError('amount: exact nonnegative decimal string, up to three decimals');
  }
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, '0'));
}

function displayMilli(value) {
  const whole = value / 1000n;
  const fraction = String(value % 1000n).padStart(3, '0').replace(/0+$/, '');
  return `${whole}${fraction ? '.' + fraction : ''}`;
}

function reviewCandidate(source, candidate) {
  object(source, ['source_id', 'source_version', 'sku', 'language', 'text'], 'source');
  for (const key of Object.keys(source)) nonempty(source[key], `source.${key}`);
  object(candidate, ['schema_version', 'taxonomy_version', 'source_id', 'source_version',
    'sku', 'category_id', 'category_evidence', 'net_content', 'pack_count', 'pack_evidence'], 'candidate');
  object(candidate.net_content, ['amount', 'unit', 'evidence'], 'net_content');
  for (const key of ['schema_version', 'taxonomy_version', 'source_id', 'source_version', 'sku']) {
    nonempty(candidate[key], key);
  }
  for (const key of ['category_id', 'category_evidence', 'pack_count', 'pack_evidence']) {
    if (candidate[key] !== null) nonempty(candidate[key], key);
  }
  for (const key of ['amount', 'unit', 'evidence']) {
    if (candidate.net_content[key] !== null) nonempty(candidate.net_content[key], `net_content.${key}`);
  }
  const reasons = [];
  if (candidate.schema_version !== CONTRACT.schema_version) reasons.push('schema_version_mismatch');
  if (candidate.taxonomy_version !== CONTRACT.taxonomy_version) reasons.push('taxonomy_version_mismatch');
  if (candidate.source_id !== source.source_id || candidate.source_version !== source.source_version ||
      candidate.sku !== source.sku) reasons.push('source_or_sku_mismatch');
  if (!CONTRACT.categories.includes(candidate.category_id)) reasons.push('category_requires_mapping');
  if (candidate.category_evidence === null || !source.text.includes(candidate.category_evidence)) {
    reasons.push('category_evidence_missing_or_not_in_source');
  }
  let normalized = null;
  const {amount, unit, evidence} = candidate.net_content;
  if ([amount, unit, evidence].some(value => value === null)) {
    reasons.push('net_content_missing');
  } else {
    const literal = evidence.match(/^((?:0|[1-9]\d{0,6})(?:\.\d{1,3})?)\s*(mL|ml|毫升|L|升)$/);
    if (!source.text.includes(evidence) || !literal ||
        literal[1] !== amount || literal[2] !== unit) {
      reasons.push('net_content_evidence_mismatch');
    } else {
      const milli = decimal(amount);
      if (milli === 0n) reasons.push('net_content_not_positive');
      else normalized = displayMilli(milli * CONTRACT.unit_factors[unit]);
    }
  }
  if (candidate.pack_count === null || candidate.pack_evidence === null) {
    reasons.push('pack_count_missing');
  } else {
    const literal = candidate.pack_evidence.match(/^([1-9]\d{0,5})\s*(?:bottles|瓶)$/);
    if (!source.text.includes(candidate.pack_evidence) || !literal || literal[1] !== candidate.pack_count) {
      reasons.push('pack_evidence_mismatch');
    }
  }
  return {
    state: reasons.length ? 'needs_correction' : 'ready_for_human_review',
    reasons,
    normalized_net_content_ml: normalized,
    pack_count: candidate.pack_count,
    publication_authorized: false,
    scope: 'Literal and declared-version checks only; not extraction, source truth, category semantics or approval.'
  };
}

module.exports = {CatalogInputError, CONTRACT, reviewCandidate};
