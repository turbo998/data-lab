const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {renderTopic, buildIndex} = require('../enterprise-data-ai-20261220/render.cjs');
const {assessDeclaredRoute} = require('./declared-route.cjs');
const {projectDeclaredOrders} = require('./order-replay.cjs');
const {auditDeclaredMasterKeys} = require('./master-keys.cjs');
const {declaredBomDemand} = require('./bom-demand.cjs');
const {reconcileDeclaredBatch} = require('./batch-results.cjs');

const mobileCards = `@media screen and (max-width:600px){
.deck{max-width:100%;padding:12px;overflow:visible}
.card{width:100%;height:auto;min-height:0;padding:20px;margin:12px 0;overflow:visible}
.card h1{font-size:27px}.card .grid{grid-template-columns:1fr}
.card .code,.card pre{overflow-wrap:anywhere;white-space:pre-wrap}
.card table{table-layout:fixed;width:100%;font-size:12px}
.card th,.card td{padding:7px;overflow-wrap:anywhere}
.card footer{margin-top:24px;overflow-wrap:anywhere}
}`;

function finishAssets(topic) {
  const out = path.join(__dirname, topic.slug);
  for (const locale of ['zh-CN', 'en']) {
    const file = path.join(out, `cards.${locale}.html`);
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('</style>', mobileCards + '</style>'));
  }
  if (topic.route_examples) {
    const cases = topic.route_examples.map(example => ({
      label: example.label, input: example.input, result: assessDeclaredRoute(example.input)
    }));
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Declared opaque labels and explicit completeness only; not a provider SDK, observed routing, compliance approval or production authorization',
      cases
    }, null, 2) + '\n');
    for (const locale of ['zh-CN', 'en']) {
      const zh = locale === 'zh-CN';
      const section = `<section class="panel"><h2>${zh ? '离线声明合同核对：不是云路由测量或合规批准' : 'Offline declared-contract check: not observed routing or compliance approval'}</h2><p>${zh ? '全部地域/processor标签为合成符号，不映射厂商可用区。完整性是输入声明，无法证明清单真实完整。' : 'All regions/processors are synthetic opaque labels, not vendor availability. Completeness is supplied, not independently proven.'}</p><label>${zh ? '合成情形' : 'Synthetic case'} <select id="route-case">${cases.map((item, index) => `<option value="${index}">${item.label}</option>`).join('')}</select></label><p id="route-result" class="result" aria-live="polite"></p></section>`;
      const file = path.join(out, `workbench.${locale}.html`);
      let html = fs.readFileSync(file, 'utf8');
      const original = html.match(/<script>([\s\S]*?)<\/script>/);
      if (!original) throw new Error('Expected the self-contained workbench script');
      const script = original[1] + `\n(() => {
${assessDeclaredRoute.toString()}
const cases=${JSON.stringify(cases)},control=document.getElementById('route-case'),output=document.getElementById('route-result');
function updateRoute(){
 const index=Number(control.value),selected=cases[index];
 if(control.value.trim()==='' || !Number.isSafeInteger(index) || !selected) throw new Error('Invalid synthetic case selection');
 const result=assessDeclaredRoute(selected.input);
 output.dataset.state=result.state;
 output.textContent=result.state+' · '+JSON.stringify(result.issues);
}
control.value='0';
control.addEventListener('change',updateRoute);
updateRoute();
})();`;
      const digest = crypto.createHash('sha256').update(script).digest('base64');
      html = html.replace('<section class="panel">', () => section + '<section class="panel">')
        .replace(original[0], () => `<script>${script}</script>`)
        .replace(/script-src 'sha256-[^']+'/, `script-src 'sha256-${digest}'`);
      fs.writeFileSync(file, html);
    }
  }
  if (topic.replay_example) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Whole-state revisions with explicit per-key authoritative ordering and USD integer cents only; not CDC parsing, SQL transactions, cross-sink atomicity, source completeness or financial approval',
      input: topic.replay_example, result: projectDeclaredOrders(topic.replay_example)
    }, null, 2) + '\n');
  }
  if (topic.master_key_example) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      input: topic.master_key_example, result: auditDeclaredMasterKeys(topic.master_key_example)
    }, null, 2) + '\n');
  }
  if (topic.bom_example) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      input: topic.bom_example, result: declaredBomDemand(topic.bom_example)
    }, null, 2) + '\n');
  }
  if (topic.batch_example) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      input: topic.batch_example, result: reconcileDeclaredBatch(topic.batch_example)
    }, null, 2) + '\n');
  }
  const hash = data => crypto.createHash('sha256').update(data).digest('hex');
  const files = fs.readdirSync(out).filter(name => name !== 'seal.json').sort();
  fs.writeFileSync(path.join(out, 'seal.json'), JSON.stringify({
    files: Object.fromEntries(files.map(name => [name, hash(fs.readFileSync(path.join(out, name)))]))
  }, null, 2) + '\n');
}

const files = process.argv.slice(2);
if (!files.length) throw new Error('Pass current-shift topic JSON files');
for (const file of files) {
  const resolved = path.resolve(file);
  if (path.dirname(resolved) !== __dirname || !resolved.endsWith('.topic.json')) {
    throw new Error('Only this shift topic JSON files are accepted');
  }
  const topic = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  if (!['2026-12-23', '2026-12-24'].includes(topic.verified_on)) {
    throw new Error('Current-shift official-source verification date is required');
  }
  if (topic.slug === 'retail-catalog-taxonomy-review') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-catalog.cjs')], {stdio: 'inherit'});
  } else if (topic.slug === 'retail-business-calendar-close') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-calendar.cjs')], {stdio: 'inherit'});
  } else if (topic.slug === 'saas-active-users-merge-contract') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-active.cjs')], {stdio: 'inherit'});
  } else if (topic.slug === 'saas-onboarding-funnel-order') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-funnel.cjs')], {stdio: 'inherit'});
  } else if (topic.slug === 'retail-clean-room-contract') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-collaboration.cjs')], {stdio: 'inherit'});
  } else if (topic.slug === 'finance-number-presentation') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-finance.cjs')], {stdio: 'inherit'});
  } else if (topic.slug === 'enterprise-data-agent-followup') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-conversation.cjs')], {stdio: 'inherit'});
  } else if (topic.slug === 'manufacturing-counter-quantity') {
    execFileSync(process.execPath, [path.join(__dirname, 'render-counter.cjs')], {stdio: 'inherit'});
  } else {
    renderTopic(resolved, __dirname);
  }
  finishAssets(topic);
}
buildIndex(__dirname);
const iconProvenance = JSON.parse(fs.readFileSync(
  path.join(__dirname, 'assets', 'fabric-icon-provenance.json'), 'utf8'));
const iconHash = crypto.createHash('sha256')
  .update(fs.readFileSync(path.join(__dirname, 'assets', 'fabric.svg'))).digest('hex');
if (iconHash !== iconProvenance.icon_sha256) throw new Error('Official icon bytes do not match provenance');
fs.appendFileSync(path.join(__dirname, 'assets', 'NOTICE.md'),
  '\nCurrent-shift verification / 本班复核：[archive and entry hashes](fabric-icon-provenance.json). ' +
  'Retained first-party archive reused; icon bytes independently matched, not a fresh download or vendor attestation.\n');
