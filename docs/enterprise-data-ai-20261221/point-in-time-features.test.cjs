const test = require('node:test');
const assert = require('node:assert/strict');
const {featuresAt} = require('./point-in-time-features.cjs');

const row = {id:'observed',tenant_id:'synthetic-retailer',entity_id:'basket-a',feature_name:'purchases_7d',feature_view_version:'v1',event_at:'2026-12-01T09:50:00Z',available_at:'2026-12-01T09:51:00Z',value:3};
const input = {prediction_id:'synthetic-prediction',tenant_id:row.tenant_id,entity_id:row.entity_id,feature_view_version:'v1',prediction_at:'2026-12-01T10:00:00Z',features:['purchases_7d'],rows:[row]};

test('historical features exclude future events and corrections that were unavailable at prediction time',()=>{
  const late={...row,id:'late',available_at:'2026-12-01T10:30:00Z',value:9};
  const future={...row,id:'future',event_at:'2026-12-01T10:20:00Z',available_at:'2026-12-01T10:21:00Z',value:11};
  assert.equal(featuresAt({...input,rows:[row,late,future]}).lookups[0].value,3);
  assert.equal(featuresAt({...input,prediction_at:'2026-12-01T10:30:00Z',rows:[row,late]}).lookups[0].value,9);
  const boundary={...row,id:'boundary',event_at:input.prediction_at,available_at:input.prediction_at,value:4};
  assert.equal(featuresAt({...input,rows:[row,boundary]}).lookups[0].selected_row_id,'boundary');
});

test('entity, tenant and feature-view versions never silently cross during lookup',()=>{
  const otherTenant={...row,id:'other-tenant',tenant_id:'synthetic-other',value:99};
  const otherEntity={...row,id:'other-entity',entity_id:'basket-b',value:98};
  const otherVersion={...row,id:'other-version',feature_view_version:'v2',value:97};
  assert.equal(featuresAt({...input,rows:[otherTenant,otherEntity,otherVersion,row]}).lookups[0].selected_row_id,'observed');
  assert.equal(featuresAt({...input,rows:[otherVersion]}).lookups[0].status,'missing');
});

test('known zero, latest unknown and missing features remain distinct without an older-value fallback',()=>{
  const old={...row,id:'old-unknown',feature_name:'unknown',event_at:'2026-12-01T09:40:00Z',available_at:'2026-12-01T09:41:00Z',value:7};
  const unknown={...row,id:'new-unknown',feature_name:'unknown',value:null};
  const zero={...row,id:'known-zero',feature_name:'zero',value:0};
  const result=featuresAt({...input,features:['zero','unknown','missing'],rows:[old,unknown,zero]});
  assert.deepEqual(result.lookups.map(item=>[item.feature_name,item.status,item.value]),[['zero','available',0],['unknown','unknown',null],['missing','missing',null]]);
  assert.equal(result.lookups[1].selected_row_id,'new-unknown');
});

test('duplicate IDs, ambiguous temporal revisions and malformed observations fail explicitly',()=>{
  assert.throws(()=>featuresAt({...input,rows:[row,row]}),/IDs must be unique/);
  assert.throws(()=>featuresAt({...input,rows:[row,{...row,id:'ambiguous',value:4}]}),/temporal feature keys/);
  assert.throws(()=>featuresAt({...input,prediction_at:'2026-02-30T00:00:00Z'}),/valid UTC/);
  assert.throws(()=>featuresAt({...input,rows:[{...row,value:Infinity}]}),/finite numeric/);
  assert.throws(()=>featuresAt({...input,features:['purchases_7d','purchases_7d']}),/features must be unique/);
  assert.throws(()=>featuresAt({...input,rows:[{...row,available_at:null}]}),/UTC second/);
});
