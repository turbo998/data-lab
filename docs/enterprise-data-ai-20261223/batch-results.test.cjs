const test = require('node:test');
const assert = require('node:assert/strict');
const {reconcileDeclaredBatch} = require('./batch-results.cjs');

test('completed batch labels cannot hide row errors or missing planned requests', () => {
  const result = reconcileDeclaredBatch({job_status: 'COMPLETED', expected_ids: ['a', 'b', 'c'],
    results: [{id: 'a', state: 'success'}, {id: 'b', state: 'error'}]});
  assert.equal(result.declared_successful_results_complete, false);
  assert.deepEqual(result.errors, ['b']);
  assert.deepEqual(result.missing, ['c']);
  assert.equal(result.business_approved, false);
});

test('duplicate and unexpected IDs never become successful manifest coverage', () => {
  const result = reconcileDeclaredBatch({job_status: 'COMPLETED', expected_ids: ['a'],
    results: [{id: 'a', state: 'success'}, {id: 'a', state: 'success'},
      {id: 'other-tenant', state: 'success'}]});
  assert.equal(result.declared_manifest_covered, false);
  assert.deepEqual(result.duplicates, ['a']);
  assert.deepEqual(result.unexpected, ['other-tenant']);
});

test('all successful normalized results still authorize only review, not business action', () => {
  const result = reconcileDeclaredBatch({job_status: 'COMPLETED', expected_ids: ['a'],
    results: [{id: 'a', state: 'success'}]});
  assert.equal(result.state, 'ready_for_result_review');
  assert.equal(result.business_approved, false);
  assert.throws(() => reconcileDeclaredBatch({job_status: 'COMPLETED', expected_ids: ['a', 'a'],
    results: []}), /unique nonempty/);
  assert.throws(() => reconcileDeclaredBatch({job_status: 'COMPLETED', expected_ids: ['a'],
    results: [{id: 'a'}]}), /explicit IDs/);
});
