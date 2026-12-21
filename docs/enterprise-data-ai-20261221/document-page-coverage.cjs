function pageCoverage(input) {
  if (!input || !Number.isSafeInteger(input.page_count) || input.page_count<1) throw new Error('Declare a positive source page_count');
  const indexes = (values,name) => {
    if (!Array.isArray(values)) throw new Error(`${name} requires explicit zero-based page indexes`);
    const seen = new Set();
    for (const value of values) {
      if (!Number.isSafeInteger(value) || value<0 || value>=input.page_count || seen.has(value)) throw new Error(`${name} contains duplicate or out-of-range page indexes`);
      seen.add(value);
    }
    return seen;
  };
  const expected = input.selected_indexes===null
    ? new Set(Array.from({length:input.page_count},(_,index)=>index))
    : indexes(input.selected_indexes,'selected_indexes');
  if (!expected.size) throw new Error('Selected scope must include at least one source page');
  const returned = indexes(input.returned_indexes,'returned_indexes');
  const failed = indexes(input.failed_indexes,'failed_indexes');
  const missing = [...expected].filter(index=>!returned.has(index));
  const unexpected = [...returned].filter(index=>!expected.has(index));
  const failures = [...failed];
  const complete = !missing.length && !unexpected.length && !failures.length;
  return {
    provenance:'synthetic',index_convention:'zero_based_original_source_page',
    source_page_count:input.page_count,selected_indexes:[...expected].sort((a,b)=>a-b),
    returned_indexes:[...returned].sort((a,b)=>a-b),
    missing_indexes:missing,unexpected_indexes:unexpected,failed_indexes:failures,
    status:complete?'complete_for_declared_page_scope':'blocked',
    full_document_coverage:complete && expected.size===input.page_count,
    semantic_correctness_verified:false,contract_validity_verified:false,
    limitations:'Local index/completeness checks only. They do not execute OCR, authenticate source access, verify extracted meaning, signatures, contract applicability or legal validity.'
  };
}

module.exports = {pageCoverage};
