const fs = require('node:fs');

function instant(value, name) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) throw new Error(`${name} requires an explicit UTC second timestamp`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString().replace('.000Z','Z') !== value) throw new Error(`${name} is not a valid UTC instant`);
  return parsed;
}

function closeAt(input) {
  if (!input || !Array.isArray(input.rows) || !Array.isArray(input.controls)) throw new Error('Close input requires rows and controls');
  const effective = instant(input.effective_through,'effective_through');
  const known = instant(input.known_through,'known_through');
  const ids = new Set();
  const groups = new Map();
  const excluded = [];
  const unmapped = [];
  const keyFor = row => JSON.stringify([row.company,row.currency,row.bucket]);
  const validate = row => {
    if (!row || typeof row.company !== 'string' || !row.company.trim() || !/^[A-Z]{3}$/.test(row.currency ?? '') || !['reserve_movement','paid_movement'].includes(row.bucket)) throw new Error('Rows and controls need company, three-letter currency and a distinct movement bucket');
    if (row.amount_cents !== null && !Number.isSafeInteger(row.amount_cents)) throw new Error('Amounts require signed safe integer cents or explicit unknown null');
  };
  for (const row of input.rows) {
    validate(row);
    if (typeof row.id !== 'string' || !row.id.trim() || ids.has(row.id)) throw new Error('Journal IDs must be nonempty and unique');
    if (row.claim_id !== null && (typeof row.claim_id !== 'string' || !row.claim_id.trim())) throw new Error('Claim mapping requires a nonempty ID or explicit unmapped null');
    ids.add(row.id);
    const effectiveAt = instant(row.effective_at,`${row.id}.effective_at`);
    const knownAt = instant(row.known_at,`${row.id}.known_at`);
    if (effectiveAt > effective || knownAt > known) {
      excluded.push({id:row.id,after_effective_cutoff:effectiveAt>effective,not_yet_known:knownAt>known});
      continue;
    }
    if (row.claim_id === null) unmapped.push(row.id);
    const key = keyFor(row);
    if (!groups.has(key)) groups.set(key,{company:row.company,currency:row.currency,bucket:row.bucket,known_subtotal_cents:0,unpriced_ids:[],row_ids:[]});
    const group = groups.get(key);
    group.row_ids.push(row.id);
    if (row.amount_cents === null) group.unpriced_ids.push(row.id);
    else {
      group.known_subtotal_cents += row.amount_cents;
      if (!Number.isSafeInteger(group.known_subtotal_cents)) throw new Error('Close subtotal exceeds safe integer cents');
    }
  }
  const controlKeys = new Set();
  const comparisons = input.controls.map(control => {
    validate(control);
    const key = keyFor(control);
    if (controlKeys.has(key)) throw new Error('Control scopes must be unique');
    controlKeys.add(key);
    const group = groups.get(key);
    const observed = group && !group.unpriced_ids.length ? group.known_subtotal_cents : null;
    const difference = observed === null || control.amount_cents === null ? null : observed-control.amount_cents;
    if (difference !== null && !Number.isSafeInteger(difference)) throw new Error('Control difference exceeds safe integer cents');
    return {company:control.company,currency:control.currency,bucket:control.bucket,control_cents:control.amount_cents,observed_cents:observed,difference_cents:difference};
  });
  const uncontrolled = [...groups].filter(([key])=>!controlKeys.has(key)).map(([,group])=>({company:group.company,currency:group.currency,bucket:group.bucket}));
  const reconciled = comparisons.length>0 && comparisons.every(row=>row.difference_cents===0) && !unmapped.length && !uncontrolled.length;
  return {
    provenance:'synthetic',production_certification:false,effective_through:input.effective_through,known_through:input.known_through,
    status:reconciled?'reconciled_for_declared_controls':'review',
    groups:[...groups.values()],controls:comparisons,excluded,unmapped_claim_ids:unmapped,uncontrolled_scopes:uncontrolled,
    limitations:'Local signed-cent movement reconciliation only. No actuarial reserve estimation, FX conversion, general-ledger posting, authentication, legal compliance or multi-table cloud transaction proof.'
  };
}

module.exports = {closeAt};
if (require.main === module) {
  const [file] = process.argv.slice(2);
  if (!file) throw new Error('Pass a synthetic close input JSON file');
  process.stdout.write(JSON.stringify(closeAt(JSON.parse(fs.readFileSync(file,'utf8'))),null,2)+'\n');
}
