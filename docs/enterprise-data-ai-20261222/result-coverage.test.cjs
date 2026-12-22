const test = require('node:test');
const assert = require('node:assert/strict');
const {resultCoverage} = require('./result-coverage.cjs');
const page = (id, offset, rows) =>
  ({result_id: 'demo-result', page_id: id, offset, row_count: rows});
const base = {
  result_id: 'demo-result', state: 'SUCCEEDED', total_rows: '100',
  has_more: false, truncated: false, fatal_errors: [],
  pages: [page('first', '0', '50'), page('second', '50', '50')]
};

test('a successful statement and a first page are not a complete transport result', () => {
  const partial = resultCoverage({...base, has_more: true, pages: [base.pages[0]]});
  assert.equal(partial.status, 'review_required');
  assert.ok(partial.reasons.includes('more_pages'));
  assert.equal(resultCoverage({...base, pages: [...base.pages].reverse()}).status, 'transport_complete');
});

test('truncation, fatal nested errors, pending state and wrong coverage never become success', () => {
  for (const change of [{truncated: true}, {fatal_errors: ['row limit']}, {state: 'RUNNING'},
    {state: 'CLOSED'}, {pages: [page('first', '0', '50'), page('second', '100', '50')]}]) {
    assert.notEqual(resultCoverage({...base, ...change}).status, 'transport_complete');
  }
});

test('unknown totals differ from known empty and integer precision is preserved', () => {
  assert.equal(resultCoverage({...base, total_rows: null}).expected_total_rows, null);
  assert.equal(resultCoverage({...base, total_rows: '0', pages: []}).status, 'transport_complete');
  const large = resultCoverage({...base, total_rows: '9007199254740993',
    pages: [page('declared-only', '0', '9007199254740992')]});
  assert.equal(large.status, 'review_required');
  assert.equal(large.expected_total_rows, '9007199254740993');
  assert.equal(large.declared_received_rows, '9007199254740992');
});

test('malformed counts, duplicate pages and cross-result pages fail explicitly', () => {
  assert.throws(() => resultCoverage({...base, total_rows: 100}), /decimal string/);
  assert.throws(() => resultCoverage({...base, has_more: undefined}), /Explicit/);
  assert.throws(() => resultCoverage({...base, pages: [base.pages[0], base.pages[0]]}), /Duplicate/);
  assert.throws(() => resultCoverage({...base, pages: [{...base.pages[0], result_id: 'other-result'}]}), /different result/);
});
