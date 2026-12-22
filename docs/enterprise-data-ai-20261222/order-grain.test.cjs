const test = require('node:test');
const assert = require('node:assert/strict');
const {auditFanout} = require('./order-grain.cjs');

const order = (id, cents = 10000, tenant = 'demo-a', currency = 'USD') =>
  ({tenant_id: tenant, order_id: id, currency, net_cents: cents});
const touch = (id, orderId, campaign = 'campaign-a', tenant = 'demo-a') =>
  ({tenant_id: tenant, touch_id: id, order_id: orderId, campaign_id: campaign});

test('one-to-many joins inflate money while distinct amounts lose legitimate equal orders', () => {
  const [result] = auditFanout({
    orders: [order('one'), order('two')],
    touches: [touch('t1', 'one'), touch('t2', 'one', 'campaign-b')]
  });
  assert.equal(result.order_count, 2);
  assert.equal(result.base_cents, 20000);
  assert.equal(result.naive_left_join_cents, 30000);
  assert.equal(result.bad_sum_distinct_cents, 10000);
  assert.equal(result.unassigned_cents, 10000);
});

test('repeat touches are not extra campaign memberships and currencies/tenants never blend', () => {
  const result = auditFanout({
    orders: [order('one', 0), order('one', -100, 'demo-b'), order('euro', 200, 'demo-a', 'EUR')],
    touches: [touch('t1', 'one'), touch('t2', 'one')]
  });
  assert.equal(result.length, 3);
  assert.equal(result[0].overlapping_campaign_membership_cents['campaign-a'], 0);
  assert.equal(result[1].base_cents, -100);
  assert.equal(result[2].currency, 'EUR');
  assert.deepEqual(auditFanout({orders: [], touches: []}), []);
});

test('signed adjustments survive fanout and campaign membership deduplicates per order', () => {
  const [result] = auditFanout({
    orders: [order('one', -50)],
    touches: [touch('t1', 'one'), touch('t2', 'one')]
  });
  assert.equal(result.naive_left_join_cents, -100);
  assert.equal(result.overlapping_campaign_membership_cents['campaign-a'], -50);
});

test('missing, duplicate, orphan, cross-tenant and unsafe data fail explicitly', () => {
  assert.throws(() => auditFanout({orders: []}), /Explicit/);
  assert.throws(() => auditFanout({orders: [order('x'), order('x')], touches: []}), /Duplicate tenant\/order/);
  assert.throws(() => auditFanout({orders: [order('x')], touches: [touch('t', 'x'), touch('t', 'x')]}), /Duplicate tenant\/touch/);
  assert.throws(() => auditFanout({orders: [order('x')], touches: [touch('t', 'x', 'p', 'demo-b')]}), /no matching/);
  assert.throws(() => auditFanout({orders: [order('x', null)], touches: []}), /safe integer/);
  assert.throws(() => auditFanout({orders: [order('x', Number.MAX_SAFE_INTEGER), order('y', 1)], touches: []}), /safe integer/);
});
