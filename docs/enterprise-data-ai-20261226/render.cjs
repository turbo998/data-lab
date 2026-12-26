const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const shared = require('../enterprise-data-ai-20261220/render.cjs');
const previous = require('../enterprise-data-ai-20261225/render.cjs');
const {refundReview} = require('./refund-review.cjs');
const {inspectionReview} = require('./inspection-review.cjs');
const {experimentReview} = require('./experiment-review.cjs');
const {mrrCohortReview} = require('./mrr-cohort-review.cjs');
const {batchManifestReview} = require('./batch-manifest-review.cjs');
const {grantUnionReview} = require('./grant-union-review.cjs');
const {reviewInventory} = require('../enterprise-data-ai-20261225/inventory-review.cjs');
const root = __dirname;
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function assertUniqueTopicSlug(slug) {
  for (const entry of fs.readdirSync(path.dirname(root), {withFileTypes: true})) {
    if (entry.isDirectory() && /^enterprise-data-ai-\d{8}$/.test(entry.name) && entry.name !== path.basename(root)) {
      assert.ok(!fs.existsSync(path.join(path.dirname(root), entry.name, `${slug}.topic.json`)),
        `${slug}: already archived in ${entry.name}; choose a unique current-shift slug before generating shared FAQ paths`);
    }
  }
}

function render(file) {
  const resolved = path.resolve(file);
  assert.equal(path.dirname(resolved), root, 'Only current-shift topic inputs are accepted');
  assert.ok(resolved.endsWith('.topic.json'));
  const topic = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  assert.ok(['refund_cases', 'inspection_cases', 'experiment_cases', 'mrr_cases', 'batch_cases', 'grant_cases', 'inventory_cases'].filter(key => topic[key]).length <= 1, 'Only one bounded exercise per study');
  assert.ok(['2026-12-26', '2026-12-27'].includes(topic.verified_on));
  assert.ok(topic.sources.every(source => /^https:\/\//.test(source.url)));
  assertUniqueTopicSlug(topic.slug);
  shared.renderTopic(resolved, root);
  const directory = path.join(root, topic.slug);
  if (topic.refund_cases) {
    fs.writeFileSync(path.join(directory, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Declared request/settlement amounts and complete/mature evidence only; not real source identity, financial settlement, privacy approval or refund authority.',
      cases: topic.refund_cases.map(item => ({label: item.label, input: item.input, result: refundReview(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.inspection_cases) {
    assert.ok(!topic.refund_cases, 'One bounded business exercise per topic');
    fs.writeFileSync(path.join(directory, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Normalized inspection outcomes and complete/mature cohort declarations only; not physical testing, native data-quality scans, supplier identity or procurement authority.',
      cases: topic.inspection_cases.map(item => ({label: item.label, input: item.input, result: inspectionReview(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.experiment_cases) {
    fs.writeFileSync(path.join(directory, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Declared experimental-unit counts and complete/mature flags only; not identity/randomization/statistical significance/causal effects or marketing authority.',
      cases: topic.experiment_cases.map(item => ({label: item.label, input: item.input, result: experimentReview(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.mrr_cases) {
    fs.writeFileSync(path.join(directory, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Declared monthly-normalized USD cents and customer/cohort completeness only; not billing normalization, FX, recognized revenue, real identity or customer actions.',
      cases: topic.mrr_cases.map(item => ({label: item.label, input: item.input, result: mrrCohortReview(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.batch_cases) {
    fs.writeFileSync(path.join(directory, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Normalized adapter request/result IDs and declared status/validation only; no model/API executed, accuracy, billing, source completeness or output publication verified.',
      cases: topic.batch_cases.map(item => ({label: item.label, input: item.input, result: batchManifestReview(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.grant_cases) {
    fs.writeFileSync(path.join(directory, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Static union of declared keys only; not native RLS/CLS/ABAC, actual user identity, effective platform permissions or production authorization.',
      cases: topic.grant_cases.map(item => ({label: item.label, input: item.input, result: grantUnionReview(item.input)}))
    }, null, 2) + '\n');
  }
  if (topic.inventory_cases) {
    fs.writeFileSync(path.join(directory, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      scope: 'Reused declared-quantity, age and completeness reference only; not native CDC, real inventory, full ATP, identity or reservation authority.',
      cases: topic.inventory_cases.map(item => ({label: item.label, input: item.input, result: reviewInventory(item.input)}))
    }, null, 2) + '\n');
  }
  for (const lang of ['zh', 'en']) {
    const locale = lang === 'zh' ? 'zh-CN' : 'en';
    const svgPath = path.join(directory, `architecture.${locale}.svg`);
    const original = fs.readFileSync(svgPath, 'utf8');
    const svg = previous.diagram(topic, lang);
    fs.writeFileSync(svgPath, svg);
    const htmlPath = path.join(directory, `workbench.${locale}.html`);
    let html = fs.readFileSync(htmlPath, 'utf8')
      .replace(original.replace('<svg ', '<svg class="arch" '), svg.replace('<svg ', '<svg class="arch" '));
    const originalScript = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
    assert.ok(originalScript);
    const quote = previous.quoteSection(lang, topic.quote_names);
    let extra = '';
    if (topic.refund_cases) {
      const label = lang === 'zh' ? '合成退款复核：申请金额不等结算金额' : 'Synthetic refund review: requested is not settled';
      const section = `<section class="panel"><h2>${label}</h2><p>${escape(topic[lang].refund_note)}</p><label>${lang === 'zh' ? '声明情形' : 'Declared case'}<select id="refund-case">${topic.refund_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="refund-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      extra = `\n(()=>{${refundReview.toString()}\nconst cases=${JSON.stringify(topic.refund_cases).replace(/</g, '\\u003c')},control=document.getElementById('refund-case'),output=document.getElementById('refund-result');function update(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic refund case');const result=refundReview(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}control.value='0';control.addEventListener('change',update);update();})();`;
    }
    if (topic.inspection_cases) {
      const heading = lang === 'zh' ? '合成供应商质检：75%已决合格与80%完成率不同' : 'Synthetic inspections:75% finalized pass and80% completion differ';
      const section = `<section class="panel"><h2>${heading}</h2><p>${escape(topic[lang].inspection_note)}</p><label>${lang === 'zh' ? '群体声明' : 'Cohort declaration'}<select id="inspection-case">${topic.inspection_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="inspection-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      extra = `\n(()=>{${inspectionReview.toString()}\nconst cases=${JSON.stringify(topic.inspection_cases).replace(/</g, '\\u003c')},control=document.getElementById('inspection-case'),output=document.getElementById('inspection-result');function update(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic inspection case');const result=inspectionReview(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}control.value='0';control.addEventListener('change',update);update();})();`;
    }
    if (topic.experiment_cases) {
      const heading = lang === 'zh' ? '合成双臂转换：1个百分点不等已证因果效果' : 'Synthetic conversion arms:one percentage point is not verified causality';
      const section = `<section class="panel"><h2>${heading}</h2><p>${escape(topic[lang].experiment_note)}</p><label>${lang === 'zh' ? '双臂声明' : 'Arm declarations'}<select id="experiment-case">${topic.experiment_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="experiment-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      extra = `\n(()=>{${experimentReview.toString()}\nconst cases=${JSON.stringify(topic.experiment_cases).replace(/</g, '\\u003c')},control=document.getElementById('experiment-case'),output=document.getElementById('experiment-result');function update(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic experiment case');const result=experimentReview(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}control.value='0';control.addEventListener('change',update);update();})();`;
    }
    if (topic.mrr_cases) {
      const heading = lang === 'zh' ? '合成MRR群体：NRR110%与GRR80%同时成立' : 'Synthetic MRR cohort:110% NRR and80% GRR coexist';
      const section = `<section class="panel"><h2>${heading}</h2><p>${escape(topic[lang].mrr_note)}</p><label>${lang === 'zh' ? 'MRR声明' : 'MRR declarations'}<select id="mrr-case">${topic.mrr_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="mrr-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      extra = `\n(()=>{${mrrCohortReview.toString()}\nconst cases=${JSON.stringify(topic.mrr_cases).replace(/</g, '\\u003c')},control=document.getElementById('mrr-case'),output=document.getElementById('mrr-result');function update(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic MRR case');const result=mrrCohortReview(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}control.value='0';control.addEventListener('change',update);update();})();`;
    }
    if (topic.batch_cases) {
      const heading = lang === 'zh' ? '合成batch回执：5个expected IDs只有4个结果' : 'Synthetic batch receipts:five expected IDs,four returned results';
      const section = `<section class="panel"><h2>${heading}</h2><p>${escape(topic[lang].batch_note)}</p><label>${lang === 'zh' ? 'Adapter声明' : 'Adapter declarations'}<select id="batch-case">${topic.batch_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="batch-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      extra = `\n(()=>{${batchManifestReview.toString()}\nconst cases=${JSON.stringify(topic.batch_cases).replace(/</g, '\\u003c')},control=document.getElementById('batch-case'),output=document.getElementById('batch-result');function update(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic batch case');const result=batchManifestReview(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}control.value='0';control.addEventListener('change',update);update();})();`;
    }
    if (topic.grant_cases) {
      const heading = lang === 'zh' ? '合成授权声明：两组 grants 的并集不是交集' : 'Synthetic grant declarations: union is not intersection';
      const section = `<section class="panel"><h2>${heading}</h2><p>${escape(topic[lang].grant_note)}</p><label>${lang === 'zh' ? '授权声明' : 'Grant declarations'}<select id="grant-case">${topic.grant_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="grant-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      extra = `\n(()=>{${grantUnionReview.toString()}\nconst cases=${JSON.stringify(topic.grant_cases).replace(/</g, '\\u003c')},control=document.getElementById('grant-case'),output=document.getElementById('grant-result');function update(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic grant case');const result=grantUnionReview(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}control.value='0';control.addEventListener('change',update);update();})();`;
    }
    if (topic.inventory_cases) {
      const heading = lang === 'zh' ? '合成库存证据：60 units 不等真实 ATP 或预留权' : 'Synthetic inventory evidence:60 units is not verified ATP or reservation authority';
      const section = `<section class="panel"><h2>${heading}</h2><p>${escape(topic[lang].inventory_note)}</p><label>${lang === 'zh' ? '数量/age声明' : 'Quantity/age declarations'}<select id="inventory-case">${topic.inventory_cases.map((item, index) => `<option value="${index}">${escape(item.label)}</option>`).join('')}</select></label><output id="inventory-result" role="status" aria-live="polite"></output></section>`;
      html = html.replace('<section class="panel">', () => section + '<section class="panel">');
      extra = `\n(()=>{${reviewInventory.toString()}\nconst cases=${JSON.stringify(topic.inventory_cases).replace(/</g, '\\u003c')},control=document.getElementById('inventory-case'),output=document.getElementById('inventory-result');function update(){const index=Number(control.value);if(control.value===''||!Number.isSafeInteger(index)||!cases[index])throw new Error('Invalid synthetic inventory case');const result=reviewInventory(cases[index].input);output.dataset.state=result.state;output.textContent=result.state+' · '+JSON.stringify(result);}control.value='0';control.addEventListener('change',update);update();})();`;
    }
    const script = (originalScript + quote.script + extra).replace(/\r\n?/g, '\n');
    html = html.replace('<section class="panel">', () => quote.section + '<section class="panel">')
      .replace(originalScript, () => script)
      .replace(/script-src 'sha256-[^']+'/, `script-src 'sha256-${crypto.createHash('sha256').update(script).digest('base64')}'`);
    fs.writeFileSync(htmlPath, html);
    const guidePath = path.join(root, '..', `${topic.slug}-selection-faq${lang === 'en' ? '.en' : ''}.md`);
    let guide = fs.readFileSync(guidePath, 'utf8');
    if (topic.primary_icon === 'azure-ai-search') {
      guide = guide.replace('[Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons)',
        '[Azure official icons](https://learn.microsoft.com/en-us/azure/architecture/icons/)');
    }
    if (topic.refund_cases) {
      const rows = topic.refund_cases.map(item => {
        const result = refundReview(item.input);
        return `| ${item.label} | ${result.state} | ${result.requested_cents ?? 'unknown'} | ${result.settled_cents ?? 'unknown'} | ${result.difference_cents ?? 'unknown'} |`;
      }).join('\n');
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      guide = guide.replace(anchor, `\n### Synthetic request/settlement review / 合成申请与结算复核\n\n${topic[lang].refund_note}\n\n| Case | State | Requested cents | Settled cents | Difference cents |\n| --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261226/${topic.slug}/summary.json)\n${anchor}`);
    }
    if (topic.inspection_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.inspection_cases.map(item => {
        const result = inspectionReview(item.input);
        return `| ${item.label} | ${result.state} | ${result.declared_count} | ${result.finalized_count} | ${result.finalized_pass_fraction ?? 'unknown'} | ${result.completion_fraction ?? 'unknown'} |`;
      }).join('\n');
      guide = guide.replace(anchor, `\n### Synthetic inspection cohort / 合成质检群体\n\n${topic[lang].inspection_note}\n\n| Case | State | Declared | Finalized | Finalized pass fraction | Completion fraction |\n| --- | --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261226/${topic.slug}/summary.json)\n${anchor}`);
    }
    if (topic.experiment_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.experiment_cases.map(item => {
        const result = experimentReview(item.input);
        return `| ${item.label} | ${result.state} | ${result.control_fraction ?? 'unknown'} | ${result.treatment_fraction ?? 'unknown'} | false |`;
      }).join('\n');
      guide = guide.replace(anchor, `\n### Synthetic conversion arms / 合成双臂转换\n\n${topic[lang].experiment_note}\n\n| Case | State | Control fraction | Treatment fraction | Causal effect verified |\n| --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261226/${topic.slug}/summary.json)\n${anchor}`);
    }
    if (topic.mrr_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.mrr_cases.map(item => {
        const result = mrrCohortReview(item.input);
        return `| ${item.label} | ${result.state} | ${result.opening_mrr_cents ?? 'unknown'} | ${result.nrr_fraction ?? 'unknown'} | ${result.grr_fraction ?? 'unknown'} |`;
      }).join('\n');
      guide = guide.replace(anchor, `\n### Synthetic MRR cohort / 合成MRR群体\n\n${topic[lang].mrr_note}\n\n| Case | State | Opening cents | NRR fraction | GRR fraction |\n| --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261226/${topic.slug}/summary.json)\n${anchor}`);
    }
    if (topic.batch_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.batch_cases.map(item => {
        const result = batchManifestReview(item.input);
        return `| ${item.label} | ${result.state} | ${result.expected_count} | ${result.returned_count} | ${result.error_count} | ${result.missing_ids.join(', ') || 'none'} |`;
      }).join('\n');
      guide = guide.replace(anchor, `\n### Synthetic adapter receipts / 合成adapter回执\n\n${topic[lang].batch_note}\n\n| Case | State | Expected | Returned | Errors | Missing IDs |\n| --- | --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261226/${topic.slug}/summary.json)\n${anchor}`);
    }
    if (topic.grant_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.grant_cases.map(item => {
        const result = grantUnionReview(item.input);
        return `| ${item.label} | ${result.state} | ${result.expected_count ?? 'unknown'} | ${result.declared_union_count ?? 'unknown'} | ${result.out_of_scope_ids === null ? 'unknown' : result.out_of_scope_ids.join(', ') || 'none'} | false |`;
      }).join('\n');
      guide = guide.replace(anchor, `\n### Synthetic declared grants / 合成授权声明\n\n${topic[lang].grant_note}\n\n| Case | State | Expected scope | Declared union | Outside scope | Production authorized |\n| --- | --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261226/${topic.slug}/summary.json)\n${anchor}`);
    }
    if (topic.inventory_cases) {
      const anchor = lang === 'zh' ? '\n### 每日能力突破雷达' : '\n### Daily capability radar';
      const rows = topic.inventory_cases.map(item => {
        const result = reviewInventory(item.input);
        return `| ${item.label} | ${result.state} | ${result.available_units ?? 'unknown'} | ${result.issues.join('; ') || 'none'} | false |`;
      }).join('\n');
      guide = guide.replace(anchor, `\n### Synthetic stock evidence / 合成库存证据\n\n${topic[lang].inventory_note}\n\n| Case | State | Declared available units | Issues | Reservation authorized |\n| --- | --- | --- | --- | --- |\n${rows}\n\n[Sealed declarations/results](enterprise-data-ai-20261226/${topic.slug}/summary.json)\n${anchor}`);
    }
    fs.writeFileSync(guidePath, guide);
  }
  previous.reseal(directory);
  shared.buildIndex(root);
  const iconTopics = fs.readdirSync(root).filter(name => name.endsWith('.topic.json'))
    .map(name => JSON.parse(fs.readFileSync(path.join(root, name))))
    .some(item => item.primary_icon === 'azure-ai-search');
  if (iconTopics) {
    const oldAssets = path.join(root, '..', 'enterprise-data-ai-20261225', 'assets');
    const iconBytes = fs.readFileSync(path.join(oldAssets, 'azure-ai-search.svg'));
    assert.equal(crypto.createHash('sha256').update(iconBytes).digest('hex'), 'f7af1213ce089236593835cb5564d6d3f01358cba6488fe562aa8bbc8adc3b38');
    fs.writeFileSync(path.join(root, 'assets', 'azure-ai-search.svg'), iconBytes);
    const provenance = JSON.parse(fs.readFileSync(path.join(oldAssets, 'azure-ai-search-provenance.json')));
    fs.writeFileSync(path.join(root, 'assets', 'azure-ai-search-provenance.json'), JSON.stringify({
      ...provenance, current_shift_check: '2026-12-26',
      reuse_note: 'Retained unmodified first-party icon; exact hash checked. No new archive download or vendor attestation in this shift.'
    }, null, 2) + '\n');
    fs.appendFileSync(path.join(root, 'assets', 'NOTICE.md'),
      '\nAzure AI Search uses the unmodified Microsoft Cognitive Search icon. No recoloring or substitution. ' +
      '[Official terms](https://learn.microsoft.com/en-us/azure/architecture/icons/) · [Provenance](azure-ai-search-provenance.json).\n');
  }
  console.log(`Current shift 2026-12-26 sealed: ${topic.slug}`);
}

if (require.main === module) {
  assert.ok(process.argv.length > 2, 'Usage: node render.cjs <current-shift.topic.json> [...]');
  for (const file of process.argv.slice(2)) render(file);
}
module.exports = {render, assertUniqueTopicSlug};
