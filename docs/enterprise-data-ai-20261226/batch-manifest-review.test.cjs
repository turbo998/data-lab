const test = require('node:test');
const assert = require('node:assert/strict');
const {batchManifestReview} = require('./batch-manifest-review.cjs');
const ids = ['a', 'b', 'c', 'd', 'e'];
const results = [
  {request_id: 'd', status: 'error', validated: false},
  {request_id: 'b', status: 'success', validated: true},
  {request_id: 'a', status: 'success', validated: true},
  {request_id: 'c', status: 'success', validated: true}
];
test('unordered result IDs preserve missing and failed requests without model or publication success', () => {
  const result = batchManifestReview({request_ids: ids, results, complete: true, terminal: true});
  assert.equal(result.state, 'hold');
  assert.equal(result.expected_count, 5);
  assert.equal(result.returned_count, 4);
  assert.equal(result.successful_count, 3);
  assert.equal(result.error_count, 1);
  assert.deepEqual(result.missing_ids, ['e']);
  assert.equal(result.model_accuracy, null);
  assert.equal(result.publish_authorized, false);
  assert.equal(result.rerun_authorized, false);
});
test('complete artifacts with errors or unvalidated results require review; incomplete and nonterminal HOLD', () => {
  const complete = {request_ids: ['a'], results: [{request_id: 'a', status: 'success', validated: true}], complete: true, terminal: true};
  assert.equal(batchManifestReview(complete).state, 'review-ready');
  for (const row of [{request_id: 'a', status: 'error', validated: false}, {request_id: 'a', status: 'success', validated: null}]) {
    assert.equal(batchManifestReview({...complete, results: [row]}).state, 'review-required');
  }
  for (const input of [{...complete, complete: false}, {...complete, terminal: false}, {...complete, request_ids: [], results: []},
    {...complete, results: [{request_id: 'a', status: 'unknown', validated: null}]}]) {
    assert.equal(batchManifestReview(input).state, 'hold');
  }
});
test('duplicate, unexpected IDs and malformed result declarations fail explicitly', () => {
  assert.throws(() => batchManifestReview({request_ids: ['a', 'a'], results: [], complete: true, terminal: true}), /unique/);
  assert.throws(() => batchManifestReview({request_ids: ids, results: [...results, results[0]], complete: true, terminal: true}), /unique/);
  assert.throws(() => batchManifestReview({request_ids: ids, results: [{request_id: 'other', status: 'success', validated: true}], complete: true, terminal: true}), /expected/);
  assert.throws(() => batchManifestReview({request_ids: ids, results: [{request_id: 'a', status: 'success'}], complete: true, terminal: true}), /validation/);
});
