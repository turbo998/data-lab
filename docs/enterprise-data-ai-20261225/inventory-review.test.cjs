const test = require('node:test');
const assert = require('node:assert/strict');
const {reviewInventory} = require('./inventory-review.cjs');
const base = {
  inventory_units: 120, reserved_units: 35, pending_outbound_units: 10, safety_stock_units: 15,
  inventory_age_seconds: 30, reservation_age_seconds: 30, max_age_seconds: 30,
  inventory_scope_complete: true, reservation_scope_complete: true
};

test('declared freshness boundary admits analytical review only, never inventory writes', () => {
  assert.deepEqual(reviewInventory(base), {
    state: 'analysis-ready', available_units: 60, issues: [], business_write_authorized: false
  });
  assert.equal(reviewInventory({...base, reservation_age_seconds: 31}).state, 'hold');
});

test('unknown values and incomplete sources stay explicit even when a query could show a quantity', () => {
  const unknown = reviewInventory({...base, reserved_units: null});
  assert.equal(unknown.available_units, null);
  assert.equal(unknown.state, 'hold');
  assert.ok(unknown.issues.some(issue => issue.includes('reserved_units')));
  assert.equal(reviewInventory({...base, reservation_scope_complete: false}).state, 'hold');
  assert.equal(reviewInventory({...base, inventory_age_seconds: null}).state, 'hold');
});

test('signed availability is not clipped and invalid or overflowing quantities fail explicitly', () => {
  assert.equal(reviewInventory({...base, inventory_units: 50}).available_units, -10);
  assert.throws(() => reviewInventory({...base, reserved_units: undefined}), /integer/);
  assert.throws(() => reviewInventory({...base, inventory_units: -1}), /nonnegative/);
  assert.throws(() => reviewInventory({...base, reserved_units: Number.MAX_SAFE_INTEGER,
    pending_outbound_units: Number.MAX_SAFE_INTEGER}), /range/);
});
