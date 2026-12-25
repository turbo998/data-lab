function reviewInventory(input) {
  if (!input || typeof input !== 'object') throw new Error('Inventory review requires an explicit input object');
  const quantities = ['inventory_units', 'reserved_units', 'pending_outbound_units', 'safety_stock_units'];
  const ages = ['inventory_age_seconds', 'reservation_age_seconds'];
  const issues = [];
  for (const name of [...quantities, ...ages]) {
    const value = input[name];
    if (value === null) issues.push(`${name}: unknown`);
    else if (!Number.isSafeInteger(value) || value < 0) throw new Error(`${name}: use a nonnegative safe integer or explicit null`);
  }
  if (!Number.isSafeInteger(input.max_age_seconds) || input.max_age_seconds < 1) {
    throw new Error('max_age_seconds: use a positive safe integer');
  }
  for (const name of ['inventory_scope_complete', 'reservation_scope_complete']) {
    if (![true, false, null].includes(input[name])) throw new Error(`${name}: use true, false or explicit null`);
    if (input[name] !== true) issues.push(`${name}: not declared complete`);
  }
  for (const name of ages) {
    if (input[name] !== null && input[name] > input.max_age_seconds) issues.push(`${name}: exceeds the declared age policy`);
  }
  let available = null;
  if (quantities.every(name => input[name] !== null)) {
    const value = BigInt(input.inventory_units) - BigInt(input.reserved_units) -
      BigInt(input.pending_outbound_units) - BigInt(input.safety_stock_units);
    if (value < -BigInt(Number.MAX_SAFE_INTEGER) || value > BigInt(Number.MAX_SAFE_INTEGER)) {
      throw new Error('Available quantity exceeds the exact calculation range');
    }
    available = Number(value);
  }
  return {
    state: issues.length ? 'hold' : 'analysis-ready',
    available_units: available,
    issues,
    business_write_authorized: false
  };
}

if (typeof module !== 'undefined') module.exports = {reviewInventory};
