const test = require('node:test');
const assert = require('node:assert/strict');
const {assembleGenieResponse} = require('./genie-response-events.cjs');

const ids={id:'synthetic-response',conversation_id:'synthetic-conversation'};
const created={type:'response.created',sequence_number:0,response:{...ids,status:'in_progress',output:[]}};
const text=value=>({id:'synthetic-message',type:'message',phase:'final_answer',status:'completed',content:[{type:'output_text',text:value,annotations:[]}]});
const item=(sequence_number,type,value)=>({type,sequence_number,output_index:0,item:text(value)});
const done=(status,sequence_number,value)=>({type:`response.${status}`,sequence_number,response:{...ids,status,output:value?[text(value)]:[]}});

test('message snapshots replace by output index and terminal output replaces every preview',()=>{
  const update=item(2,'response.output_item.updated','revised preview');
  const result=assembleGenieResponse([created,item(1,'response.output_item.added','old preview'),update,structuredClone(update),item(3,'response.output_item.done','draft complete'),done('completed',4,'authoritative final')]);
  assert.equal(result.output_items.length,1);
  assert.deepEqual(result.final_text_parts,['authoritative final']);
  assert.equal(result.needs_get_recovery,false);
});

test('failed and incomplete terminal responses never promote partial text to final success',()=>{
  for (const status of ['failed','incomplete']) {
    const terminal=done(status,2,'partial answer');
    terminal.response.error={code:'synthetic_error',message:'Synthetic failure, not a cloud response'};
    const result=assembleGenieResponse([created,item(1,'response.output_item.added','visible draft'),terminal]);
    assert.equal(result.response_status,status);
    assert.equal(result.final_text_available,false);
    assert.deepEqual(result.final_text_parts,[]);
  }
  assert.equal(assembleGenieResponse([created,done('completed',1,null)]).final_text_available,false);
});

test('a disconnect after acceptance preserves recovery IDs and empty observations remain uncertain',()=>{
  const partial=assembleGenieResponse([created,item(1,'response.output_item.done','not terminal')]);
  assert.equal(partial.needs_get_recovery,true);
  assert.equal(partial.response_id,'synthetic-response');
  assert.equal(partial.final_text_available,false);
  assert.equal(partial.safe_to_repost,false);
  const unknown=assembleGenieResponse([]);
  assert.equal(unknown.acceptance,'unknown');
  assert.equal(unknown.response_id,null);
  assert.equal(unknown.safe_to_repost,false);
});

test('conflicting replays, reordered events, crossed IDs and malformed terminal states fail explicitly',()=>{
  const first=item(1,'response.output_item.added','one');
  assert.throws(()=>assembleGenieResponse([created,first,{...first,item:text('different')}]),/Conflicting duplicate/);
  assert.throws(()=>assembleGenieResponse([created,item(2,'response.output_item.done','two'),first]),/Out-of-order/);
  const crossed=done('completed',1,'final');
  crossed.response.id='other-response';
  assert.throws(()=>assembleGenieResponse([created,crossed]),/IDs differ/);
  const mismatch=done('completed',1,'final');
  mismatch.response.status='failed';
  assert.throws(()=>assembleGenieResponse([created,mismatch]),/must agree/);
  assert.throws(()=>assembleGenieResponse([first]),/created must precede/);
});
