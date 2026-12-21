const test = require('node:test');
const assert = require('node:assert/strict');
const {closeAt} = require('./close-reconciliation.cjs');

const row = {id:'opening',company:'synthetic-insurer',currency:'USD',bucket:'reserve_movement',claim_id:'claim-a',amount_cents:10000,effective_at:'2026-12-01T00:00:00Z',known_at:'2026-12-01T01:00:00Z'};
const control = {company:row.company,currency:'USD',bucket:'reserve_movement',amount_cents:10000};
const input = {effective_through:'2026-12-20T23:59:59Z',known_through:'2026-12-21T02:00:00Z',rows:[row],controls:[control]};

test('effective and knowledge cutoffs preserve the original close instead of leaking a later correction',()=>{
  const correction={...row,id:'late-correction',amount_cents:-500,known_at:'2026-12-22T00:00:00Z'};
  const original=closeAt({...input,rows:[row,correction]});
  assert.equal(original.controls[0].observed_cents,10000);
  assert.equal(original.excluded[0].not_yet_known,true);
  const restated=closeAt({...input,known_through:'2026-12-22T00:00:00Z',rows:[row,correction]});
  assert.equal(restated.controls[0].difference_cents,-500);
  assert.equal(restated.status,'review');
});

test('unknown, absent, known zero and unmapped claims remain different',()=>{
  assert.equal(closeAt({...input,rows:[]}).controls[0].observed_cents,null);
  assert.equal(closeAt({...input,rows:[{...row,amount_cents:null}]}).controls[0].difference_cents,null);
  const zero=closeAt({...input,rows:[{...row,amount_cents:0}],controls:[{...control,amount_cents:0}]});
  assert.equal(zero.status,'reconciled_for_declared_controls');
  const unmapped=closeAt({...input,rows:[{...row,claim_id:null}]});
  assert.equal(unmapped.controls[0].difference_cents,0);
  assert.equal(unmapped.status,'review');
});

test('currencies, companies and paid versus reserve movements never silently net together',()=>{
  const paid={...row,id:'paid',bucket:'paid_movement',amount_cents:-10000};
  const euro={...row,id:'euro',currency:'EUR'};
  const result=closeAt({...input,rows:[row,paid,euro]});
  assert.equal(result.groups.length,3);
  assert.equal(result.controls[0].difference_cents,0);
  assert.equal(result.uncontrolled_scopes.length,2);
  assert.equal(result.status,'review');
});

test('duplicate IDs, invalid calendar timestamps and unsafe amounts fail explicitly',()=>{
  assert.throws(()=>closeAt({...input,rows:[row,row]}),/unique/);
  assert.throws(()=>closeAt({...input,known_through:'2026-02-30T00:00:00Z'}),/valid UTC/);
  assert.throws(()=>closeAt({...input,rows:[{...row,amount_cents:0.1}]}),/integer/);
  assert.throws(()=>closeAt({...input,rows:[{...row,amount_cents:Number.MAX_SAFE_INTEGER},{...row,id:'extra',amount_cents:1}]}),/subtotal/);
});
