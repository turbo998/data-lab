const {instant} = require('../enterprise-data-ai-20261221/time-contract.cjs');

function identifier(value, field) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) {
    throw new Error(`${field} requires a nonempty trimmed string`);
  }
  return value;
}

function territoryAt(rows, query) {
  if (!Array.isArray(rows) || !query) throw new Error('Rows and explicit temporal query are required');
  const tenant = identifier(query.tenant_id, 'tenant_id');
  const store = identifier(query.store_id, 'store_id');
  const business = instant(query.business_at, 'business_at');
  const known = instant(query.known_at, 'known_at');
  const ids = new Set();
  const matches = [];
  for (const row of rows) {
    if (!row) throw new Error('History row must be an object');
    identifier(row.tenant_id, 'row tenant_id');
    identifier(row.store_id, 'row store_id');
    identifier(row.version_id, 'version_id');
    identifier(row.territory, 'territory');
    const key = JSON.stringify([row.tenant_id, row.version_id]);
    if (ids.has(key)) throw new Error('Duplicate tenant/version row');
    ids.add(key);
    const validFrom = instant(row.valid_from, 'valid_from');
    const knownFrom = instant(row.known_from, 'known_from');
    const validTo = row.valid_to === null ? Infinity : instant(row.valid_to, 'valid_to');
    const knownTo = row.known_to === null ? Infinity : instant(row.known_to, 'known_to');
    if (validFrom >= validTo || knownFrom >= knownTo) throw new Error('History intervals must have positive duration');
    if (row.tenant_id === tenant && row.store_id === store &&
      validFrom <= business && business < validTo && knownFrom <= known && known < knownTo) {
      matches.push(row);
    }
  }
  return {
    status: matches.length === 0 ? 'unknown' : matches.length === 1 ? 'matched' : 'ambiguous',
    territory: matches.length === 1 ? matches[0].territory : null,
    version_ids: matches.map(row => row.version_id).sort(),
    business_at: query.business_at, known_at: query.known_at
  };
}

module.exports = {territoryAt};
