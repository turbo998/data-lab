const test = require('node:test');
const assert = require('node:assert/strict');
const {promotionGate} = require('./release-promotion-gate.cjs');

const binding = {
  environment:'synthetic-production',code_revision:'synthetic-code-2',
  artifact_revision:'synthetic-build-2',configuration_revision:'synthetic-config-3',
  data_contract_revision:'synthetic-gold-4',authorization_revision:'synthetic-rights-7'
};
const names = ['compile','query_validation','data_assertions','permission_scope','app_health','rollback_compatibility'];
const candidate = () => ({
  expected:{...binding},observed:{...binding},
  checks:names.map(name=>({name,status:'passed',binding:{...binding}}))
});

test('green compilation alone cannot replace query, data, permission, health or rollback evidence',()=>{
  const input = candidate();
  input.checks = input.checks.slice(0,1);
  const result = promotionGate(input);
  assert.equal(result.decision,'hold');
  assert.deepEqual(result.checks.filter(check=>check.status==='missing').map(check=>check.name),names.slice(1));
});

test('observed configuration drift and stale permission evidence block otherwise green releases',()=>{
  const drift = candidate();
  drift.observed.configuration_revision='synthetic-development-config';
  const result = promotionGate(drift);
  assert.equal(result.decision,'hold');
  assert.deepEqual(result.observed_binding_mismatches,['configuration_revision']);
  const stale = candidate();
  stale.checks.find(check=>check.name==='permission_scope').binding.authorization_revision='synthetic-rights-6';
  const held = promotionGate(stale);
  assert.equal(held.decision,'hold');
  assert.deepEqual(held.checks.find(check=>check.name==='permission_scope').mismatched_fields,['authorization_revision']);
});

test('failed, unknown and not-run gates stay distinct and malformed evidence fails explicitly',()=>{
  for (const status of ['failed','unknown','not_run']) {
    const input = candidate();
    input.checks[1].status=status;
    const result = promotionGate(input);
    assert.equal(result.decision,'hold');
    assert.equal(result.checks[1].status,status);
  }
  const unknown = candidate();
  unknown.observed.data_contract_revision=null;
  assert.deepEqual(promotionGate(unknown).observed_binding_mismatches,['data_contract_revision']);
  const duplicate = candidate();
  duplicate.checks.push(duplicate.checks[0]);
  assert.throws(()=>promotionGate(duplicate),/unique/);
  const absent = candidate();
  delete absent.observed.environment;
  assert.throws(()=>promotionGate(absent),/missing environment/);
  const invalid = candidate();
  invalid.checks[0].status='green';
  assert.throws(()=>promotionGate(invalid),/requires passed/);
});

test('complete matched evidence advances only to owner review rather than authorizing a deployment',()=>{
  assert.equal(promotionGate(candidate()).decision,'ready_for_owner_review');
  const otherEnvironment = candidate();
  otherEnvironment.checks[4].binding.environment='synthetic-development';
  assert.equal(promotionGate(otherEnvironment).decision,'hold');
});
