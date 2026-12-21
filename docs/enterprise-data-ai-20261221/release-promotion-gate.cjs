const fields = ['environment','code_revision','artifact_revision','configuration_revision','data_contract_revision','authorization_revision'];
const required = ['compile','query_validation','data_assertions','permission_scope','app_health','rollback_compatibility'];
const states = new Set(['passed','failed','unknown','not_run']);

function validateBinding(binding,name,allowUnknown) {
  if (!binding || typeof binding !== 'object' || Array.isArray(binding)) throw new Error(`${name} requires an explicit release binding`);
  for (const field of fields) {
    if (!Object.hasOwn(binding,field)) throw new Error(`${name} is missing ${field}; use explicit null for an unknown observation`);
    const value = binding[field];
    if (allowUnknown && value===null) continue;
    if (typeof value !== 'string' || !value.trim() || value!==value.trim()) throw new Error(`${name}.${field} must be a nonempty exact revision label`);
  }
}

function mismatches(actual,expected) {
  return fields.filter(field=>actual[field]===null || actual[field]!==expected[field]);
}

function promotionGate(input) {
  if (!input || !Array.isArray(input.checks)) throw new Error('Declare expected, observed and explicit release checks');
  validateBinding(input.expected,'expected',false);
  validateBinding(input.observed,'observed',true);
  const checks = new Map();
  for (const check of input.checks) {
    if (!check || !required.includes(check.name) || checks.has(check.name)) throw new Error('Release check names must be supported and unique');
    if (!states.has(check.status)) throw new Error(`${check.name} requires passed, failed, unknown or not_run status`);
    validateBinding(check.binding,`${check.name}.binding`,true);
    checks.set(check.name,check);
  }
  const observedMismatches = mismatches(input.observed,input.expected);
  const results = required.map(name=>{
    const check = checks.get(name);
    if (!check) return {name,status:'missing',binding_matches:false,mismatched_fields:[],satisfied:false};
    const different = mismatches(check.binding,input.expected);
    return {name,status:check.status,binding_matches:!different.length,mismatched_fields:different,satisfied:check.status==='passed' && !different.length};
  });
  const complete = !observedMismatches.length && results.every(check=>check.satisfied);
  return {
    provenance:'synthetic',observed_binding_mismatches:observedMismatches,checks:results,
    decision:complete?'ready_for_owner_review':'hold',
    production_release_authorized:false,cloud_checks_executed:false,
    limitations:'Local consistency of supplied synthetic evidence only. Revision labels and passed statuses are not independently authenticated. No cloud compilation, SQL validation, data/permission tests, health checks, rollout or owner approval are executed.'
  };
}

module.exports = {promotionGate};
