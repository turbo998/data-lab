const test = require('node:test');
const assert = require('node:assert/strict');
const {grantUnionReview} = require('./grant-union-review.cjs');
const base = {expected_ids: ['a', 'b'], complete: true, mature: true};

test('declared role grants form a union, not an intersection or duplicate count', () => {
  const result = grantUnionReview({...base, roles: [
    {role_id: 'regional', allowed_ids: ['a', 'b']},
    {role_id: 'overlap', allowed_ids: ['b', 'c']}
  ]});
  assert.equal(result.state, 'review-required');
  assert.equal(result.declared_union_count, 3);
  assert.deepEqual(result.declared_union_ids, ['a', 'b', 'c']);
  assert.deepEqual(result.out_of_scope_ids, ['c']);
  assert.equal(result.production_access_authorized, false);
});

test('unknown, incomplete or immature grants HOLD without shrinking the declared union; known empty is zero', () => {
  const roles = [{role_id: 'regional', allowed_ids: ['a']}, {role_id: 'unknown', allowed_ids: null}];
  for (const input of [
    {...base, roles}, {...base, roles: [], complete: false},
    {...base, roles: [], mature: false}, {...base, roles: [], expected_ids: null}
  ]) {
    const result = grantUnionReview(input);
    assert.equal(result.state, 'hold');
    assert.equal(result.declared_union_count, null);
    assert.equal(result.out_of_scope_ids, null);
  }
  assert.equal(grantUnionReview({...base, roles: []}).declared_union_count, 0);
  assert.equal(grantUnionReview({...base, roles: [{role_id: 'regional', allowed_ids: ['a', 'b']}]}).state, 'review-ready');
});

test('missing scopes, duplicate normalized IDs or roles and invalid declarations fail explicitly', () => {
  assert.throws(() => grantUnionReview({...base, roles: [{role_id: 'r', allowed_ids: ['a', ' a ']}]}), /duplicate normalized ID/);
  assert.throws(() => grantUnionReview({...base, roles: [{role_id: 'r', allowed_ids: []}, {role_id: ' r ', allowed_ids: []}]}), /Duplicate normalized role/);
  assert.throws(() => grantUnionReview({...base, roles: [{role_id: 'r'}]}), /explicit array or null/);
  assert.throws(() => grantUnionReview({...base, roles: [], complete: null}), /explicit booleans/);
});
