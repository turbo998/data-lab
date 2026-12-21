const test = require('node:test');
const assert = require('node:assert/strict');
const {pageCoverage} = require('./document-page-coverage.cjs');

const source = {page_count:3,selected_indexes:null,returned_indexes:[0,1,2],failed_indexes:[]};

test('one missing or failed page blocks complete-document publication',()=>{
  const missing=pageCoverage({...source,returned_indexes:[0,2]});
  assert.deepEqual(missing.missing_indexes,[1]);
  assert.equal(missing.full_document_coverage,false);
  assert.equal(missing.status,'blocked');
  const failed=pageCoverage({...source,failed_indexes:[1]});
  assert.equal(failed.status,'blocked');
});

test('complete selected pages are not relabeled as the entire contract',()=>{
  const selected=pageCoverage({...source,selected_indexes:[1],returned_indexes:[1]});
  assert.equal(selected.status,'complete_for_declared_page_scope');
  assert.equal(selected.full_document_coverage,false);
  assert.equal(selected.semantic_correctness_verified,false);
  assert.equal(selected.contract_validity_verified,false);
  assert.equal(pageCoverage(source).full_document_coverage,true);
});

test('original page coordinates reject duplicate, rebased, extra and invalid page sets',()=>{
  const extra=pageCoverage({...source,selected_indexes:[1],returned_indexes:[0,1]});
  assert.equal(extra.status,'blocked');
  assert.deepEqual(extra.unexpected_indexes,[0]);
  const rebased=pageCoverage({...source,selected_indexes:[2],returned_indexes:[0]});
  assert.deepEqual(rebased.missing_indexes,[2]);
  assert.throws(()=>pageCoverage({...source,returned_indexes:[0,0]}),/duplicate/);
  assert.throws(()=>pageCoverage({...source,returned_indexes:[1,2,3]}),/out-of-range/);
  assert.throws(()=>pageCoverage({...source,selected_indexes:[]}),/at least one/);
});
