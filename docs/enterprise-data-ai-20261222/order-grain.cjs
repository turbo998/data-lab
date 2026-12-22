function text(value, field) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) {
    throw new Error(`${field} must be a nonempty trimmed string`);
  }
  return value;
}

function integer(value) {
  if (!Number.isSafeInteger(value)) throw new Error('Amounts and totals require safe integer cents');
  return value;
}

function auditFanout(input) {
  if (!input || !Array.isArray(input.orders) || !Array.isArray(input.touches)) {
    throw new Error('Explicit orders and touches arrays are required');
  }
  const orders = new Map();
  for (const order of input.orders) {
    if (!order) throw new Error('Order must be an object');
    const tenant = text(order.tenant_id, 'tenant_id');
    const id = text(order.order_id, 'order_id');
    const currency = text(order.currency, 'currency');
    if (!/^[A-Z]{3}$/.test(currency)) throw new Error('Currency must be an explicit three-letter code');
    integer(order.net_cents);
    const key = JSON.stringify([tenant, id]);
    if (orders.has(key)) throw new Error('Duplicate tenant/order grain');
    orders.set(key, {...order, touchCount: 0, campaigns: new Set()});
  }
  const touchIds = new Set();
  for (const touch of input.touches) {
    if (!touch) throw new Error('Touch must be an object');
    const tenant = text(touch.tenant_id, 'tenant_id');
    const id = text(touch.touch_id, 'touch_id');
    const orderId = text(touch.order_id, 'order_id');
    const campaign = text(touch.campaign_id, 'campaign_id');
    const touchKey = JSON.stringify([tenant, id]);
    if (touchIds.has(touchKey)) throw new Error('Duplicate tenant/touch grain');
    touchIds.add(touchKey);
    const order = orders.get(JSON.stringify([tenant, orderId]));
    if (!order) throw new Error('Touch has no matching tenant/order');
    order.touchCount++;
    order.campaigns.add(campaign);
  }
  const groups = new Map();
  for (const order of orders.values()) {
    const key = JSON.stringify([order.tenant_id, order.currency]);
    if (!groups.has(key)) {
      groups.set(key, {
        tenant_id: order.tenant_id, currency: order.currency,
        order_count: 0, base_cents: 0, naive_row_count: 0,
        naive_left_join_cents: 0, unassigned_cents: 0,
        amounts: new Set(), campaigns: new Map()
      });
    }
    const group = groups.get(key);
    const rows = Math.max(1, order.touchCount);
    group.order_count++;
    group.base_cents = integer(group.base_cents + order.net_cents);
    group.naive_row_count = integer(group.naive_row_count + rows);
    group.naive_left_join_cents = integer(group.naive_left_join_cents + integer(order.net_cents * rows));
    group.amounts.add(order.net_cents);
    if (!order.touchCount) group.unassigned_cents = integer(group.unassigned_cents + order.net_cents);
    for (const campaign of order.campaigns) {
      group.campaigns.set(campaign, integer((group.campaigns.get(campaign) ?? 0) + order.net_cents));
    }
  }
  return [...groups.values()].map(({amounts, campaigns, ...group}) => ({
    ...group,
    bad_sum_distinct_cents: [...amounts].reduce((sum, amount) => integer(sum + amount), 0),
    overlapping_campaign_membership_cents: Object.fromEntries([...campaigns].sort(([a], [b]) => a.localeCompare(b)))
  }));
}

module.exports = {auditFanout};
