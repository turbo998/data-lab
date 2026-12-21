const {instant} = require('./time-contract.cjs');

function label(value,name) {
  if (typeof value !== 'string' || !value.trim() || value!==value.trim()) throw new Error(`${name} requires a nonempty exact label`);
}

function featuresAt(input) {
  if (!input || !Array.isArray(input.rows) || !Array.isArray(input.features) || !input.features.length) throw new Error('Declare a prediction scope, rows and at least one requested feature');
  for (const name of ['prediction_id','tenant_id','entity_id','feature_view_version']) label(input[name],name);
  const at = instant(input.prediction_at,'prediction_at');
  const requested = new Set();
  for (const feature of input.features) {
    label(feature,'requested feature');
    if (requested.has(feature)) throw new Error('Requested features must be unique');
    requested.add(feature);
  }
  const ids = new Set();
  const temporalKeys = new Set();
  const rows = input.rows.map((row,index)=>{
    if (!row || typeof row !== 'object') throw new Error(`rows[${index}] requires an explicit feature record`);
    for (const name of ['id','tenant_id','entity_id','feature_name','feature_view_version']) label(row[name],`rows[${index}].${name}`);
    if (ids.has(row.id)) throw new Error('Feature record IDs must be unique within the fixture');
    ids.add(row.id);
    if (!Object.hasOwn(row,'value') || (row.value!==null && !Number.isFinite(row.value))) throw new Error(`rows[${index}].value requires a finite numeric observation or explicit unknown null`);
    const event = instant(row.event_at,`rows[${index}].event_at`);
    const available = instant(row.available_at,`rows[${index}].available_at`);
    const key = JSON.stringify([row.tenant_id,row.entity_id,row.feature_name,row.feature_view_version,event,available]);
    if (temporalKeys.has(key)) throw new Error('Duplicate temporal feature keys are ambiguous; resolve source revisions explicitly');
    temporalKeys.add(key);
    return {...row,event,available};
  });
  const lookups = [...requested].map(feature_name=>{
    const candidates = rows.filter(row=>row.tenant_id===input.tenant_id && row.entity_id===input.entity_id && row.feature_view_version===input.feature_view_version && row.feature_name===feature_name && row.event<=at && row.available<=at);
    candidates.sort((a,b)=>b.event-a.event || b.available-a.available);
    const selected = candidates[0];
    if (!selected) return {feature_name,status:'missing',selected_row_id:null,value:null,event_at:null,available_at:null};
    return {
      feature_name,status:selected.value===null?'unknown':'available',
      selected_row_id:selected.id,value:selected.value,event_at:selected.event_at,available_at:selected.available_at
    };
  });
  return {
    provenance:'synthetic',prediction_id:input.prediction_id,tenant_id:input.tenant_id,entity_id:input.entity_id,
    feature_view_version:input.feature_view_version,prediction_at:input.prediction_at,lookups,
    cloud_lookup_executed:false,training_or_serving_certification:false,
    limitations:'Local temporal/key consistency for caller-supplied historical numeric observations at UTC-second precision. No authenticated source/availability proof, feature-value correctness, TTL, label/transform leakage audit, model training, online-store lookup, freshness SLO or prediction-accuracy validation.'
  };
}

module.exports = {featuresAt};
