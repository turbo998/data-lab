function projectDeclaredOrders(events) {
  if (!Array.isArray(events)) throw new Error('Declare an array of complete order revisions');
  const delivered = new Map();
  const byOrder = new Map();
  let duplicateDeliveries = 0;
  for (const event of events) {
    if (!event || typeof event.event_id !== 'string' || !event.event_id.trim() ||
      !Array.isArray(event.order_key) || event.order_key.length !== 2 ||
      event.order_key.some(part => typeof part !== 'string' || !part.trim()) ||
      !Number.isSafeInteger(event.version) || event.version < 1 ||
      !['upsert', 'delete'].includes(event.operation) ||
      (event.operation === 'upsert' && event.amount_cents !== null &&
        (!Number.isSafeInteger(event.amount_cents) || event.amount_cents < 0)) ||
      (event.operation === 'delete' && event.amount_cents !== null)) {
      throw new Error('Require event ID, two-part business key, positive revision, and whole-state cents or explicit unknown/tombstone null');
    }
    const normalized = {
      order_key: [...event.order_key], version: event.version,
      operation: event.operation, amount_cents: event.amount_cents
    };
    const payload = JSON.stringify(normalized);
    if (delivered.has(event.event_id)) {
      if (delivered.get(event.event_id) !== payload) throw new Error('One event ID has conflicting content');
      duplicateDeliveries++;
      continue;
    }
    delivered.set(event.event_id, payload);
    const key = JSON.stringify(event.order_key);
    if (!byOrder.has(key)) byOrder.set(key, new Map());
    const versions = byOrder.get(key);
    if (!versions.has(event.version)) versions.set(event.version, new Map());
    versions.get(event.version).set(payload, normalized);
  }
  const conflicts = [];
  const orders = [];
  let knownTotal = 0;
  let unknownOrders = 0;
  for (const [key, versions] of [...byOrder].sort(([a], [b]) => a.localeCompare(b))) {
    const latest = [...versions.keys()].reduce((highest, version) => Math.max(highest, version), 0);
    const candidates = [...versions.get(latest).values()];
    if (candidates.length !== 1) {
      conflicts.push({order_key: JSON.parse(key), version: latest, candidates});
      continue;
    }
    const order = candidates[0];
    orders.push(order);
    if (order.operation === 'delete') continue;
    if (order.amount_cents === null) unknownOrders++;
    else {
      knownTotal += order.amount_cents;
      if (!Number.isSafeInteger(knownTotal)) throw new Error('Order sum exceeds safe integer cents');
    }
  }
  const state = conflicts.length || unknownOrders ? 'needs_review' : 'complete_declared_projection';
  return {
    state, delivery_count: events.length, duplicate_deliveries: duplicateDeliveries,
    known_current_amount_cents: knownTotal,
    complete_current_amount_cents: state === 'complete_declared_projection' ? knownTotal : null,
    unknown_orders: unknownOrders, conflicts, orders
  };
}

module.exports = {projectDeclaredOrders};
