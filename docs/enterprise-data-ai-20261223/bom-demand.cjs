function declaredBomDemand(input) {
  const label = value => typeof value === 'string' && value.trim() !== '';
  if (!input || !label(input.revision) || !label(input.root) || input.unit !== 'each' ||
    !Number.isSafeInteger(input.quantity) || input.quantity < 0 ||
    !Number.isInteger(input.max_depth) || input.max_depth < 1 || input.max_depth > 64 ||
    !Number.isInteger(input.max_expansions) || input.max_expansions < 1 ||
    input.max_expansions > 100000 || !Array.isArray(input.nodes) || !Array.isArray(input.lines)) {
    throw new Error('Declare a bounded each-unit BOM revision, root, integer quantity, nodes and lines');
  }
  const nodes = new Map();
  for (const node of input.nodes) {
    if (!node || !label(node.id) || nodes.has(node.id) ||
      !['assembly', 'component'].includes(node.kind)) throw new Error('Invalid or duplicate BOM node');
    nodes.set(node.id, node.kind);
  }
  if (!nodes.has(input.root)) throw new Error('Root is missing from declared nodes');
  const lines = new Map();
  const lineIds = new Set();
  for (const line of input.lines) {
    if (!line || !label(line.id) || lineIds.has(line.id) || !nodes.has(line.parent) ||
      !nodes.has(line.child) || !Number.isSafeInteger(line.units_per) || line.units_per <= 0 ||
      nodes.get(line.parent) !== 'assembly') {
      throw new Error('BOM lines need unique IDs, declared nodes, assembly parents and positive integer units');
    }
    lineIds.add(line.id);
    if (!lines.has(line.parent)) lines.set(line.parent, []);
    lines.get(line.parent).push(line);
  }
  for (const [id, kind] of nodes) {
    if (kind === 'assembly' && !lines.has(id)) throw new Error(`Missing assembly recipe: ${id}`);
  }
  const totals = new Map();
  const contributions = [];
  let expansions = 0;
  function visit(id, quantity, ancestry, path) {
    if (ancestry.includes(id)) throw new Error('Cycle in selected BOM paths');
    if (path.length > input.max_depth || ++expansions > input.max_expansions) {
      throw new Error('Declared expansion budget exceeded; no complete result');
    }
    if (nodes.get(id) === 'component') {
      const total = (totals.get(id) || 0) + quantity;
      if (!Number.isSafeInteger(total)) throw new Error('BOM quantity exceeds safe integer units');
      totals.set(id, total);
      contributions.push({component: id, quantity, path: [...path]});
      return;
    }
    for (const line of [...lines.get(id)].sort((a, b) => a.id.localeCompare(b.id))) {
      const next = quantity * line.units_per;
      if (!Number.isSafeInteger(next)) throw new Error('BOM quantity exceeds safe integer units');
      visit(line.child, next, [...ancestry, id], [...path, line.id]);
    }
  }
  visit(input.root, input.quantity, [], []);
  return {
    state: 'complete_declared_gross_demand', revision: input.revision, unit: input.unit,
    component_totals: Object.fromEntries([...totals].sort(([a], [b]) => a.localeCompare(b))),
    contributions, expansions,
    scope: 'Selected declared each-unit revision only; no engineering validity, effectivity selection, substitutions, scrap/yield, stock netting, procurement or physical instructions'
  };
}

module.exports = {declaredBomDemand};
