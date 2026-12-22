function count(value, field) {
  if (typeof value !== 'string' || !/^(0|[1-9]\d*)$/.test(value)) {
    throw new Error(`${field} requires an exact nonnegative decimal string`);
  }
  return BigInt(value);
}

function identifier(value) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) {
    throw new Error('Result and page identities must be nonempty trimmed strings');
  }
  return value;
}

function resultCoverage(input) {
  const states = ['PENDING', 'RUNNING', 'SUCCEEDED', 'FAILED', 'CANCELED', 'CLOSED'];
  if (!input || !states.includes(input.state) || !Array.isArray(input.pages) ||
      typeof input.has_more !== 'boolean' || typeof input.truncated !== 'boolean' ||
      !Array.isArray(input.fatal_errors) || input.fatal_errors.some(error => typeof error !== 'string')) {
    throw new Error('Explicit normalized state, pages, flags and fatal errors are required');
  }
  identifier(input.result_id);
  const total = input.total_rows === null ? null : count(input.total_rows, 'total_rows');
  const ids = new Set();
  const pages = input.pages.map(page => {
    if (!page || identifier(page.result_id) !== input.result_id) throw new Error('Page belongs to a different result');
    identifier(page.page_id);
    if (ids.has(page.page_id)) throw new Error('Duplicate page identity');
    ids.add(page.page_id);
    return {offset: count(page.offset, 'offset'), rows: count(page.row_count, 'row_count')};
  }).sort((a, b) => a.offset < b.offset ? -1 : a.offset > b.offset ? 1 : 0);
  let cursor = 0n;
  let received = 0n;
  let contiguous = true;
  for (const page of pages) {
    if (page.offset !== cursor) contiguous = false;
    cursor = page.offset + page.rows;
    received += page.rows;
  }
  const reasons = [];
  if (input.fatal_errors.length) reasons.push('fatal_error');
  if (input.truncated) reasons.push('truncated');
  if (input.has_more) reasons.push('more_pages');
  if (total === null) reasons.push('unknown_total');
  if (!contiguous || (total !== null && received !== total)) reasons.push('coverage_mismatch');
  const status = ['FAILED', 'CANCELED', 'CLOSED'].includes(input.state) ? 'execution_unavailable'
    : input.state !== 'SUCCEEDED' ? 'pending'
    : reasons.length ? 'review_required' : 'transport_complete';
  return {
    status, reasons, declared_received_rows: received.toString(),
    expected_total_rows: total === null ? null : total.toString()
  };
}

module.exports = {resultCoverage};
