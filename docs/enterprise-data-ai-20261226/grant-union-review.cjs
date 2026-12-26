function grantUnionReview(input) {
  if (!input || typeof input !== 'object') throw new TypeError('Grant declarations are required');
  if (typeof input.complete !== 'boolean' || typeof input.mature !== 'boolean') {
    throw new TypeError('Complete and mature declarations must be explicit booleans');
  }
  function ids(values, field) {
    if (values === null) return null;
    if (!Array.isArray(values)) throw new TypeError(`${field}: an explicit array or null is required`);
    const result = new Set();
    for (const value of values) {
      if (typeof value !== 'string' || !value.trim()) throw new TypeError(`${field}: nonempty IDs are required`);
      const normalized = value.trim();
      if (result.has(normalized)) throw new RangeError(`${field}: duplicate normalized ID`);
      result.add(normalized);
    }
    return result;
  }
  const expected = ids(input.expected_ids, 'expected_ids');
  if (!Array.isArray(input.roles)) throw new TypeError('roles: an explicit array is required');
  const roleIds = new Set();
  const grants = input.roles.map(role => {
    if (!role || typeof role.role_id !== 'string' || !role.role_id.trim()) throw new TypeError('A nonempty role_id is required');
    const normalized = role.role_id.trim();
    if (roleIds.has(normalized)) throw new RangeError('Duplicate normalized role_id');
    roleIds.add(normalized);
    return ids(role.allowed_ids, 'allowed_ids');
  });
  const result = {
    state: 'hold', expected_count: expected?.size ?? null, declared_role_count: roleIds.size,
    declared_union_count: null, declared_union_ids: null, out_of_scope_ids: null,
    native_policy_executed: false, identity_verified: false, production_access_authorized: false
  };
  if (!input.complete || !input.mature || expected === null || grants.some(grant => grant === null)) return result;
  const union = new Set();
  for (const grant of grants) for (const id of grant) union.add(id);
  const outside = [...union].filter(id => !expected.has(id)).sort();
  return {
    ...result, state: outside.length ? 'review-required' : 'review-ready',
    declared_union_count: union.size, declared_union_ids: [...union].sort(), out_of_scope_ids: outside
  };
}

module.exports = {grantUnionReview};
