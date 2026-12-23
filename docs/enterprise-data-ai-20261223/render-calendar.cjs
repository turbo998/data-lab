'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic} = require('../enterprise-data-ai-20261220/render.cjs');
const {assignBusinessDay} = require('./business-calendar.cjs');
const root = __dirname;
const slug = 'retail-business-calendar-close';
const out = path.join(root, slug);
const normalized = file => fs.readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
const fixtureBytes = Buffer.from(normalized(path.join(root, `${slug}.fixtures.json`)));
const fixtures = JSON.parse(fixtureBytes);
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const moduleSource = normalized(path.join(root, 'business-calendar.cjs'));
const exportLine = 'module.exports = {CalendarInputError, assignBusinessDay};';
if (!moduleSource.includes(exportLine)) throw new Error('Calendar module export changed; update the browser adapter');
renderTopic(path.join(root, `${slug}.topic.json`), root);
fs.writeFileSync(path.join(out, 'calendar-evidence.json'), JSON.stringify({
  provenance: 'synthetic', native_timezone_conversion_executed: false,
  fixture_sha256: sha(fixtureBytes), scope: fixtures.scope,
  cases: fixtures.cases.map(item => ({
    id: item.id, expected_state: item.expected_state, expected_date: item.expected_date,
    observed: assignBusinessDay(item.event, fixtures.calendars[item.calendar])
  }))
}, null, 2) + '\n');
for (const locale of ['zh-CN', 'en']) {
  const zh = locale === 'zh-CN';
  const labels = zh ? {
    title: '合成营业日区间：同一UTC事件，显式选择日历版本',
    example: '手写区间示例', request: '可编辑请求JSON', evaluate: '计算区间归属',
    invalid: '输入无效', note: 'UTC时刻必须使用含毫秒的Z结尾格式。这里只核对明确区间；不执行时区转换、不确认源完整性、不授权日结。'
  } : {
    title: 'Synthetic business-day windows: same UTC event, explicit calendar version',
    example: 'Hand-authored interval fixture', request: 'Editable request JSON',
    evaluate: 'Assign declared interval', invalid: 'Invalid input',
    note: 'Use canonical millisecond UTC timestamps ending in Z. Only declared intervals are checked: no timezone conversion, source-completeness certification or close approval.'
  };
  const section = `<section class="panel" id="calendar-workbench"><h2>${labels.title}</h2><p class="note">${labels.note}</p><label for="calendar-fixture">${labels.example}</label><select id="calendar-fixture">${fixtures.cases.map((item, index) => `<option value="${index}">${item.id}</option>`).join('')}</select><label for="calendar-request">${labels.request}</label><textarea id="calendar-request" rows="24" spellcheck="false" style="width:100%;font-family:Consolas,'Courier New',monospace;background:var(--cp-surface);color:var(--cp-text);border-color:var(--cp-border-strong)"></textarea><p><button id="calendar-evaluate" type="button">${labels.evaluate}</button></p><pre id="calendar-result" role="status" aria-live="polite"></pre></section>`;
  const extra = `
(() => {
${moduleSource.replace(exportLine, '')}
const fixtures=${JSON.stringify(fixtures).replace(/</g, '\\u003c')};
const labels=${JSON.stringify(labels)};
const selector=document.getElementById('calendar-fixture');
const request=document.getElementById('calendar-request');
const result=document.getElementById('calendar-result');
function evaluate(){
 try {
  const input=JSON.parse(request.value);
  fields(input,['event','intervals'],'request');
  const output=assignBusinessDay(input.event,input.intervals);
  result.dataset.state=output.state;
  result.textContent=JSON.stringify(output,null,2);
 } catch(error) {
  if(!(error instanceof CalendarInputError)&&!(error instanceof SyntaxError)) throw error;
  result.dataset.state='invalid';
  result.textContent=labels.invalid+': '+error.message;
 }
}
function selectFixture(){
 const item=fixtures.cases[Number(selector.value)];
 request.value=JSON.stringify({event:item.event,intervals:fixtures.calendars[item.calendar]},null,2);
 evaluate();
}
selector.addEventListener('change',selectFixture);
document.getElementById('calendar-evaluate').addEventListener('click',evaluate);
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
