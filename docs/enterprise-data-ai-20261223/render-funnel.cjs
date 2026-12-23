'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic} = require('../enterprise-data-ai-20261220/render.cjs');
const {reviewFunnel} = require('./onboarding-funnel.cjs');
const root = __dirname;
const slug = 'saas-onboarding-funnel-order';
const out = path.join(root, slug);
const normalized = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const fixtureBytes = Buffer.from(normalized(path.join(root, `${slug}.fixtures.json`)));
const fixtures = JSON.parse(fixtureBytes);
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const moduleSource = normalized(path.join(root, 'onboarding-funnel.cjs'));
const exportLine = 'module.exports = {FunnelInputError, reviewFunnel};';
if (!moduleSource.includes(exportLine)) throw new Error('Funnel module export changed; update the browser adapter');
renderTopic(path.join(root, `${slug}.topic.json`), root);
fs.writeFileSync(path.join(out, 'funnel-evidence.json'), JSON.stringify({
  provenance: 'synthetic', native_row_pattern_executed: false,
  fixture_sha256: sha(fixtureBytes), scope: fixtures.scope,
  cases: fixtures.cases.map(item => ({
    id: item.id, expected_state: item.expected_state, expected_prefix: item.expected_prefix,
    observed: reviewFunnel(item.input)
  }))
}, null, 2) + '\n');
for (const locale of ['zh-CN', 'en']) {
  const zh = locale === 'zh-CN';
  const labels = zh ? {
    title: '合成入门轨迹：事件存在与顺序完成分开检查',
    example: '手写轨迹示例', input: '可编辑单主体轨迹JSON', evaluate: '检查声明的漏斗合同',
    invalid: '输入无效', note: '固定首入口、允许中间其他事件、总窗口包含截止端点。同刻无唯一源顺序键就保留未知；不计算真实转化率或触发触达。'
  } : {
    title: 'Synthetic onboarding: event presence and ordered completion differ',
    example: 'Hand-authored trace fixture', input: 'Editable single-subject trace JSON',
    evaluate: 'Check the declared funnel contract', invalid: 'Invalid input',
    note: 'First-entry anchor, intervening events allowed, inclusive total deadline. Tied times require unique declared source order; no actual conversion rate or outreach action.'
  };
  const section = `<section class="panel" id="funnel-workbench"><h2>${labels.title}</h2><p class="note">${labels.note}</p><label for="funnel-fixture">${labels.example}</label><select id="funnel-fixture">${fixtures.cases.map((item, index) => `<option value="${index}">${item.id}</option>`).join('')}</select><label for="funnel-input">${labels.input}</label><textarea id="funnel-input" rows="24" spellcheck="false" style="width:100%;font-family:Consolas,'Courier New',monospace;background:var(--cp-surface);color:var(--cp-text);border-color:var(--cp-border-strong)"></textarea><p><button id="funnel-evaluate" type="button">${labels.evaluate}</button></p><pre id="funnel-result" role="status" aria-live="polite"></pre></section>`;
  const extra = `
(() => {
${moduleSource.replace(exportLine, '')}
const fixtures=${JSON.stringify(fixtures).replace(/</g, '\\u003c')};
const labels=${JSON.stringify(labels)};
const selector=document.getElementById('funnel-fixture');
const input=document.getElementById('funnel-input');
const result=document.getElementById('funnel-result');
function evaluate(){
 try {
  const output=reviewFunnel(JSON.parse(input.value));
  result.dataset.state=output.state;
  result.textContent=JSON.stringify(output,null,2);
 } catch(error) {
  if(!(error instanceof FunnelInputError)&&!(error instanceof SyntaxError)) throw error;
  result.dataset.state='invalid';
  result.textContent=labels.invalid+': '+error.message;
 }
}
function selectFixture(){
 input.value=JSON.stringify(fixtures.cases[Number(selector.value)].input,null,2);
 evaluate();
}
selector.addEventListener('change',selectFixture);
document.getElementById('funnel-evaluate').addEventListener('click',evaluate);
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
