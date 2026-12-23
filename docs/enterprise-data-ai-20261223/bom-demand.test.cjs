const test = require('node:test');
const assert = require('node:assert/strict');
const {declaredBomDemand} = require('./bom-demand.cjs');

const example = () => ({
  revision: 'synthetic-bom-v1', root: 'KIT', unit: 'each', quantity: 10,
  max_depth: 8, max_expansions: 100,
  nodes: [{id: 'KIT', kind: 'assembly'}, {id: 'SUB', kind: 'assembly'},
    {id: 'PART', kind: 'component'}],
  lines: [{id: 'l1', parent: 'KIT', child: 'SUB', units_per: 2},
    {id: 'l2', parent: 'SUB', child: 'PART', units_per: 3},
    {id: 'l3', parent: 'KIT', child: 'PART', units_per: 1}]
});

test('gross demand multiplies each path and adds shared components rather than globally deduplicating them', () => {
  const input = example();
  const result = declaredBomDemand(input);
  assert.deepEqual(result.component_totals, {PART: 70});
  assert.deepEqual(result.contributions.map(row => row.quantity), [60, 10]);
  assert.deepEqual(declaredBomDemand({...input, lines: [...input.lines].reverse()}), result);
});

test('cycles, missing recipes and exhausted budgets fail instead of returning partial gross demand', () => {
  const input = example();
  input.lines.push({id: 'cycle', parent: 'SUB', child: 'KIT', units_per: 1});
  assert.throws(() => declaredBomDemand(input), /Cycle/);
  assert.throws(() => declaredBomDemand({...example(), max_depth: 1}), /no complete result/);
  assert.throws(() => declaredBomDemand({...example(), max_expansions: 1}), /no complete result/);
  assert.throws(() => declaredBomDemand({...example(), lines: []}), /Missing assembly recipe/);
});

test('unknown/fractional units, duplicate line identities and overflow remain explicit input errors', () => {
  const input = example();
  input.lines[0].units_per = null;
  assert.throws(() => declaredBomDemand(input), /positive integer/);
  input.lines[0].units_per = 0.5;
  assert.throws(() => declaredBomDemand(input), /positive integer/);
  assert.throws(() => declaredBomDemand({...example(), quantity: Number.MAX_SAFE_INTEGER}), /safe integer/);
  const duplicate = example();
  duplicate.lines.push({...duplicate.lines[0]});
  assert.throws(() => declaredBomDemand(duplicate), /unique IDs/);
});
