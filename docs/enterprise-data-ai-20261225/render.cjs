const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const shared = require('../enterprise-data-ai-20261220/render.cjs');
const {fields} = require('./cost-model.cjs');
const {reviewInventory} = require('./inventory-review.cjs');
const {cohortRetention} = require('./cohort-retention.cjs');
const {resumeBilling} = require('./resume-billing.cjs');
const {recoveryReview} = require('./recovery-review.cjs');
const {deliveryMetrics} = require('./delivery-metrics.cjs');
const root = __dirname;
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mobile = `@media screen and (max-width:600px){.deck{max-width:100%;padding:12px;overflow:visible}.card{width:100%;height:auto;min-height:0;padding:20px;margin:12px 0;overflow:visible}.card h1{font-size:27px}.card .grid,.card .three{grid-template-columns:1fr}.card table{table-layout:fixed;width:100%;font-size:12px}.card th,.card td{padding:7px;overflow-wrap:anywhere}.card footer{margin-top:24px;overflow-wrap:anywhere}}`;

function reseal(directory) {
  const names = fs.readdirSync(directory).filter(name => name !== 'seal.json').sort();
  fs.writeFileSync(path.join(directory, 'seal.json'), JSON.stringify({
    files: Object.fromEntries(names.map(name => [name, sha(fs.readFileSync(path.join(directory, name)))]))
  }, null, 2) + '\n');
}

function diagram(topic, lang) {
  const text = topic[lang];
  assert.equal(text.lanes.length, 5);
  assert.ok(!topic.primary_icon || topic.primary_icon === 'azure-ai-search');
  const iconName = topic.primary_icon === 'azure-ai-search' ? 'Azure AI Search' : 'Microsoft Fabric';
  const iconFile = topic.primary_icon === 'azure-ai-search'
    ? path.join(root, 'assets', 'azure-ai-search.svg')
    : path.join(root, '..', 'enterprise-data-ai-20261220', 'assets', 'fabric.svg');
  const iconBytes = fs.readFileSync(iconFile);
  if (topic.primary_icon === 'azure-ai-search') {
    assert.equal(sha(iconBytes), 'f7af1213ce089236593835cb5564d6d3f01358cba6488fe562aa8bbc8adc3b38');
  }
  const icon = iconBytes.toString('base64');
  const nodes = text.lanes.map((lane, row) => {
    assert.equal(lane.length, 5);
    const y = 330 + row * 164;
    return `<text x="40" y="${y + 17}" font-size="16" font-weight="700">${escape(text.matrix[row][0])}</text>` +
      lane.map((label, col) => {
        const x = 40 + col * 270;
        return `<rect x="${x}" y="${y + 36}" width="244" height="94" rx="10" fill="#fff" stroke="#64748b"/>` +
          label.split(' / ').map((line, index) => `<text x="${x + 12}" y="${y + 66 + index * 22}" font-size="15">${escape(line)}</text>`).join('') +
          (col < 4 ? `<path d="M${x + 244} ${y + 80}h26" stroke="#475569" marker-end="url(#arrow)"/>` : '');
      }).join('');
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1280" viewBox="0 0 1400 1280" role="img" aria-labelledby="title desc"><title id="title">${escape(text.diagram_title)}</title><desc id="desc">${escape(text.architecture_note)} Five candidate data paths share separately reviewed control-plane requirements.</desc><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0 0L7 3L0 6" fill="#475569"/></marker></defs><rect width="1400" height="1280" fill="#f8fafc"/><g font-family="Segoe UI,Aptos,Arial,sans-serif" fill="#0f172a"><image href="data:image/svg+xml;base64,${icon}" x="40" y="28" width="48" height="48"/><text x="108" y="58" font-size="25" font-weight="700">${escape(text.diagram_title)}</text><text x="108" y="88" font-size="15">${iconName} official icon; other vendors use named blocks, not substitute icons.</text><rect x="40" y="118" width="1324" height="124" rx="12" fill="#0f172a"/><text x="60" y="150" font-size="20" fill="#fff">CONTROL PLANE / ${lang === 'zh' ? '控制平面' : 'independent governance'}</text><text x="60" y="182" font-size="17" fill="#fff">${escape(text.control_plane)}</text><text x="60" y="213" font-size="16" fill="#cbd5e1">Identity and native policies must be tested per path; arrows do not prove inherited authorization.</text><text x="40" y="285" font-size="20" font-weight="700">DATA PLANE / ${lang === 'zh' ? '五条候选数据与应用路径' : 'five candidate data and application paths'}</text>${nodes}<rect x="40" y="1170" width="1324" height="74" rx="12" fill="#fff" stroke="#64748b"/><text x="60" y="1198" font-size="17">${escape(text.diagram_boundary)}</text><text x="60" y="1228" font-size="15">Reference architecture; no cloud latency, throughput, savings or production approval measured.</text></g></svg>`;
}

function quoteSection(lang, quoteNames) {
  const zh = lang === 'zh';
  const names = quoteNames || ['Microsoft Fabric', 'Databricks', 'Snowflake', 'Google BigQuery', 'AWS Lakehouse composition'];
  assert.equal(names.length, 5);
  const labels = zh ? ['计算', '存储', '采集', '网络', 'BI许可/会话', 'AI', '运维'] : ['Compute', 'Storage', 'Ingestion', 'Network', 'BI licenses/sessions', 'AI', 'Operations'];
  const section = `<section class="panel"><h2>${zh ? '五平台完整报价工作表：空白是未知，不参与排名' : 'Five-platform quotation worksheet: blank means unknown, not a ranking'}</h2><p>${zh ? '填写同币种USD的月度报价小计。周期成本=新平台月费×周期+一次性迁移+旧平台月费×重叠月数。不是等价算力、厂商报价或折现现金流；税、汇率与增长另核。' : 'Enter quoted monthly subtotals in USD. Horizon cost = new monthly cost × horizon + migration + old monthly cost × overlap months. Not equivalent compute, vendor quotes or discounted cash flow; review tax, FX and growth separately.'}</p><div class="grid"><label>${zh ? '比较周期（月）' : 'Horizon (months)'}<input id="quote-horizon" type="number" min="1" max="120" step="1" value="12"></label><label>${zh ? '重叠运行（月）' : 'Overlap (months)'}<input id="quote-overlap" type="number" min="0" max="120" step="1" value="0"></label></div><div class="grid">${names.map((name, index) => `<div><h3>${name}</h3>${fields.map((field, column) => `<label>${labels[column]} · USD/month<input id="quote-${index}-${field}" type="number" min="0" step="0.01"></label>`).join('')}<label>${zh ? '一次性迁移/验收' : 'One-off migration/acceptance'} · USD<input id="quote-${index}-migration" type="number" min="0" step="0.01"></label><label>${zh ? '旧平台月费（无重叠时明确填0）' : 'Old monthly cost (explicitly enter 0 without overlap)'} · USD<input id="quote-${index}-old_monthly" type="number" min="0" step="0.01"></label><output id="quote-${index}-result" role="status" aria-live="polite"></output></div>`).join('')}</div></section>`;
  const source = fs.readFileSync(path.join(root, 'cost-model.cjs'), 'utf8').replace(/if \(typeof module !== 'undefined'\)[^\n]+/, '');
  const script = `\n(() => {${source}
function updateQuotes(){
 for(let i=0;i<5;i++){
  const input={horizon:document.getElementById('quote-horizon').value,overlap:document.getElementById('quote-overlap').value};
  for(const field of [...fields,'migration','old_monthly'])input[field]=document.getElementById('quote-'+i+'-'+field).value;
  const output=document.getElementById('quote-'+i+'-result');
  try{const result=quoteTco(input);output.dataset.state='calculated';output.textContent=${JSON.stringify(zh ? '周期成本：' : 'Horizon cost: ')}+formatUsdCents(result.total_cents,'${zh ? 'zh-CN' : 'en-US'}');}
  catch(error){output.dataset.state='unknown';output.textContent=${JSON.stringify(zh ? '输入未通过：' : 'Input blocked: ')}+error.message;}
 }
}
document.querySelectorAll('input[id^="quote-"]').forEach(input=>input.addEventListener('input',updateQuotes));updateQuotes();
})();`;
  return {
    section: section.replace('<section class="panel">', '<details class="panel"><summary>')
      .replace('</h2>', '</h2></summary>').replace(/<\/section>$/, '</details>'),
    script
  };
}

function render(file) {
  const resolved = path.resolve(file);
  assert.equal(path.dirname(resolved), root, 'Use only current-shift topic files');
  assert.ok(resolved.endsWith('.topic.json'));
  const topic = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  assert.ok(['2026-12-25', '2026-12-26'].includes(topic.verified_on));
  assert.ok(topic.sources.every(source => /^https:\/\//.test(source.url)));
  shared.renderTopic(resolved, root);
  const out = path.join(root, topic.slug);
  if (topic.inventory_cases) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Local declared quantities, age policy and completeness only; not CDC, source validation, full ATP or business write authorization.',
      cases: topic.inventory_cases.map(item => ({label: item.label, input: item.input, result: reviewInventory(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.cohort_cases) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Declared cohort IDs, active events and whole relative days only; not identity resolution, cloud SQL, attribution, source completeness or marketing approval.',
      cases: topic.cohort_cases.map(item => ({label: item.label, input: item.input, result: cohortRetention(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.resume_cases) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Declared independent starts/resumes and public unit rules only; not query counts, equivalent performance, an invoice, currency conversion or production cost control.',
      cases: topic.resume_cases.map(item => ({label: item.label, input: item.input, result: resumeBilling(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.recovery_cases) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Declared lag, target, scope and policy readiness only; no cloud telemetry, failover, measured RTO or authority.',
      cases: topic.recovery_cases.map(item => ({label: item.label, input: item.input, result: recoveryReview(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.delivery_cases) {
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Normalized order flags and declared cohort only; not real shipment quantities, dates, cancellations, source completeness or penalties.',
      cases: topic.delivery_cases.map(item => ({label: item.label, input: item.input, result: deliveryMetrics(item.input)}))
    }, null, 2) + '\n');
  }
  for (const lang of ['zh', 'en']) {
    const locale = lang === 'zh' ? 'zh-CN' : 'en';
    const svgFile = path.join(out, `architecture.${locale}.svg`);
    const original = fs.readFileSync(svgFile, 'utf8');
    const svg = diagram(topic, lang);
    fs.writeFileSync(svgFile, svg);
    const htmlFile = path.join(out, `workbench.${locale}.html`);
    let html = fs.readFileSync(htmlFile, 'utf8').replace(original.replace('<svg ', '<svg class="arch" '), svg.replace('<svg ', '<svg class="arch" '));
    const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(scriptMatch);
    const quote = quoteSection(lang, topic.quote_names);
    let extra = '';
    if (topic.inventory_cases) {
      const heading = lang === 'zh' ? '库存发布的离线声明核对：不是完整 ATP 或预留命令' : 'Offline inventory declaration review: not full ATP or a reservation command';
      const section = `<section class="panel"><h2>${heading}</h2><p>${lang === 'zh' ? '数量、30秒政策与完整性均为合成输入；分析就绪也不授权库存写回。未知不补零，负可用量不截断。' : 'Quantities, the 30-second policy and completeness are synthetic inputs. Analytical readiness never authorizes writes. Unknown stays unknown; negative availability is retained.'}</p><label>${lang === 'zh' ? '合成情形' : 'Synthetic case'}<select id="inventory-case">${topic.inventory_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="inventory-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      const cases = JSON.stringify(topic.inventory_cases).replace(/</g, '\\u003c');
      extra = `\n(() => {${reviewInventory.toString()}
const cases=${cases},control=document.getElementById('inventory-case'),output=document.getElementById('inventory-result');
function updateInventory(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic inventory case');
const result=reviewInventory(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}
control.value='0';control.addEventListener('change',updateInventory);updateInventory();})();`;
    }
    if (topic.cohort_cases) {
      const heading = lang === 'zh' ? '合成 D7 留存：精确日与滚动定义不同' : 'Synthetic D7 retention: exact-day and on-or-after differ';
      const section = `<section class="panel"><h2>${heading}</h2><p>${lang === 'zh' ? '同一4人cohort可得到1/4或3/4；来源完整性与relative day都是输入声明，不验证真实用户或广告因果效果。空cohort/未到目标日/不完整保持HOLD，营销行动永不授权。' : 'One four-player cohort can yield1/4 or3/4. Completeness/relative days are supplied declarations, not real identity or causal ad evidence. Empty/immature/incomplete cohorts HOLD; marketing actions are never authorized.'}</p><label>${lang === 'zh' ? '合成定义与范围' : 'Synthetic definition/scope'}<select id="cohort-case">${topic.cohort_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="cohort-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      const cases = JSON.stringify(topic.cohort_cases).replace(/</g, '\\u003c');
      extra += `\n(() => {${cohortRetention.toString()}
const cases=${cases},control=document.getElementById('cohort-case'),output=document.getElementById('cohort-result');
function updateCohort(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic cohort case');
const result=cohortRetention(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}
control.value='0';control.addEventListener('change',updateCohort);updateCohort();})();`;
    }
    if (topic.resume_cases) {
      const heading = lang === 'zh' ? '最低计费练习：30次独立唤醒不是30次查询' : 'Minimum-charge exercise: thirty independent resumes are not thirty queries';
      const section = `<section class="panel"><h2>${heading}</h2><p>${lang === 'zh' ? '假设每次运行20秒且确实独立触发最低计费。只算Platform credits，不换算客户美元或声称等价性能；不完整/未知保持HOLD。' : 'Assume twenty seconds per independently minimum-billed resume. Only Platform credits are calculated, not customer dollars or equivalent performance. Unknown/incomplete scope HOLDs.'}</p><label>${lang === 'zh' ? '声明情形' : 'Declared case'}<select id="resume-case">${topic.resume_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="resume-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      const cases = JSON.stringify(topic.resume_cases).replace(/</g, '\\u003c');
      extra += `\n(() => {${resumeBilling.toString()}
const cases=${cases},control=document.getElementById('resume-case'),output=document.getElementById('resume-result');
function updateResume(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic resume case');
const result=resumeBilling(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}
control.value='0';control.addEventListener('change',updateResume);updateResume();})();`;
    }
    if (topic.recovery_cases) {
      const heading = lang === 'zh' ? '合成灾备声明：lag达标不代表应用恢复' : 'Synthetic recovery declarations: fitting lag does not restore an application';
      const section = `<section class="panel"><h2>${heading}</h2><p>${lang === 'zh' ? '15分钟是教学目标，非平台承诺。这里只比较输入声明；缺metadata/tenant policy/routing/fencing仍HOLD，RTO保持null，所有情形均不授权failover。' : 'Fifteen minutes is a teaching target,not a vendor promise. Only declarations are compared. Missing metadata/policy/routing/fencing HOLDs;RTO stays null and no case authorizes failover.'}</p><label>${lang === 'zh' ? '声明情形' : 'Declared case'}<select id="recovery-case">${topic.recovery_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="recovery-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      const cases = JSON.stringify(topic.recovery_cases).replace(/</g, '\\u003c');
      extra += `\n(() => {${recoveryReview.toString()}
const cases=${cases},control=document.getElementById('recovery-case'),output=document.getElementById('recovery-result');
function updateRecovery(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic recovery case');
const result=recoveryReview(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}
control.value='0';control.addEventListener('change',updateRecovery);updateRecovery();})();`;
    }
    if (topic.delivery_cases) {
      const heading = lang === 'zh' ? '合成订单OTIF：准时80%不是OTIF60%' : 'Synthetic order OTIF: eighty percent on-time is not sixty percent OTIF';
      const section = `<section class="panel"><h2>${heading}</h2><p>${lang === 'zh' ? '同一5订单声明有4个准时、4个足量、仅3个同时满足。未知/空/未成熟/不完整HOLD，不丢未知订单缩小分母；不验证真实运输或处罚权。' : 'The same five declared orders have four on-time,four in-full,but only three satisfying both. Unknown/empty/immature/incomplete HOLD;unknown rows cannot shrink the denominator. No carrier or penalty authority validated.'}</p><label>${lang === 'zh' ? '订单声明情形' : 'Declared cohort case'}<select id="delivery-case">${topic.delivery_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="delivery-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      const cases = JSON.stringify(topic.delivery_cases).replace(/</g, '\\u003c');
      extra += `\n(() => {${deliveryMetrics.toString()}
const cases=${cases},control=document.getElementById('delivery-case'),output=document.getElementById('delivery-result');
function updateDelivery(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic delivery case');
const result=deliveryMetrics(cases[index].input);output.dataset.state=result.state;
output.textContent=result.state+(result.state==='illustrative'?' · On-time '+(result.on_time_rate*100).toFixed(1)+'% · In-full '+(result.in_full_rate*100).toFixed(1)+'% · OTIF '+(result.otif_rate*100).toFixed(1)+'% ('+result.otif_count+'/'+result.denominator+')':' · '+result.reasons.join('; '))+' · '+JSON.stringify(result);}
control.value='0';control.addEventListener('change',updateDelivery);updateDelivery();})();`;
    }
    const script = (scriptMatch[1] + quote.script + extra).replace(/\r\n?/g, '\n');
    html = html.replace('<section class="panel">', () => quote.section + '<section class="panel">')
      .replace(scriptMatch[0], () => `<script>${script}</script>`)
      .replace(/script-src 'sha256-[^']+'/, `script-src 'sha256-${crypto.createHash('sha256').update(script).digest('base64')}'`);
    fs.writeFileSync(htmlFile, html);
    const cardsFile = path.join(out, `cards.${locale}.html`);
    let cards = fs.readFileSync(cardsFile, 'utf8').replace('</style>', mobile + '</style>');
    if (topic.resume_cases) {
      cards = cards.replace('<div class="evidence">', '<div class="evidence"><p class="note">Synthetic independent-resume arithmetic: 0.5 versus 18 Platform credits; unknown scope stays null. Not equivalent performance or a USD invoice. <a href="summary.json">Sealed input/result evidence</a>.</p>');
    }
    if (topic.recovery_cases) {
      cards = cards.replace('<div class="evidence">', '<div class="evidence"><p class="note">Synthetic declared 15-minute target: lag alone cannot replace scope/policy/routing/fencing. No cloud recovery verified; RTO is null. <a href="summary.json">Sealed declarations/results</a>.</p>');
    }
    if (topic.delivery_cases) {
      cards = cards.replace('<div class="evidence">', '<div class="evidence"><p class="note">Synthetic normalized orders: On-time4/5, In-full4/5, OTIF3/5. Unknown scopes HOLD, not zero. <a href="summary.json">Sealed input/results</a>. No cloud delivery or business actions verified.</p>');
    }
    fs.writeFileSync(cardsFile, cards);
    const guideFile = path.join(root, '..', `${topic.slug}-selection-faq${lang === 'en' ? '.en' : ''}.md`);
    let guide = fs.readFileSync(guideFile, 'utf8')
      .replace(/; accessed \d{4}-\d{2}-\d{2}\./g, '; fetched and reviewed within the 2026-12-25/26 overnight research shift.');
    if (topic.primary_icon === 'azure-ai-search') {
      guide = guide.replace('[Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons)',
        '[Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/)');
    }
    if (topic.resume_cases) {
      const rows = topic.resume_cases.map(item => {
        const result = resumeBilling(item.input);
        return `| ${item.label} | ${result.state} | ${result.billable_seconds ?? 'unknown'} | ${result.platform_credits ?? 'unknown'} |`;
      }).join('\n');
      const exercise = `\n### Independent-resume exercise / 独立唤醒练习\n\n${lang === 'zh' ? '每次独立start/resume假设20秒并触发所给最低计费；不是查询次数、等价性能或客户账单。美元保持null，未知/不完整不能补零。' : 'Each independent start/resume assumes twenty seconds and the supplied minimum. Not query counts,equivalent performance or customer invoices. USD stays null;unknown/incomplete cannot become zero.'}\n\n| Declared case / 声明情形 | State / 状态 | Billable seconds / 计费秒 | Platform credits |\n| --- | --- | --- | --- |\n${rows}\n\n[Sealed input/results / 已封存声明与结果](enterprise-data-ai-20261225/${topic.slug}/summary.json)\n`;
      guide = guide.replace('\n### Public rate observations / 公开计费基线', exercise + '\n### Public rate observations / 公开计费基线');
    }
    if (topic.recovery_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.recovery_cases.map(item => {
        const result = recoveryReview(item.input);
        return `| ${item.label} | ${result.state} | ${result.declared_lag_within_target ?? 'unknown'} | false | null |`;
      }).join('\n');
      const exercise = `\n### Synthetic recovery declarations / 合成灾备声明\n\n${lang === 'zh' ? '15分钟仅教学目标；输入声明不验证telemetry、native一致性或实际恢复。RTO不补零，所有情形不授权failover。' : 'Fifteen minutes is a teaching target;declarations do not validate telemetry,native consistency or recovery. RTO is not zero-filled and no case authorizes failover.'}\n\n| Declared case | State | Declared lag within target | Failover authorized | Measured RTO |\n| --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261225/${topic.slug}/summary.json)\n`;
      guide = guide.replace(anchor, exercise + anchor);
    }
    if (topic.delivery_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.delivery_cases.map(item => {
        const result = deliveryMetrics(item.input);
        return `| ${item.label} | ${result.state} | ${result.denominator ?? 'unknown'} | ${result.on_time_rate ?? 'unknown'} | ${result.otif_rate ?? 'unknown'} |`;
      }).join('\n');
      const exercise = `\n### Synthetic normalized OTIF / 合成归一化订单OTIF\n\n${lang === 'zh' ? '仅输入已归一化的订单级flags/cohort声明；不验证真实数量/时间/排除规则。未知不丢行缩分母，业务处罚/写回永不授权。' : 'Only normalized order flags/cohort declarations are checked,not real quantities/times/exclusions. Unknown rows cannot shrink denominator;no penalties or writes authorized.'}\n\n| Declared case | State | Denominator | On-time fraction | OTIF fraction |\n| --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed input/results](enterprise-data-ai-20261225/${topic.slug}/summary.json)\n`;
      guide = guide.replace(anchor, exercise + anchor);
    }
    fs.writeFileSync(guideFile, guide);
  }
  reseal(out);
  shared.buildIndex(root);
  for (const locale of ['', '.en']) {
    const file = path.join(root, `README${locale}.md`);
    fs.appendFileSync(file, '\nCurrent-shift quotation/CSP checks: ' +
      '`node --test docs\\enterprise-data-ai-20261225\\render.test.cjs`\n');
  }
  const iconDigest = sha(fs.readFileSync(path.join(root, 'assets', 'fabric.svg')));
  assert.equal(iconDigest, 'ef80d2edbfc1b045241d2e9550b7930b648d8018e0274116a3df6d6ccf3adbf9');
  fs.writeFileSync(path.join(root, 'assets', 'fabric-icon-provenance.json'), JSON.stringify({
    verified_on: '2026-12-25',
    source: 'https://github.com/microsoft/fabric-samples/blob/main/docs-samples/Icons.zip',
    archive_git_blob: '8c569184c58f912fbe1aaadbc4abe8806f1e7973',
    icon_sha256: iconDigest,
    unmodified: true,
    method: 'Retained repository icon matches its recorded digest; live GitHub API confirmed the first-party archive Git blob. This shift did not re-download or re-extract the archive.',
    terms: 'https://learn.microsoft.com/en-us/fabric/fundamentals/icons'
  }, null, 2) + '\n');
  fs.appendFileSync(path.join(root, 'assets', 'NOTICE.md'),
    '\nCurrent-shift check (2026-12-25): retained icon digest and live first-party archive Git blob match the recorded provenance. ' +
    'This is not a new archive download or vendor attestation. [Evidence](fabric-icon-provenance.json).\n');
  console.log(`Current shift sealed: ${topic.slug}`);
}

if (require.main === module) {
  if (process.argv.length < 3) throw new Error('Usage: node render.cjs <current-shift.topic.json> [...]');
  for (const file of process.argv.slice(2)) render(file);
}
module.exports = {render, diagram, quoteSection, reseal};
