'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic} = require('../enterprise-data-ai-20261220/render.cjs');
const {reviewCandidate} = require('./catalog-review.cjs');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const root = __dirname;
const slug = 'retail-catalog-taxonomy-review';
const out = path.join(root, slug);
const fixtureBytes = Buffer.from(fs.readFileSync(path.join(root, `${slug}.fixtures.json`), 'utf8').replace(/\r\n?/g, '\n'));
const fixtures = JSON.parse(fixtureBytes);
const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[char]));
const moduleSource = fs.readFileSync(path.join(root, 'catalog-review.cjs'), 'utf8').replace(/\r\n?/g, '\n');
const exportLine = 'module.exports = {CatalogInputError, CONTRACT, reviewCandidate};';
if (!moduleSource.includes(exportLine)) throw new Error('Review module export changed; update the browser adapter');

renderTopic(path.join(root, `${slug}.topic.json`), root);
fs.writeFileSync(path.join(out, 'catalog-evidence.json'), JSON.stringify({
  provenance: 'synthetic',
  model_evaluation_executed: false,
  fixture_sha256: sha(fixtureBytes),
  candidate_checks: fixtures.cases.map(item => ({
    id: item.id, expected_state: item.expected_state,
    observed: reviewCandidate(item.source, item.candidate)
  })),
  contract_scope: fixtures.scope
}, null, 2) + '\n');
for (const locale of ['zh-CN', 'en']) {
  const zh = locale === 'zh-CN';
  const options = fixtures.cases.map((item, index) =>
    `<option value="${index}">${escape(item.id)}</option>`).join('');
  const labels = zh ? {
    title: '合成候选检查：只进入人工审阅，不授权上架',
    example: '手写示例', source: '当前合成来源与版本', candidate: '可编辑候选JSON',
    evaluate: '检查候选', result: '检查结果', invalid: '候选无效',
    note: '切换示例后可编辑候选。字面证据存在不代表语义正确；没有模型调用、全文理解、真实审批或PIM写入。'
  } : {
    title: 'Synthetic candidate checks: human review, never publication',
    example: 'Hand-authored fixture', source: 'Current synthetic source and revision',
    candidate: 'Editable candidate JSON', evaluate: 'Check candidate', result: 'Check result',
    invalid: 'Invalid candidate',
    note: 'Select a fixture, then edit its candidate. Quote occurrence does not establish semantic truth. No model call, full-text understanding, real approval or PIM write.'
  };
  const section = `<section class="panel" id="catalog-review"><h2>${labels.title}</h2><p class="note">${labels.note}</p><label for="catalog-fixture">${labels.example}</label><select id="catalog-fixture">${options}</select><div class="grid"><div><h3>${labels.source}</h3><pre id="catalog-source"></pre></div><div><label for="catalog-candidate">${labels.candidate}</label><textarea id="catalog-candidate" rows="20" spellcheck="false" style="width:100%;font:inherit"></textarea></div></div><button id="catalog-evaluate" type="button">${labels.evaluate}</button><h3>${labels.result}</h3><pre id="catalog-result" role="status" aria-live="polite"></pre></section>`;
  const extra = `
(() => {
${moduleSource.replace(exportLine, '')}
const fixtures=${JSON.stringify(fixtures).replace(/</g, '\\u003c')};
const labels=${JSON.stringify(labels)};
const selector=document.getElementById('catalog-fixture');
const candidate=document.getElementById('catalog-candidate');
const source=document.getElementById('catalog-source');
const result=document.getElementById('catalog-result');
function evaluate(){
 try {
  const output=reviewCandidate(fixtures.cases[Number(selector.value)].source,JSON.parse(candidate.value));
  result.dataset.state=output.state;
  result.textContent=JSON.stringify(output,null,2);
 } catch(error) {
  if(!(error instanceof CatalogInputError)&&!(error instanceof SyntaxError)) throw error;
  result.dataset.state='invalid';
  result.textContent=labels.invalid+': '+error.message;
 }
}
function selectFixture(){
 const item=fixtures.cases[Number(selector.value)];
 source.textContent=JSON.stringify(item.source,null,2);
 candidate.value=JSON.stringify(item.candidate,null,2);
 evaluate();
}
selector.addEventListener('change',selectFixture);
document.getElementById('catalog-evaluate').addEventListener('click',evaluate);
selectFixture();
})();`;
  const filename = path.join(out, `workbench.${locale}.html`);
  let html = fs.readFileSync(filename, 'utf8');
  const original = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!original) throw new Error('Expected the original self-contained workbench script');
  const script = `${original[1]}\n${extra}`;
  const digest = crypto.createHash('sha256').update(script).digest('base64');
  html = html.replace('<section class="panel">', section + '<section class="panel">')
    .replace(original[0], () => `<script>${script}</script>`)
    .replace(/script-src 'sha256-[^']+'/, `script-src 'sha256-${digest}'`);
  fs.writeFileSync(filename, html);
  const cardsFile = path.join(out, `cards.${locale}.html`);
  const mobile = `@media(max-width:720px){.deck{width:100%;padding:12px}.card{width:100%;height:auto;min-height:0;padding:24px;overflow:visible}.card h1{font-size:30px}.card .grid,.card .three{grid-template-columns:1fr}.card .code{font-size:14px}.card th,.card td{padding:8px;font-size:13px}}`;
  fs.writeFileSync(cardsFile, fs.readFileSync(cardsFile, 'utf8').replace('</style>', mobile + '</style>'));
}
const files = fs.readdirSync(out).filter(name => name !== 'seal.json').sort();
fs.writeFileSync(path.join(out, 'seal.json'), JSON.stringify({
  files: Object.fromEntries(files.map(name => [name, sha(fs.readFileSync(path.join(out, name)))]))
}, null, 2) + '\n');
