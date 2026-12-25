const test = require('node:test');
const assert = require('node:assert/strict');
const {deliveryMetrics} = require('./delivery-metrics.cjs');
const orders = [
  {id: 'o1', on_time: true, in_full: true}, {id: 'o2', on_time: true, in_full: true},
  {id: 'o3', on_time: true, in_full: true}, {id: 'o4', on_time: true, in_full: false},
  {id: 'o5', on_time: false, in_full: true}
];
const input = {orders, cohort_mature: true, source_complete: true};

test('OTIF counts the joint order predicate, not on-time or multiplied marginal rates', () => {
  const result = deliveryMetrics(input);
  assert.equal(result.denominator, 5);
  assert.equal(result.on_time_rate, 0.8);
  assert.equal(result.in_full_rate, 0.8);
  assert.equal(result.otif_count, 3);
  assert.equal(result.otif_rate, 0.6);
  assert.notEqual(result.otif_rate, result.on_time_rate * result.in_full_rate);
  assert.equal(result.business_action_authorized, false);
});

test('unknown, empty, immature and incomplete cohorts cannot become smaller denominators or zero OTIF', () => {
  for (const variant of [
    {...input, orders: orders.map(order => order.id === 'o4' ? {...order, in_full: null} : order)},
    {...input, orders: []}, {...input, cohort_mature: false}, {...input, source_complete: false}
  ]) {
    const result = deliveryMetrics(variant);
    assert.equal(result.state, 'hold');
    assert.equal(result.denominator, null);
    assert.equal(result.otif_rate, null);
  }
  assert.equal(deliveryMetrics({...input, orders: [{id: 'known-failure', on_time: false, in_full: false}]}).otif_rate, 0);
});

test('duplicate normalized orders and malformed delivery declarations fail explicitly', () => {
  assert.throws(() => deliveryMetrics({...input, orders: [...orders, orders[0]]}), /unique/);
  for (const on_time of [undefined, 'true', 0]) assert.throws(() => deliveryMetrics({...input, orders: [{id: 'o', on_time, in_full: true}]}));
  assert.throws(() => deliveryMetrics({...input, source_complete: null}));
});
