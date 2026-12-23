'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic} = require('../enterprise-data-ai-20261220/render.cjs');
const {analyzeActivity} = require('./active-union.cjs');
const root = __dirname;
const slug = 'saas-active-users-merge-contract';
const out = path.join(root, slug);
const normalized = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const fixtureBytes = Buffer.from(normalized(path.join(root, `${slug}.fixtures.json`)));
const fixtures = JSON.parse(fixtureBytes);
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const moduleSource = normalized(path.join(root, 'active-union.cjs'));
const exportLine = 'module.exports = {ActivityInputError, analyzeActivity, scalarBounds};';
if (!moduleSource.includes(exportLine)) throw new Error('Activity module export changed; update the browser adapter');
renderTopic(path.join(root, `${slug}.topic.json`), root);
fs.writeFileSync(path.join(out, 'activity-evidence.json'), JSON.stringify({
  provenance: 'synthetic', native_sketch_executed: false,
  fixture_sha256: sha(fixtureBytes), scope: fixtures.scope,
  cases: fixtures.cases.map(item => ({
    id: item.id, expected_state: item.expected_state, expected_union: item.expected_union,
    observed: analyzeActivity(item.input)
  }))
}, null, 2) + '\n');
for (const locale of ['zh-CN', 'en']) {
  const zh = locale === 'zh-CN';
  const labels = zh ? {
    title: '合成去重工作台：相同每日标量不能恢复交集',
    example: '手写集合示例', input: '可编辑合成分区JSON', evaluate: '求合成已知身份并集',
    counts: '只有每日已知人数（十进制字符串数组）', bound: '检查标量的可能范围',
    invalid: '输入无效', note: '只使用合成非个人ID与精确Set；不运行sketch。可能范围不是置信区间，已知身份并集不是全窗口源完整性或计费认证。'
  } : {
    title: 'Synthetic uniqueness: identical daily scalars cannot recover overlap',
    example: 'Hand-authored set fixture', input: 'Editable synthetic partition JSON',
    evaluate: 'Union synthetic known identities', counts: 'Daily known counts only (decimal-string array)',
    bound: 'Check possible scalar range', invalid: 'Invalid input',
    note: 'Synthetic non-personal IDs and exact Set only, no sketches. A possible range is not a confidence interval; known-identity union is not source-completeness or billing certification.'
  };
  const style = "width:100%;font-family:Consolas,'Courier New',monospace;background:var(--cp-surface);color:var(--cp-text);border-color:var(--cp-border-strong)";
  const section = `<section class="panel" id="activity-workbench"><h2>${labels.title}</h2><p class="note">${labels.note}</p><label for="activity-fixture">${labels.example}</label><select id="activity-fixture">${fixtures.cases.map((item, index) => `<option value="${index}">${item.id}</option>`).join('')}</select><label for="activity-input">${labels.input}</label><textarea id="activity-input" rows="20" spellcheck="false" style="${style}"></textarea><p><button id="activity-evaluate" type="button">${labels.evaluate}</button></p><pre id="activity-result" role="status" aria-live="polite"></pre><label for="activity-counts">${labels.counts}</label><textarea id="activity-counts" rows="3" spellcheck="false" style="${style}"></textarea><p><button id="activity-bound" type="button">${labels.bound}</button></p><pre id="activity-bounds" role="status" aria-live="polite"></pre></section>`;
  const extra = `
(() => {
${moduleSource.replace(exportLine, '')}
const fixtures=${JSON.stringify(fixtures).replace(/</g, '\\u003c')};
const labels=${JSON.stringify(labels)};
const selector=document.getElementById('activity-fixture');
const input=document.getElementById('activity-input');
const counts=document.getElementById('activity-counts');
const result=document.getElementById('activity-result');
const bounds=document.getElementById('activity-bounds');
function showError(error,output){
 if(!(error instanceof ActivityInputError)&&!(error instanceof SyntaxError)) throw error;
 output.dataset.state='invalid';
 output.textContent=labels.invalid+': '+error.message;
}
function evaluate(){
 try {
  const output=analyzeActivity(JSON.parse(input.value));
  result.dataset.state=output.state;
  result.textContent=JSON.stringify(output,null,2);
 } catch(error) { showError(error,result); }
}
function bound(){
 try {
  const output=scalarBounds(JSON.parse(counts.value));
  bounds.dataset.state=output.state;
  bounds.textContent=JSON.stringify(output,null,2);
 } catch(error) { showError(error,bounds); }
}
function selectFixture(){
 const item=fixtures.cases[Number(selector.value)];
 input.value=JSON.stringify(item.input,null,2);
 const output=analyzeActivity(item.input);
 counts.value=JSON.stringify(output.partition_counts.map(partition=>partition.known_count));
 evaluate();bound();
}
selector.addEventListener('change',selectFixture);
document.getElementById('activity-evaluate').addEventListener('click',evaluate);
document.getElementById('activity-bound').addEventListener('click',bound);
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
