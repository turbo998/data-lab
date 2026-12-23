const test = require('node:test');
const assert = require('node:assert/strict');
const {auditDeclaredMasterKeys} = require('./master-keys.cjs');

test('compound keys distinguish plants while reporting duplicate parents, orphan and ambiguous children', () => {
  const result = auditDeclaredMasterKeys({nullable_references: false, masters: [
    {id: 'm1', scope: 'plant-a', key: 'SUP1'},
    {id: 'm2', scope: 'plant-a', key: 'SUP1'},
    {id: 'm3', scope: 'plant-b', key: 'SUP1'}
  ], facts: [
    {id: 'f1', scope: 'plant-a', parent_key: 'SUP1'},
    {id: 'f2', scope: 'plant-a', parent_key: 'SUP2'},
    {id: 'f3', scope: 'plant-b', parent_key: 'SUP1'},
    {id: 'f4', scope: 'plant-a', parent_key: null}
  ]});
  assert.equal(result.state, 'violations_in_declared_rows');
  assert.deepEqual(result.duplicate_master_keys, [{key: ['plant-a', 'SUP1'], rows: ['m1', 'm2']}]);
  assert.deepEqual(result.ambiguous_reference_rows, ['f1']);
  assert.deepEqual(result.orphan_reference_rows, ['f2']);
  assert.deepEqual(result.missing_required_reference_rows, ['f4']);
});

test('reference nullability is separate from master-key validity', () => {
  const input = {nullable_references: true, masters: [{id: 'm1', scope: 'a', key: null}],
    facts: [{id: 'f1', scope: 'a', parent_key: null}]};
  const result = auditDeclaredMasterKeys(input);
  assert.deepEqual(result.missing_required_reference_rows, []);
  assert.deepEqual(result.null_master_key_rows, ['m1']);
  assert.equal(auditDeclaredMasterKeys({...input, masters: []}).state, 'declared_rows_pass');
  assert.equal(auditDeclaredMasterKeys({...input, masters: [], nullable_references: false}).state,
    'violations_in_declared_rows');
});

test('missing keys and ambiguous input identities are errors rather than empty-source success', () => {
  const row = {id: 'm1', scope: 'a', key: 'SUP1'};
  assert.throws(() => auditDeclaredMasterKeys({nullable_references: false,
    masters: [row, row], facts: []}), /distinct IDs/);
  assert.throws(() => auditDeclaredMasterKeys({nullable_references: false,
    masters: [{id: 'm1', scope: 'a'}], facts: []}), /explicit null/);
  assert.throws(() => auditDeclaredMasterKeys({masters: [], facts: []}), /nullability/);
});
