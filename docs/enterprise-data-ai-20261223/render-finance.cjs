'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic} = require('../enterprise-data-ai-20261220/render.cjs');
const {normalizeFinancialNumber} = require('./financial-number.cjs');
const root = __dirname;
const slug = 'finance-number-presentation';
const out = path.join(root, slug);
const normalized = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const fixtureBytes = Buffer.from(normalized(path.join(root, `${slug}.fixtures.json`)));
const fixtures = JSON.parse(fixtureBytes);
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const moduleSource = normalized(path.join(root, 'financial-number.cjs'));
const exportLine = 'module.exports = {FinancialNumberInputError, normalizeFinancialNumber};';
if (!moduleSource.includes(exportLine)) throw new Error('Finance module export changed; update the browser adapter');
renderTopic(path.join(root, `${slug}.topic.json`), root);
fs.writeFileSync(path.join(out, 'finance-evidence.json'), JSON.stringify({
  provenance: 'synthetic', native_parser_executed: false,
  fixture_sha256: sha(fixtureBytes), scope: fixtures.scope,
  cases: fixtures.cases.map(item => ({
    id: item.id, expected_amount: item.expected_amount,
    observed: normalizeFinancialNumber(item.input)
  }))
}, null, 2) + '\n');
for (const locale of ['zh-CN', 'en']) {
  const zh = locale === 'zh-CN';
  const labels = zh ? {
    title: '合成财报展示合同：相同原文不自动等于同一数值',
    example: '手写展示示例', input: '可编辑字符串/格式元数据JSON', evaluate: '规范化为待审核候选',
    invalid: '输入无效', note: '只支持声明的en-US/de-DE窄语法与USD/EUR、units/thousands/millions。缺失不补0；不认证财务上下文、目标native类型或过账。'
  } : {
    title: 'Synthetic report presentation: identical text need not mean the same value',
    example: 'Hand-authored presentation fixture', input: 'Editable raw-string/metadata JSON',
    evaluate: 'Normalize candidate for review', invalid: 'Invalid input',
    note: 'Only declared narrow en-US/de-DE, USD/EUR and units/thousands/millions are supported. Missing stays unknown; no context, native target-fit or posting certificate.'
  };
  const section = `<section class="panel" id="finance-workbench"><h2>${labels.title}</h2><p class="note">${labels.note}</p><label for="finance-fixture">${labels.example}</label><select id="finance-fixture">${fixtures.cases.map((item, index) => `<option value="${index}">${item.id}</option>`).join('')}</select><label for="finance-input">${labels.input}</label><textarea id="finance-input" rows="14" spellcheck="false" style="width:100%;font-family:Consolas,'Courier New',monospace;background:var(--cp-surface);color:var(--cp-text);border-color:var(--cp-border-strong)"></textarea><p><button id="finance-evaluate" type="button">${labels.evaluate}</button></p><pre id="finance-result" role="status" aria-live="polite"></pre></section>`;
  const extra = `
(() => {
${moduleSource.replace(exportLine, '')}
const fixtures=${JSON.stringify(fixtures).replace(/</g, '\\u003c')};
const labels=${JSON.stringify(labels)};
const selector=document.getElementById('finance-fixture');
const input=document.getElementById('finance-input');
const result=document.getElementById('finance-result');
function evaluate(){
 try {
  const output=normalizeFinancialNumber(JSON.parse(input.value));
  result.dataset.state=output.state;
  result.textContent=JSON.stringify(output,null,2);
 } catch(error) {
  if(!(error instanceof FinancialNumberInputError)&&!(error instanceof SyntaxError)) throw error;
  result.dataset.state='invalid';
  result.textContent=labels.invalid+': '+error.message;
 }
}
function selectFixture(){
 input.value=JSON.stringify(fixtures.cases[Number(selector.value)].input,null,2);
 evaluate();
}
selector.addEventListener('change',selectFixture);
document.getElementById('finance-evaluate').addEventListener('click',evaluate);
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
