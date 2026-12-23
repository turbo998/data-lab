const test = require('node:test');
const assert = require('node:assert/strict');
const {projectDeclaredOrders} = require('./order-replay.cjs');

const row = (event_id, version, amount_cents, order = 'one', operation = 'upsert') => ({
  event_id, order_key: ['store-a', order], version, operation, amount_cents
});

test('duplicate delivery and late old revisions do not duplicate or regress full-state orders', () => {
  const events = [row('first', 1, 10000), row('changed', 2, 12000),
    row('first', 1, 10000), row('other', 1, 8000, 'two')];
  const forward = projectDeclaredOrders(events);
  assert.equal(forward.complete_current_amount_cents, 20000);
  assert.equal(forward.duplicate_deliveries, 1);
  assert.deepEqual(projectDeclaredOrders([...events].reverse()), forward);
});

test('a later tombstone is retained so replaying an older upsert does not resurrect the order', () => {
  const result = projectDeclaredOrders([row('deleted', 3, null, 'one', 'delete'),
    row('old', 2, 12000), row('remaining', 1, 8000, 'two')]);
  assert.equal(result.complete_current_amount_cents, 8000);
  assert.equal(result.orders.find(order => order.order_key[1] === 'one').operation, 'delete');
});

test('unknown amounts and conflicting latest revisions keep the complete total unknown', () => {
  const result = projectDeclaredOrders([row('left', 2, 12000), row('right', 2, 13000),
    row('unknown', 1, null, 'two'), row('known', 1, 8000, 'three')]);
  assert.equal(result.state, 'needs_review');
  assert.equal(result.complete_current_amount_cents, null);
  assert.equal(result.known_current_amount_cents, 8000);
  assert.equal(result.unknown_orders, 1);
  assert.equal(result.conflicts.length, 1);
  assert.deepEqual(projectDeclaredOrders([
    row('same-a', 1, 8000), row('same-b', 1, 8000)
  ]).complete_current_amount_cents, 8000);
});

test('conflicting event IDs, incomplete revisions and unsafe monetary arithmetic fail explicitly', () => {
  assert.throws(() => projectDeclaredOrders([row('same', 1, 100), row('same', 2, 200)]),
    /conflicting content/);
  assert.throws(() => projectDeclaredOrders([{...row('missing', 1, 100), amount_cents: undefined}]),
    /whole-state/);
  assert.throws(() => projectDeclaredOrders([row('huge-a', 1, Number.MAX_SAFE_INTEGER),
    row('huge-b', 1, 1, 'two')]), /safe integer/);
});
