'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic} = require('../enterprise-data-ai-20261220/render.cjs');
const {reviewCounterInterval} = require('./production-counter.cjs');
const root = __dirname;
const slug = 'manufacturing-counter-quantity';
const out = path.join(root, slug);
const normalized = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const fixtureBytes = Buffer.from(normalized(path.join(root, `${slug}.fixtures.json`)));
const fixtures = JSON.parse(fixtureBytes);
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const moduleSource = normalized(path.join(root, 'production-counter.cjs'));
const exportLine = 'module.exports = {CounterInputError, reviewCounterInterval};';
if (!moduleSource.includes(exportLine)) throw new Error('Counter module export changed; update the browser adapter');
renderTopic(path.join(root, `${slug}.topic.json`), root);
fs.writeFileSync(path.join(out, 'counter-evidence.json'), JSON.stringify({
  provenance: 'synthetic', native_query_executed: false, actual_equipment_accessed: false,
  fixture_sha256: sha(fixtureBytes), scope: fixtures.scope,
  cases: fixtures.cases.map(item => ({
    id: item.id, expected_state: item.expected_state, expected_delta: item.expected_delta,
    observed: reviewCounterInterval(item.input)
  }))
}, null, 2) + '\n');
for (const locale of ['zh-CN', 'en']) {
  const zh = locale === 'zh-CN';
  const labels = zh ? {
    title: '合成累计读数：保留声明区间差与未知状态',
    example: '手写样本对', input: '可编辑两样本JSON', evaluate: '检查声明区间',
    invalid: '输入无效', note: '只是两样本与声明epoch的精确算术；不推断重置，不认证设备/物理产量、不分配班次，也不发任何控制。'
  } : {
    title: 'Synthetic cumulative readings: declared interval or explicit unknown',
    example: 'Hand-authored sample pair', input: 'Editable two-sample JSON',
    evaluate: 'Review declared interval', invalid: 'Invalid input',
    note: 'Exact declared-epoch arithmetic only: no reset inference, device/physical truth, shift allocation or control action.'
  };
  const section = `<section class="panel" id="counter-workbench"><h2>${labels.title}</h2><p class="note">${labels.note}</p><label for="counter-fixture">${labels.example}</label><select id="counter-fixture">${fixtures.cases.map((item, index) => `<option value="${index}">${item.id}</option>`).join('')}</select><label for="counter-input">${labels.input}</label><textarea id="counter-input" rows="24" spellcheck="false" style="width:100%;font-family:Consolas,'Courier New',monospace;background:var(--cp-surface);color:var(--cp-text);border-color:var(--cp-border-strong)"></textarea><p><button id="counter-evaluate" type="button">${labels.evaluate}</button></p><pre id="counter-result" role="status" aria-live="polite"></pre></section>`;
  const extra = `
(() => {
${moduleSource.replace(exportLine, '')}
const fixtures=${JSON.stringify(fixtures).replace(/</g, '\\u003c')};
const labels=${JSON.stringify(labels)};
const selector=document.getElementById('counter-fixture');
const input=document.getElementById('counter-input');
const result=document.getElementById('counter-result');
function evaluate(){
 try {
  const output=reviewCounterInterval(JSON.parse(input.value));
  result.dataset.state=output.state;
  result.textContent=JSON.stringify(output,null,2);
 } catch(error) {
  if(!(error instanceof CounterInputError)&&!(error instanceof SyntaxError)) throw error;
  result.dataset.state='invalid';
  result.textContent=labels.invalid+': '+error.message;
 }
}
function selectFixture(){
 input.value=JSON.stringify(fixtures.cases[Number(selector.value)].input,null,2);
 evaluate();
}
selector.addEventListener('change',selectFixture);
document.getElementById('counter-evaluate').addEventListener('click',evaluate);
selectFixture();
})();`;
  const file = path.join(out, `workbench.${locale}.html`);
  let html = fs.readFileSync(file, 'utf8');
  const original = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!original) throw new Error('Expected the original self-contained workbench script');
  const script = `${original[1]}\n${extra}`;
  const digest = crypto.createHash('sha256').update(script).digest('base64');
  html = html.replace('<section class="panel">', section + '<section class="panel">')
    .replace(original[0], () => `<script>${script}</script>`)
    .replace(/script-src 'sha256-[^']+'/, `script-src 'sha256-${digest}'`);
  fs.writeFileSync(file, html);
  const cardsFile = path.join(out, `cards.${locale}.html`);
  const mobile = `@media(max-width:720px){.deck{width:100%;padding:12px}.card{width:100%;height:auto;min-height:0;padding:24px;overflow:visible}.card h1{font-size:30px}.card .grid,.card .three{grid-template-columns:1fr}.card .code{font-size:14px}.card th,.card td{padding:8px;font-size:13px}}`;
  fs.writeFileSync(cardsFile, fs.readFileSync(cardsFile, 'utf8').replace('</style>', mobile + '</style>'));
}
fs.writeFileSync(path.join(out, 'seal.json'), JSON.stringify({
  files: Object.fromEntries(fs.readdirSync(out).filter(name => name !== 'seal.json').sort()
    .map(name => [name, sha(fs.readFileSync(path.join(out, name)))]))
}, null, 2) + '\n');
