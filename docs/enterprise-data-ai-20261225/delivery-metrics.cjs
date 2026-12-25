function deliveryMetrics(input) {
  if (!input || !Array.isArray(input.orders) || typeof input.cohort_mature !== 'boolean' || typeof input.source_complete !== 'boolean') {
    throw new Error('Normalized orders and declared maturity/completeness are required');
  }
  const ids = new Set();
  let unknown = 0, onTime = 0, inFull = 0, both = 0;
  for (const order of input.orders) {
    if (!order || typeof order.id !== 'string' || !order.id.trim() || ids.has(order.id)) throw new Error('Normalized order IDs must be nonempty and unique');
    ids.add(order.id);
    if (![true, false, null].includes(order.on_time) || ![true, false, null].includes(order.in_full)) throw new Error('Normalized delivery flags must be boolean or explicit null');
    if (order.on_time === null || order.in_full === null) unknown++;
    if (order.on_time === true) onTime++;
    if (order.in_full === true) inFull++;
    if (order.on_time === true && order.in_full === true) both++;
  }
  const reasons = [
    ...(!input.cohort_mature ? ['Declared cohort is not mature'] : []),
    ...(!input.source_complete ? ['Declared source is incomplete'] : []),
    ...(!input.orders.length ? ['Empty declared order cohort'] : []),
    ...(unknown ? ['Unknown normalized delivery flags'] : [])
  ];
  const ready = reasons.length === 0;
  return {state: ready ? 'illustrative' : 'hold', reasons, declared_order_count: input.orders.length,
    denominator: ready ? input.orders.length : null,
    on_time_count: ready ? onTime : null, in_full_count: ready ? inFull : null, otif_count: ready ? both : null,
    on_time_rate: ready ? onTime / input.orders.length : null,
    in_full_rate: ready ? inFull / input.orders.length : null,
    otif_rate: ready ? both / input.orders.length : null,
    cloud_delivery_verified: false, business_action_authorized: false,
    scope: 'Normalized order-level timing/fullness and cohort declarations only; not raw carrier events, quantities, calendars, exclusions or contractual penalties'};
}

module.exports = {deliveryMetrics};
