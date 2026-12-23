function auditDeclaredMasterKeys(input) {
  if (!input || typeof input.nullable_references !== 'boolean' ||
    !Array.isArray(input.masters) || !Array.isArray(input.facts)) {
    throw new Error('Declare master/fact arrays and the reference-nullability policy');
  }
  const index = new Map();
  const invalidMasterRows = [];
  function validateRows(rows, field) {
    const ids = new Set();
    for (const row of rows) {
      if (!row || typeof row.id !== 'string' || !row.id.trim() || ids.has(row.id) ||
        typeof row.scope !== 'string' || !row.scope.trim() ||
        (row[field] !== null && (typeof row[field] !== 'string' || !row[field].trim()))) {
        throw new Error('Rows need distinct IDs, explicit scope and a key string or explicit null');
      }
      ids.add(row.id);
    }
  }
  validateRows(input.masters, 'key');
  validateRows(input.facts, 'parent_key');
  for (const row of input.masters) {
    if (row.key === null) invalidMasterRows.push(row.id);
    else {
      const key = JSON.stringify([row.scope, row.key]);
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(row.id);
    }
  }
  const duplicates = [...index].filter(([, ids]) => ids.length > 1)
    .map(([key, ids]) => ({key: JSON.parse(key), rows: [...ids].sort()}))
    .sort((a, b) => JSON.stringify(a.key).localeCompare(JSON.stringify(b.key)));
  const missingRequired = [];
  const orphanReferences = [];
  const ambiguousReferences = [];
  for (const row of input.facts) {
    if (row.parent_key === null) {
      if (!input.nullable_references) missingRequired.push(row.id);
      continue;
    }
    const matches = index.get(JSON.stringify([row.scope, row.parent_key])) || [];
    if (!matches.length) orphanReferences.push(row.id);
    else if (matches.length > 1) ambiguousReferences.push(row.id);
  }
  return {
    state: duplicates.length || invalidMasterRows.length || missingRequired.length ||
      orphanReferences.length || ambiguousReferences.length ? 'violations_in_declared_rows' : 'declared_rows_pass',
    duplicate_master_keys: duplicates,
    null_master_key_rows: invalidMasterRows.sort(),
    missing_required_reference_rows: missingRequired.sort(),
    orphan_reference_rows: orphanReferences.sort(),
    ambiguous_reference_rows: ambiguousReferences.sort(),
    scope: 'Declared rows and compound scope/key only; not a database constraint, concurrent-write guarantee or complete-source certification'
  };
}

module.exports = {auditDeclaredMasterKeys};
