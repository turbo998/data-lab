const test = require('node:test');
const assert = require('node:assert/strict');
const {assessDeclaredRoute} = require('./declared-route.cjs');

const example = () => ({
  policy: {
    processing_regions: ['region-a', 'region-b'], storage_regions: ['region-a'],
    processors: ['approved-platform'], max_storage_hours: 24
  },
  inventory: {complete: true, stages: [
    {id: 'inference', kind: 'processing', regions: ['region-a', 'region-b'],
      processors: ['approved-platform']},
    {id: 'history', kind: 'storage', regions: ['region-a'],
      processors: ['approved-platform'], retention_hours: 24}
  ]}
});

test('all declared candidate destinations and retained history are checked, not just the home region', () => {
  const input = example();
  assert.equal(assessDeclaredRoute(input).state, 'within_declared_contract');
  input.inventory.stages[0].regions.push('region-outside');
  input.inventory.stages[1].retention_hours = 25;
  const result = assessDeclaredRoute(input);
  assert.equal(result.state, 'outside_declared_contract');
  assert.deepEqual(result.issues.map(issue => issue.field).sort(), ['regions', 'retention_hours']);
});

test('unknowns and incomplete inventories cannot pass, and observed violations still prevail', () => {
  const input = example();
  input.inventory.complete = false;
  input.inventory.stages[1].retention_hours = null;
  assert.equal(assessDeclaredRoute(input).state, 'needs_review');
  input.inventory.stages[0].processors = ['unapproved-processor'];
  assert.equal(assessDeclaredRoute(input).state, 'outside_declared_contract');
  input.inventory = {complete: true, stages: []};
  assert.equal(assessDeclaredRoute(input).state, 'needs_review');
});

test('processing and storage scopes remain distinct; malformed evidence is an explicit error', () => {
  const input = example();
  input.inventory.stages[1].regions = ['region-b'];
  assert.equal(assessDeclaredRoute(input).state, 'outside_declared_contract');
  input.inventory.stages[1].regions = null;
  assert.equal(assessDeclaredRoute(input).state, 'needs_review');
  for (const invalid of [[], ['region-a', 'region-a'], ['']]) {
    assert.throws(() => assessDeclaredRoute({...input,
      policy: {...input.policy, processing_regions: invalid}}), /unique nonempty/);
  }
  input.inventory.stages[1].retention_hours = undefined;
  assert.throws(() => assessDeclaredRoute(input), /explicit unknown/);
  input.inventory.stages[1].retention_hours = 0;
  input.inventory.stages[1].id = 'inference';
  assert.throws(() => assessDeclaredRoute(input), /unique IDs/);
});
