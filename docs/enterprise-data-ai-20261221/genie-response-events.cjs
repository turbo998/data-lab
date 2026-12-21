const {isDeepStrictEqual} = require('node:util');
const itemTypes = new Set(['response.output_item.added','response.output_item.updated','response.output_item.done']);
const terminals = new Map([['response.completed','completed'],['response.failed','failed'],['response.incomplete','incomplete']]);

function responseIds(response) {
  if (!response || !['id','conversation_id'].every(key=>typeof response[key]==='string' && response[key].trim())) throw new Error('Reference response requires response and conversation IDs');
  return {response_id:response.id,conversation_id:response.conversation_id};
}

function message(item) {
  if (!item || item.type!=='message' || typeof item.id!=='string' || !item.id.trim() || !['commentary','final_answer'].includes(item.phase) || !Array.isArray(item.content)) throw new Error('Reference output requires an explicit message snapshot and phase');
  if (!item.content.every(part=>part && part.type==='output_text' && typeof part.text==='string')) throw new Error('Reference supports output_text message parts only');
  return structuredClone(item);
}

function assembleGenieResponse(events) {
  if (!Array.isArray(events)) throw new Error('Pass parsed JSON events for the supported Genie One reference subset');
  let ids = null, terminal = null, last = -1;
  const seen = new Map(), items = new Map();
  for (const event of events) {
    if (!event || !Number.isSafeInteger(event.sequence_number) || event.sequence_number<0 || typeof event.type!=='string') throw new Error('Reference events need nonnegative integer sequence_number and type');
    const sequence = event.sequence_number;
    if (seen.has(sequence)) {
      if (!isDeepStrictEqual(seen.get(sequence),event)) throw new Error('Conflicting duplicate sequence number');
      continue;
    }
    if (sequence<last) throw new Error('Out-of-order reference events require explicit reconciliation');
    if (terminal) throw new Error('Unexpected new event after the terminal response');
    seen.set(sequence,structuredClone(event));
    last=sequence;
    if (event.type==='response.created') {
      if (ids) throw new Error('A reference stream can create only one response');
      ids=responseIds(event.response);
    } else if (itemTypes.has(event.type)) {
      if (!ids) throw new Error('response.created must precede message events in this reference');
      if (!Number.isSafeInteger(event.output_index) || event.output_index<0) throw new Error('Message output_index must be a nonnegative integer');
      items.set(event.output_index,message(event.item));
    } else if (terminals.has(event.type)) {
      if (!ids) throw new Error('response.created must precede a terminal event in this reference');
      const actual=responseIds(event.response);
      if (!isDeepStrictEqual(actual,ids)) throw new Error('Terminal response IDs differ from accepted response');
      if (event.response.status!==terminals.get(event.type) || !Array.isArray(event.response.output)) throw new Error('Terminal type, status and authoritative output must agree');
      terminal=structuredClone(event.response);
      terminal.output=terminal.output.map(message);
    } else {
      throw new Error(`Unsupported reference event type: ${event.type}`);
    }
  }
  const output=terminal ? terminal.output : [...items].sort(([a],[b])=>a-b).map(([,item])=>item);
  const parts=output.filter(item=>item.phase==='final_answer').flatMap(item=>item.content.map(part=>part.text)).filter(text=>text.trim());
  const available=terminal?.status==='completed' && parts.length>0;
  return {
    provenance:'synthetic',acceptance:ids?'accepted':'unknown',
    response_id:ids?.response_id ?? null,conversation_id:ids?.conversation_id ?? null,
    response_status:terminal?terminal.status:(ids?'in_progress':'unknown'),
    output_items:output,final_text_available:Boolean(available),final_text_parts:available?parts:[],
    needs_get_recovery:Boolean(ids&&!terminal),safe_to_repost:false,
    error:terminal?.error ?? null,business_delivery_authorized:false,cloud_request_executed:false,
    limitations:'Offline reduction of a declared Genie One JSON-event subset only. No HTTP/SSE byte framing, networking, authentication, persistence, full provider schema, all-cloud adapter, cancellation or business-data/authorization proof. Empty observations leave acceptance unknown; terminal snapshots replace previews, and final text is not business approval.'
  };
}

module.exports = {assembleGenieResponse};
