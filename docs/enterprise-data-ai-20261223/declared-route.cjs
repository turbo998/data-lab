function assessDeclaredRoute(input) {
  const nonemptySet = (value, label) => {
    if (!Array.isArray(value) || !value.length ||
      value.some(item => typeof item !== 'string' || !item.trim()) ||
      new Set(value).size !== value.length) {
      throw new Error(`${label} requires unique nonempty explicit labels`);
    }
    return new Set(value);
  };
  if (!input || !input.policy || !input.inventory ||
    typeof input.inventory.complete !== 'boolean' || !Array.isArray(input.inventory.stages)) {
    throw new Error('Declare policy and inventory with explicit completeness and stages');
  }
  const {policy, inventory} = input;
  const processing = nonemptySet(policy.processing_regions, 'Processing region policy');
  const storage = nonemptySet(policy.storage_regions, 'Storage region policy');
  const processors = nonemptySet(policy.processors, 'Processor policy');
  if (!Number.isFinite(policy.max_storage_hours) || policy.max_storage_hours < 0) {
    throw new Error('Maximum storage hours must be finite and nonnegative');
  }
  const issues = [];
  const ids = new Set();
  if (!inventory.complete || !inventory.stages.length) {
    issues.push({stage: null, field: 'inventory', state: 'unknown'});
  }
  for (const stage of inventory.stages) {
    if (!stage || typeof stage.id !== 'string' || !stage.id.trim() || ids.has(stage.id) ||
      !['processing', 'storage'].includes(stage.kind)) {
      throw new Error('Stages require unique IDs and processing/storage kinds');
    }
    ids.add(stage.id);
    for (const [field, allowed] of [
      ['regions', stage.kind === 'processing' ? processing : storage],
      ['processors', processors]
    ]) {
      if (stage[field] === null) issues.push({stage: stage.id, field, state: 'unknown'});
      else {
        const values = nonemptySet(stage[field], `${stage.id} ${field}`);
        const outside = [...values].filter(value => !allowed.has(value)).sort();
        if (outside.length) issues.push({stage: stage.id, field, state: 'outside', values: outside});
      }
    }
    if (stage.kind === 'storage') {
      if (stage.retention_hours === null) {
        issues.push({stage: stage.id, field: 'retention_hours', state: 'unknown'});
      } else if (!Number.isFinite(stage.retention_hours) || stage.retention_hours < 0) {
        throw new Error('Storage stages need finite nonnegative hours or explicit unknown null');
      } else if (stage.retention_hours > policy.max_storage_hours) {
        issues.push({stage: stage.id, field: 'retention_hours', state: 'outside',
          hours: stage.retention_hours});
      }
    }
  }
  return {
    state: issues.some(issue => issue.state === 'outside') ? 'outside_declared_contract' :
      issues.length ? 'needs_review' : 'within_declared_contract',
    declared_stage_count: inventory.stages.length,
    issues
  };
}

module.exports = {assessDeclaredRoute};
