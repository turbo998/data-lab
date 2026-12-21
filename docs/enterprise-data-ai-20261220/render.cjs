const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = __dirname;
const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sha = data => crypto.createHash('sha256').update(data).digest('hex');
const format = value => value === null ? 'pending / 未实测' : Number(value).toLocaleString('en-US', {maximumFractionDigits: 2});

function costScenario(model, volume, multiplier = 1) {
  for (const value of [volume, multiplier, model.a_fixed, model.b_fixed, model.a_unit, model.b_unit]) {
    if (!Number.isFinite(value) || value < 0) throw new Error('Cost inputs must be finite and nonnegative');
  }
  const a = model.a_fixed + volume * model.a_unit * multiplier;
  const b = model.b_fixed + volume * model.b_unit * multiplier;
  if (![a,b].every(Number.isFinite)) throw new Error('Cost calculation exceeds finite numeric range');
  return {volume,a,b};
}

function breakEven(model) {
  const denominator = model.a_unit - model.b_unit;
  if (denominator === 0) return null;
  const value = (model.b_fixed - model.a_fixed) / denominator;
  return Number.isFinite(value) && value >= 0 ? value : null;
}

function reconcileLedger(example) {
  if (!example || example.currency !== 'USD' || !Number.isSafeInteger(example.invoice_cents) || example.invoice_cents < 0 || !Array.isArray(example.rows)) {
    throw new Error('Synthetic ledger requires USD, nonnegative safe integer invoice cents and rows');
  }
  const add = (a,b) => {
    const total = a+b;
    if (!Number.isSafeInteger(total)) throw new Error('Ledger total exceeds safe integer cents');
    return total;
  };
  const ids = new Set();
  const tenants = new Map();
  let assigned = 0, knownUnmapped = 0, unpricedRows = 0, unmappedRows = 0;
  const rows = example.rows.map(row => {
    if (!row || typeof row.id !== 'string' || !row.id.trim() || ids.has(row.id)) throw new Error('Ledger row IDs must be nonempty and unique');
    if (row.tenant_id !== null && (typeof row.tenant_id !== 'string' || !row.tenant_id.trim())) throw new Error('Ledger tenant must be a nonempty mapped ID or explicit null');
    if (!Object.hasOwn(row,'amount_cents') || (row.amount_cents !== null && !Number.isSafeInteger(row.amount_cents))) throw new Error('Ledger amount must be signed safe integer cents or explicit unpriced null');
    ids.add(row.id);
    if (row.tenant_id === null) unmappedRows++;
    if (row.amount_cents === null) unpricedRows++;
    else if (row.tenant_id === null) knownUnmapped = add(knownUnmapped,row.amount_cents);
    else {
      assigned = add(assigned,row.amount_cents);
      tenants.set(row.tenant_id,add(tenants.get(row.tenant_id) ?? 0,row.amount_cents));
    }
    return {id:row.id,tenant_id:row.tenant_id,amount_usd:row.amount_cents === null ? null : row.amount_cents/100};
  });
  const residual = add(example.invoice_cents,-assigned);
  return {
    currency:'USD',invoice_usd:example.invoice_cents/100,
    assigned_usd:assigned/100,known_unmapped_usd:knownUnmapped/100,residual_usd:residual/100,
    unpriced_rows:unpricedRows,unmapped_rows:unmappedRows,
    status:unpricedRows || unmappedRows || residual !== 0 ? 'review' : 'reconciled',
    tenants:Object.fromEntries([...tenants].sort(([a],[b])=>a.localeCompare(b)).map(([tenant,cents])=>[tenant,cents/100])),
    rows
  };
}

function buildReport(topic) {
  const report = {
    kind: 'architecture_selection', provenance: 'synthetic', independently_reproduced: false,
    cloud_benchmark_executed: false, topic: topic.slug, verified_on: topic.verified_on,
    model: topic.cost,
    break_even: breakEven(topic.cost),
    costs: topic.cost.volumes.map(volume => costScenario(topic.cost, volume)),
    sensitivity: [0.75, 1, 1.25].map(multiplier => ({multiplier, ...costScenario(topic.cost, topic.cost.volumes[1], multiplier)})),
    latency: topic.cost.volumes.map(volume => ({volume, primary_ms: null, baseline_ms: null, repetitions: 0})),
    source_ids: topic.sources.map(source => source.id)
  };
  if (topic.pricing_facts) {
    if (!topic.pricing_facts.every(fact => fact.price === null || (Number.isFinite(fact.price) && fact.price >= 0))) throw new Error('Public price must be finite nonnegative or explicitly unverified null');
    report.pricing_facts = topic.pricing_facts;
    report.priced_examples = topic.priced_examples.map(example => {
      if (![example.usage,example.free_units,example.rate].every(value => Number.isFinite(value) && value >= 0)) throw new Error('Priced examples require verified finite nonnegative inputs');
      const billed_units = Math.max(example.usage - example.free_units,0);
      const total_usd = billed_units * example.rate;
      if (!Number.isFinite(total_usd)) throw new Error('Priced example exceeds numeric range');
      return {...example,billed_units,total_usd};
    });
  }
  if (Object.hasOwn(topic,'migration')) {
    const migration = topic.migration;
    if (!migration || ![migration.one_time,migration.old_monthly,migration.new_monthly,migration.overlap_months,migration.horizon_months].every(value => Number.isFinite(value) && value >= 0)) throw new Error('Migration assumptions require finite nonnegative inputs');
    const transition = migration.one_time + migration.old_monthly * migration.overlap_months;
    const saving = migration.old_monthly - migration.new_monthly;
    report.migration = {...migration,transition,saving,payback_months:saving>0?transition/saving:null,old_horizon:migration.old_monthly*migration.horizon_months,new_horizon:transition+migration.new_monthly*migration.horizon_months};
    if (!Object.values(report.migration).every(value => value === null || Number.isFinite(value))) throw new Error('Migration calculation exceeds numeric range');
  }
  if (Object.hasOwn(topic,'chargeback')) report.chargeback = reconcileLedger(topic.chargeback);
  return report;
}

function ledgerSummary(report,lang) {
  if (!report.chargeback) return '';
  const ledger = report.chargeback;
  return lang === 'zh'
    ? `本地合成整数分账本，非真实云账单：账单 $${format(ledger.invoice_usd)}，已归属 $${format(ledger.assigned_usd)}，剩余 $${format(ledger.residual_usd)}（未分类，不自动等于idle），已知未映射 $${format(ledger.known_unmapped_usd)}；未定价 ${ledger.unpriced_rows} 条，未映射 ${ledger.unmapped_rows} 条。状态：${ledger.status}。不执行身份验证、税费处理或原生高精度计费转换。`
    : `Local synthetic integer-cent ledger, not a cloud invoice: invoice $${format(ledger.invoice_usd)}, assigned $${format(ledger.assigned_usd)}, residual $${format(ledger.residual_usd)} (unclassified, not automatically idle), known unmapped $${format(ledger.known_unmapped_usd)}; unpriced rows ${ledger.unpriced_rows}, unmapped rows ${ledger.unmapped_rows}. Status: ${ledger.status}. No identity verification, taxes or native high-precision billing conversion.`;
}

function ledgerRows(report) {
  return report.chargeback.rows.map(row=>[row.id,row.tenant_id ?? 'unmapped / 未映射',row.amount_usd === null ? 'unpriced / 未定价' : format(row.amount_usd)]);
}

function ledgerMarkdown(report,lang) {
  if (!report.chargeback) return '';
  return `\n### Local synthetic reconciliation / 本地合成对账\n\n${ledgerSummary(report,lang)}\n\n| Record / 记录 | Mapped tenant / 租户映射 | Signed USD / 有符号金额 |\n| --- | --- | --- |\n${ledgerRows(report).map(row=>`| ${row.join(' | ')} |`).join('\n')}\n\n| Tenant / 租户 | Known assigned USD / 已知归属 |\n| --- | --- |\n${Object.entries(report.chargeback.tenants).map(([tenant,usd])=>`| ${tenant} | ${format(usd)} |`).join('\n')}\n`;
}

function ledgerHtml(report,lang) {
  if (!report.chargeback) return '';
  return `<h3>Local synthetic reconciliation / 本地合成对账</h3><p class="note">${escape(ledgerSummary(report,lang))}</p>${table(['Record / 记录','Mapped tenant / 租户映射','Signed USD / 有符号金额'],ledgerRows(report))}${table(['Tenant / 租户','Known assigned USD / 已知归属'],Object.entries(report.chargeback.tenants).map(([tenant,usd])=>[tenant,format(usd)]))}`;
}

function pricingRows(report) {
  return report.pricing_facts.map(fact => [fact.platform,fact.meter,fact.price === null ? 'not verified / 未核价' : `${String(fact.price)} ${fact.unit}`,`${fact.region}; ${fact.conditions}; [${fact.source_id}]`]);
}

function migrationMarkdown(report,lang) {
  if (!report.migration) return '';
  const payback = report.migration.payback_months === null ? (lang==='zh'?'无正回本期':'No positive payback') : `${format(report.migration.payback_months)} ${lang==='zh'?'个月':'months'}`;
  const assumptions = lang==='zh' ? `合成假设：一次性迁移 USD ${format(report.migration.one_time)}，旧平台月费 USD ${format(report.migration.old_monthly)}，新平台月费 USD ${format(report.migration.new_monthly)}，旧平台重叠运行 ${format(report.migration.overlap_months)} 个月。` : `Synthetic assumptions: one-time USD ${format(report.migration.one_time)}, old monthly USD ${format(report.migration.old_monthly)}, new monthly USD ${format(report.migration.new_monthly)}, old-platform overlap ${format(report.migration.overlap_months)} months.`;
  const result = lang==='zh' ? `迁移加双跑成本 USD **${format(report.migration.transition)}**；稳定月度节省 USD **${format(report.migration.saving)}**；从新平台开始运行起的简单回本期：**${payback}**。${format(report.migration.horizon_months)} 个月内：旧路径 USD **${format(report.migration.old_horizon)}**，迁移路径 USD **${format(report.migration.new_horizon)}**。无正节省时无正回本期；未包含折现、增长、税费和风险。` : `Transition cost USD **${format(report.migration.transition)}**; steady monthly saving USD **${format(report.migration.saving)}**; simple payback from new-platform start: **${payback}**. At ${format(report.migration.horizon_months)} months: old USD **${format(report.migration.old_horizon)}**, migrated USD **${format(report.migration.new_horizon)}**. No positive savings means no positive payback; discounting, growth, tax and risk excluded.`;
  return `\n\n### Migration horizon / 迁移期限\n\n${assumptions}\n\n${result}\n`;
}

function publicPricingMarkdown(report,lang) {
  const migration = migrationMarkdown(report,lang);
  if (!report.pricing_facts) return migration+ledgerMarkdown(report,lang);
  const intro = lang==='zh' ? '这些是公开挂牌/示例价格观察，不是客户报价；不同计费单位不能当等价算力。' : 'Prices are public list/example observations, not customer quotes or equivalent compute units.';
  return `\n### Public rate observations / 公开计费基线\n\n${intro}\n\n| Platform / 平台 | Meter / 计费项 | Public price / 公开价 | Scope / 范围与来源 |\n| --- | --- | --- | --- |\n${pricingRows(report).map(row=>`| ${row.join(' | ')} |`).join('\n')}\n\n| Modeled query bill / 合成查询账单 | Usage / 假设量 | Free / 免费量 | Billed / 计费量 | USD |\n| --- | --- | --- | --- | --- |\n${report.priced_examples.map(row=>`| ${row.name} | ${format(row.usage)} ${row.unit} | ${format(row.free_units)} | ${format(row.billed_units)} | ${format(row.total_usd)} |`).join('\n')}${migration}${ledgerMarkdown(report,lang)}`;
}

function migrationHtml(report,lang) {
  if (!report.migration) return '';
  const payback = report.migration.payback_months === null ? (lang==='zh'?'无正回本期':'No positive payback') : `${format(report.migration.payback_months)} ${lang==='zh'?'个月':'months'}`;
  const result = lang==='zh' ? `迁移加双跑 $${format(report.migration.transition)} · 稳定月度节省 $${format(report.migration.saving)} · 简单回本：${payback}。` : `Transition $${format(report.migration.transition)} · Monthly saving $${format(report.migration.saving)} · Simple payback: ${payback}.`;
  const horizon = lang==='zh' ? `${format(report.migration.horizon_months)} 个月合成总成本：旧路径 $${format(report.migration.old_horizon)}，迁移路径 $${format(report.migration.new_horizon)}。不是厂商节省结论。` : `${format(report.migration.horizon_months)}-month modeled cost: old $${format(report.migration.old_horizon)}, migrated $${format(report.migration.new_horizon)}. Synthetic assumptions, not vendor savings.`;
  return `<h3>Migration horizon / 迁移期限</h3><p>${result}</p><p>${horizon}</p>`;
}

function publicPricingHtml(report,lang) {
  const migration = migrationHtml(report,lang);
  if (!report.pricing_facts) return migration+ledgerHtml(report,lang);
  const caution = lang==='zh' ? '公开挂牌/示例价格不是客户报价，也不是等价算力单位。' : 'List/example observations, not equivalent compute units or customer quotes.';
  return `<h3>Public rate observations / 公开计费基线</h3><p>${caution}</p>${table(['Platform / 平台','Meter / 计费项','Public price / 公开价','Scope / 范围与来源'],pricingRows(report))}<h3>Modeled query bill / 合成查询账单</h3>${table(['Example / 示例','Usage / 假设量','Free / 免费量','Billed / 计费量','USD'],report.priced_examples.map(row=>[row.name,`${format(row.usage)} ${row.unit}`,format(row.free_units),format(row.billed_units),format(row.total_usd)]))}${migration}${ledgerHtml(report,lang)}`;
}

const theme = `
:root{color-scheme:light;--cp-bg:#f7f4ef;--cp-bg-elevated:#fcfbf8;--cp-surface:#ffffff;--cp-surface-soft:#f5f5f5;--cp-border:#dedede;--cp-border-strong:#919191;--cp-text:#242424;--cp-text-muted:#5c5c5c;--cp-text-soft:#6f6f6f;--cp-accent:#b11f4b;--cp-accent-hover:#9a1a41;--cp-accent-soft:rgba(177,31,75,.08);--cp-accent-fg:#ffffff;--cp-success:#16a34a;--cp-danger:#dc2626;--cp-warning:#f59e0b;--cp-link:#0078d4;--cp-shadow:0 18px 48px rgba(0,0,0,.12);--cp-overlay:rgba(255,255,255,.8);--cp-panel:rgba(255,255,255,.86);--cp-panel-strong:rgba(255,255,255,.96);--cp-sheen:rgba(255,255,255,.55);--cp-highlight:rgba(177,31,75,.12)}
html[data-theme="dark"]{color-scheme:dark;--cp-bg:#3d3b3a;--cp-bg-elevated:#343231;--cp-surface:#292929;--cp-surface-soft:#2e2e2e;--cp-border:#474747;--cp-border-strong:#5f5f5f;--cp-text:#dedede;--cp-text-muted:#919191;--cp-text-soft:#b0b0b0;--cp-accent:#fd8ea1;--cp-accent-hover:#fb7b91;--cp-accent-soft:rgba(253,142,161,.14);--cp-accent-fg:#1a1a1a;--cp-success:#4ade80;--cp-danger:#f87171;--cp-warning:#fbbf24;--cp-link:#4da6ff;--cp-shadow:0 18px 48px rgba(0,0,0,.32);--cp-overlay:rgba(41,41,41,.88);--cp-panel:rgba(41,41,41,.72);--cp-panel-strong:rgba(41,41,41,.96);--cp-sheen:rgba(255,255,255,.04);--cp-highlight:rgba(253,142,161,.12)}
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font-family:"Segoe UI",Aptos,Calibri,-apple-system,BlinkMacSystemFont,sans-serif;line-height:1.6}main{max-width:1160px;margin:auto;padding:32px 24px}a{color:var(--cp-link)}h1{font-size:clamp(28px,4vw,42px);line-height:1.2}h2{font-size:24px}h3{font-size:18px}.eyebrow{color:var(--cp-accent);letter-spacing:.12em;font-weight:700;font-size:13px}.panel{border:1px solid var(--cp-border);border-radius:16px;background:var(--cp-surface);padding:24px;margin:20px 0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.three{grid-template-columns:repeat(3,minmax(0,1fr))}.note{background:var(--cp-accent-soft);padding:16px;border-left:4px solid var(--cp-accent)}.muted{color:var(--cp-text-muted)}table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;padding:12px;border-bottom:1px solid var(--cp-border);vertical-align:top}th{color:var(--cp-text-muted)}.scroll{overflow:auto}label{display:block;margin:12px 0}input,select,button{font:inherit;padding:8px;border-radius:10px;border:1px solid var(--cp-border-strong);background:var(--cp-surface);color:var(--cp-text)}input{width:160px}button{cursor:pointer}button:focus-visible,input:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid var(--cp-accent);outline-offset:3px}pre{overflow:auto;white-space:pre-wrap;font-family:Consolas,"Courier New",Courier,monospace}.result{font-size:22px;font-weight:700}svg.arch{width:100%;height:auto}footer{margin-top:28px;color:var(--cp-text-muted)}@media(max-width:720px){main{padding:20px 12px}.grid,.three{grid-template-columns:1fr}.panel{padding:16px}th,td{padding:8px}}
main{overflow-wrap:anywhere}.grid>*{min-width:0}input,select,button{min-width:0;max-width:100%}footer{overflow-wrap:anywhere}.card .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.card .three{grid-template-columns:repeat(3,minmax(0,1fr))}
`;

function table(headers, rows) {
  return `<div class="scroll"><table><thead><tr>${headers.map(header => `<th scope="col">${escape(header)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}

function sourceList(topic) {
  return `<ol>${topic.sources.map(source => `<li><a href="${escape(source.url)}">[${escape(source.id)}] ${escape(source.title)}</a> — ${escape(source.note)}</li>`).join('')}</ol>`;
}

function architecture(topic, lang) {
  const labels = topic[lang].flow;
  const iconPath = path.join(ROOT, 'assets', 'fabric.svg');
  if (!fs.existsSync(iconPath)) throw new Error('Missing verified official Fabric icon');
  const icon = Buffer.from(fs.readFileSync(iconPath)).toString('base64');
  const nodes = labels.map((label, i) => {
    const x = 40 + (i % 3) * 390;
    const y = 170 + Math.floor(i / 3) * 240;
    return `<g><rect x="${x}" y="${y}" width="330" height="130" rx="12" fill="#fff" stroke="#94a3b8"/><text x="${x + 20}" y="${y + 36}" font-size="16" font-weight="700">${i + 1}</text>${label.split(' / ').map((line, j) => `<text x="${x + 20}" y="${y + 65 + 26 * j}" font-size="17">${escape(line)}</text>`).join('')}</g>`;
  }).join('');
  const comparisons = topic[lang].matrix.map((row,i) => `<g><rect x="40" y="${810+i*92}" width="1110" height="78" rx="10" fill="#fff" stroke="#94a3b8"/><text x="60" y="${842+i*92}" font-size="17" font-weight="700">${escape(row[0])}</text><text x="60" y="${870+i*92}" font-size="15">${escape(row[1])}</text></g>`).join('');
  const canvasHeight = Math.max(1310,850+92*topic[lang].matrix.length);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${canvasHeight}" viewBox="0 0 1200 ${canvasHeight}" role="img" aria-labelledby="title desc"><title id="title">${escape(topic[lang].title)}</title><desc id="desc">${escape(topic[lang].architecture_note)}</desc><defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto"><path d="M0,0 L9,3 L0,6" fill="#475569"/></marker></defs><rect width="1200" height="${canvasHeight}" fill="#f8fafc"/><image href="data:image/svg+xml;base64,${icon}" x="40" y="36" width="48" height="48"/>  <text x="110" y="66" font-family="Segoe UI,Arial,sans-serif" font-size="27" fill="#0f172a">${escape(topic[lang].diagram_title)}</text><text x="110" y="94" font-family="Segoe UI,Arial,sans-serif" font-size="14" fill="#475569">Microsoft Fabric candidate (official icon); platform alternatives below</text><foreignObject x="40" y="112" width="1110" height="56"><div xmlns="http://www.w3.org/1999/xhtml" style="font:17px Segoe UI,Arial,sans-serif;color:#475569">${escape(topic[lang].architecture_note)}</div></foreignObject><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a">${nodes}</g><g fill="none" stroke="#475569" stroke-width="2" marker-end="url(#arrow)"><path d="M370 235 H430"/><path d="M760 235 H820"/><path d="M985 300 V370 H205 V410"/><path d="M370 475 H430"/><path d="M760 475 H820"/></g><rect x="40" y="630" width="1110" height="100" rx="12" fill="#0f172a"/><foreignObject x="64" y="646" width="1060" height="56"><div xmlns="http://www.w3.org/1999/xhtml" style="font:19px Segoe UI,Arial,sans-serif;color:#fff">${escape(topic[lang].boundary)}</div></foreignObject><text x="64" y="715" font-size="14" fill="#cbd5e1">Official Microsoft icon; other components are labeled architecture blocks, not substitute product icons.</text><g font-family="Segoe UI,Arial,sans-serif" fill="#0f172a"><text x="40" y="785" font-size="23" font-weight="700">${escape(topic[lang].matrix_title)}</text>${comparisons}</g></svg>`;
}

function markdown(topic, lang, report, root = ROOT) {
  const text = topic[lang];
  const suffix = lang === 'zh' ? '' : '.en';
  const other = lang === 'zh' ? '.en' : '';
  const asset = `${path.basename(root)}/${topic.slug}`;
  const headings = lang === 'zh' ? ['📌 核心选型结论速览','🎯 客户与架构师 Q&A','🧭 架构、决策树与时序','📊 平台与架构选型矩阵','🧪 业务规模、TCO 拐点与七卡报告','🛠️ 售前与生产落地 Checklist'] : ['📌 Executive selection boundaries','🎯 Customer and architect Q&A','🧭 Architecture, decision tree and sequence','📊 Platform and architecture decision matrix','🧪 Workload scale, TCO crossover and seven-card report','🛠️ Presales and production checklist'];
  return `# ${text.title}

> [${lang === 'zh' ? 'English' : '中文'}](${topic.slug}-selection-faq${other}.md) · [H5](${asset}/workbench.${lang === 'zh' ? 'zh-CN' : 'en'}.html) · [7-Card](${asset}/cards.${lang === 'zh' ? 'zh-CN' : 'en'}.html)
> ${text.disclaimer} Verified: ${topic.verified_on}. \`provenance=synthetic\`, \`independently_reproduced=false\`, \`cloud_benchmark_executed=false\`.

## ${headings[0]}

${text.summary.map(value => `- ${value}`).join('\n')}

## ${headings[1]}

${text.qa.map(([q,a], i) => `### Q${i + 1}: ${q}\n\n${a}`).join('\n\n')}

## ${headings[2]}

${text.architecture_note}

\`\`\`mermaid
${text.decision}
\`\`\`

\`\`\`mermaid
${text.architecture}
\`\`\`

\`\`\`mermaid
${text.sequence}
\`\`\`

![${text.diagram_title}](${asset}/architecture.${lang === 'zh' ? 'zh-CN' : 'en'}.svg)

**${text.boundary}**

## ${headings[3]}

| ${text.headers.join(' | ')} |
| ${text.headers.map(() => '---').join(' | ')} |
${text.matrix.map(row => `| ${row.join(' | ')} |`).join('\n')}

${text.matrix_note}

## ${headings[4]}

${text.cost_note}

\`A = ${topic.cost.a_fixed} + volume × ${topic.cost.a_unit}; B = ${topic.cost.b_fixed} + volume × ${topic.cost.b_unit}\`

| ${text.volume_label} | A (USD/month, synthetic) | B (USD/month, synthetic) |
| --- | --- | --- |
${report.costs.map(row => `| ${format(row.volume)} | ${format(row.a)} | ${format(row.b)} |`).join('\n')}

${text.crossover_label}: **${report.break_even === null ? text.no_crossover : format(report.break_even)}** ${text.volume_unit}. ${text.crossover_note}

${text.acceptance}
${publicPricingMarkdown(report,lang)}

## ${headings[5]}

${text.checklist.map(item => `- [ ] ${item}`).join('\n')}

### ${lang === 'zh' ? '每日能力突破雷达（已核验与未核验分开）' : 'Daily capability radar (verified vs unverified)'}

${text.radar}

### Sources / 来源

${topic.sources.map(source => `- **[${source.id}] [${source.title}](${source.url})** — ${source.note}; accessed ${topic.verified_on}.`).join('\n')}

> ${text.review_note} AI-assisted synthesis; public source facts and synthetic arithmetic are separate. Official icon terms: [Microsoft Fabric icons](https://learn.microsoft.com/en-us/fabric/fundamentals/icons). No internal slides, raw customer data, or credentials are included.
`;
}

function workbench(topic, lang, report, svg) {
  const text = topic[lang];
  const locale = lang === 'zh' ? 'zh-CN' : 'en';
  const other = lang === 'zh' ? 'en' : 'zh-CN';
  const data = JSON.stringify({cost: topic.cost, rules: text.rules}).replace(/</g, '\\u003c');
  const js = `
(() => { const param=new URLSearchParams(window.location.search).get("scoutTheme"); const theme=param||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"); document.documentElement.setAttribute("data-theme",theme); })();
const DATA=${data};
function render(){
 document.getElementById('recommendation').textContent=DATA.rules[document.getElementById('priority').value];
 const fields=['volume','a_fixed','b_fixed','a_unit','b_unit'];
 const values=fields.map(id=>{const input=document.getElementById(id);return input.value.trim()===''?NaN:Number(input.value)});
 const output=document.getElementById('cost-result');
 if(values.some(value=>!Number.isFinite(value)||value<0)){output.textContent=${JSON.stringify(text.invalid)};return;}
 const [volume,af,bf,au,bu]=values;
 const a=af+volume*au,b=bf+volume*bu;
 if(![a,b].every(Number.isFinite)){output.textContent=${JSON.stringify(text.invalid)};return;}
 const cross=au===bu?null:(bf-af)/(au-bu);
 output.textContent='A: $'+a.toFixed(2)+' / B: $'+b.toFixed(2)+' · '+${JSON.stringify(text.crossover_label)}+': '+(cross===null||!Number.isFinite(cross)||cross<0?${JSON.stringify(text.no_crossover)}:cross.toLocaleString('en-US',{maximumFractionDigits:2}));
}
document.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',render));
render();`;
  const digest = Buffer.from(crypto.createHash('sha256').update(js).digest()).toString('base64');
  const fields = ['a_fixed','b_fixed','a_unit','b_unit'];
  const fieldLabels = lang === 'zh' ? ['A 固定费 (USD/月)','B 固定费 (USD/月)','A 变动费 (USD/用量单位)','B 变动费 (USD/用量单位)'] : ['A fixed (USD/month)','B fixed (USD/month)','A variable (USD/unit)','B variable (USD/unit)'];
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${digest}'; img-src data:; base-uri 'none'; form-action 'none'"><title>${escape(text.title)}</title><style>${theme}</style></head><body><main><p class="eyebrow">ENTERPRISE DATA + AI · SYNTHETIC DESIGN WORKBENCH</p><h1>${escape(text.title)}</h1><p class="note">${escape(text.disclaimer)}</p><nav><a href="workbench.${other}.html">${lang === 'zh' ? 'English' : '中文'}</a> · <a href="cards.${locale}.html">7-Card</a> · <a href="https://github.com/turbo998/data-lab/blob/main/docs/${topic.slug}-selection-faq${lang === 'zh' ? '' : '.en'}.md">FAQ</a></nav><section class="panel"><h2>${escape(text.workbench_title)}</h2><div class="grid"><div><label>${escape(text.priority_label)} <select id="priority">${text.priorities.map((priority,i)=>`<option value="${i}">${escape(priority)}</option>`).join('')}</select></label><p id="recommendation" class="note" aria-live="polite"></p><p>${escape(text.rule_note)}</p></div><div><label>${escape(text.volume_label)} <input id="volume" type="number" min="0" value="${topic.cost.volumes[1]}"></label>${fields.map((field,i)=>`<label>${escape(fieldLabels[i])} <input id="${field}" type="number" min="0" step="any" value="${topic.cost[field]}"></label>`).join('')}<p id="cost-result" class="result" aria-live="polite"></p></div></div><p>${escape(text.cost_note)}</p><p>${escape(text.crossover_note)}</p>${publicPricingHtml(report,lang)}</section><section class="panel"><h2>${escape(text.diagram_title)}</h2>${svg.replace('<svg ', '<svg class="arch" ')}<p>${escape(text.boundary)}</p></section><section class="panel"><h2>${escape(text.matrix_title)}</h2>${table(text.headers,text.matrix)}<p>${escape(text.matrix_note)}</p></section><section class="panel"><h2>${escape(text.acceptance_title)}</h2><p>${escape(text.acceptance)}</p><ul>${text.checklist.map(item=>`<li>${escape(item)}</li>`).join('')}</ul></section><section class="panel"><h2>${escape(text.radar_title)}</h2><p>${escape(text.radar)}</p>${sourceList(topic)}</section><footer>${escape(text.review_note)} · ${topic.verified_on} · report.json SHA-256: ${sha(JSON.stringify(report,null,2)+'\n')}</footer></main><script>${js}</script></body></html>`;
}

function cards(topic, lang, report) {
  const text = topic[lang];
  const locale = lang === 'zh' ? 'zh-CN' : 'en';
  const billing = report.chargeback ? `  "chargeback": ${JSON.stringify({invoice_usd:report.chargeback.invoice_usd,assigned_usd:report.chargeback.assigned_usd,residual_usd:report.chargeback.residual_usd})},\n` : '';
  const contract = `{\n  "kind": "illustrative design contract",\n  "topic": ${JSON.stringify(topic.slug)},\n  "scope": ${JSON.stringify(text.flow[0].split(' / ')[0])},\n  "evidence": ${JSON.stringify([text.flow[1].split(' / ')[0],text.flow[3].split(' / ')[0]])},\n  "identity": "effective caller",\n  "business_action": "separate approved service",\n${billing}  "latency_ms": null\n}`;
  const content = [
    `<div class="grid three"><div><h3>${escape(text.priorities[0])}</h3><p>${escape(text.rules[0])}</p></div><div><h3>Contract</h3><pre>${escape(JSON.stringify({topic:topic.slug,provenance:'synthetic',cloud_benchmark_executed:false},null,2))}</pre></div><div><h3>Evidence</h3><p>Latency: pending</p><p>Tokens: pending</p><p>${escape(text.summary[0].replace(/\*\*/g,''))}</p></div></div><p class="note">${escape(text.disclaimer)} Hardware: local static renderer; no cloud/model execution.</p>`,
    `<blockquote>${escape(text.qa[0][0])}</blockquote>${text.summary.slice(0,3).map(item=>`<div class="panel"><span class="eyebrow">choice · Confirm</span><p>${escape(item.replace(/\*\*/g,''))}</p><small>Model confidence: not measured. Architecture guidance, not automatic execution.</small></div>`).join('')}`,
    table(text.card_headers,text.card_cases)+`<div class="grid"><p class="note">${escape(text.boundary)}</p><p class="note">${escape(text.card_failure)}</p></div>`,
    `<pre class="code">${escape(contract)}</pre><p class="arrow">↓ design verifier requirements / budget arithmetic</p><pre class="code">require trusted identity + source watermark\nrequire approved semantic/contract version\nunknown evidence stays unknown; no write authority\nA = fixed_A + volume * unit_A\nB = fixed_B + volume * unit_B\n&lt;answer&gt; ${escape(report.break_even === null ? text.no_crossover : format(report.break_even))} ${escape(text.volume_unit)}\nCloud latency is null; customer policy tests required.</pre>`,
    table(['INPUT','0.75 × unit cost','1.00 × unit cost','1.25 × unit cost'],[['A (synthetic USD)',...report.sensitivity.map(row=>format(row.a))],['B (synthetic USD)',...report.sensitivity.map(row=>format(row.b))]])+`<p class="note">${escape(text.sensitivity_note)} No model robustness claim.</p>`,
    table([text.volume_label,'Primary P95 (ms)','Baseline P95 (ms)','Repeats'],report.latency.map(row=>[format(row.volume),'pending','pending','0']))+`<p class="note">${escape(text.acceptance)} No paired latency bars: no measured coordinates are available.</p>`,
    `<div class="grid"><div class="panel good"><h3>✅ Good fit</h3>${text.good.map(item=>`<p>${escape(item)}</p>`).join('')}</div><div class="panel bad"><h3>⛔ Not for</h3>${text.bad.map(item=>`<p>${escape(item)}</p>`).join('')}</div></div><div class="code"><p>${escape(text.review_note)}</p><p>Readiness: design study only. provenance=synthetic; independently_reproduced=false.</p><p>Source facts: ${escape(topic.sources.map(source=>`[${source.id}]`).join(' '))}. Official icons retain Microsoft terms.</p></div>`
  ];
  if (report.chargeback) content[0] += `<p class="note">${escape(ledgerSummary(report,lang))}</p>`;
  const extra = `.deck{max-width:948px}.card{width:900px;height:1125px;padding:40px;margin:32px auto;display:flex;flex-direction:column;overflow:hidden;background:var(--cp-surface);border:1px solid var(--cp-border);border-top:10px solid #3B82F6}.card h1{font-size:38px}.evidence{flex:1}.card[data-card="2"] .panel{margin:12px 0;padding:18px}.card[data-card="2"] .panel p{margin:10px 0}.code{background:#0F172A;color:#fff;padding:24px;border-radius:12px;white-space:pre-wrap;font-family:Consolas,"Courier New",monospace;font-size:17px}.arrow{color:#3B82F6;font-size:26px}.card footer{border-top:1px solid var(--cp-border);padding-top:16px}.good{border-top:5px solid var(--cp-success)}.bad{border-top:5px solid var(--cp-danger)}@media(max-width:960px){.deck{overflow:auto}.card{margin:16px 0}}@media print{.card{break-after:page;margin:0;border:0}body{background:#fff}.deck{padding:0}}`;
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${escape(text.title)} · 7-Card</title><style>${theme}${extra}</style></head><body><main class="deck">${content.map((body,i)=>`<article class="card" data-card="${i+1}"><p class="eyebrow">${i+1} / 7 · ${['HANDS-ON · DATA + AI','SCENARIO: '+topic.slug,'WHAT I TESTED · DESIGN CASES','UNDER THE HOOD','ROBUSTNESS CHECK · COST ASSUMPTIONS','LATENCY · NOT MEASURED','MY TAKE'][i]}</p><h1>${escape(text.card_titles[i])}</h1><p class="muted">SYNTHETIC DESIGN STUDY · ${topic.verified_on}</p><div class="evidence">${body}</div><footer>${escape(text.disclaimer)} · <a href="workbench.${locale}.html">Sources / 来源与工作台</a> · ${i+1} / 7</footer></article>`).join('')}</main></body></html>`;
}

function renderTopic(file, root = ROOT) {
  const topic = JSON.parse(fs.readFileSync(file,'utf8'));
  if (!/^[a-z0-9-]+$/.test(topic.slug)) throw new Error('Unsafe topic slug');
  const out = path.join(root,topic.slug);
  fs.mkdirSync(out,{recursive:true});
  const report = buildReport(topic);
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');
  for (const lang of ['zh','en']) {
    const locale = lang === 'zh' ? 'zh-CN' : 'en';
    const svg = architecture(topic,lang);
    fs.writeFileSync(path.join(out,`architecture.${locale}.svg`),svg);
    fs.writeFileSync(path.join(out,`workbench.${locale}.html`),workbench(topic,lang,report,svg));
    fs.writeFileSync(path.join(out,`cards.${locale}.html`),cards(topic,lang,report));
    fs.writeFileSync(path.join(root,'..',`${topic.slug}-selection-faq${lang === 'zh' ? '' : '.en'}.md`),markdown(topic,lang,report,root));
  }
  const filenames = fs.readdirSync(out).filter(filename => filename !== 'seal.json').sort();
  fs.writeFileSync(path.join(out,'seal.json'),JSON.stringify({files:Object.fromEntries(filenames.map(filename=>[filename,sha(fs.readFileSync(path.join(out,filename)))]))},null,2)+'\n');
  console.log(`Rendered ${topic.slug}: bilingual FAQ, SVG, workbench, 7-card, sealed synthetic report`);
}

function buildIndex(root = ROOT) {
  const directory = path.basename(root);
  const date = directory.match(/^enterprise-data-ai-(\d{4})(\d{2})(\d{2})$/);
  if (!date) throw new Error('Research output directory must identify a dated shift');
  const shift = `${date[1]}-${date[2]}-${date[3]}`;
  fs.mkdirSync(path.join(root,'assets'),{recursive:true});
  for (const filename of ['fabric.svg','NOTICE.md']) {
    if (path.resolve(root) !== ROOT) fs.copyFileSync(path.join(ROOT,'assets',filename),path.join(root,'assets',filename));
  }
  const topics = fs.readdirSync(root).filter(filename => filename.endsWith('.topic.json')).map(filename => JSON.parse(fs.readFileSync(path.join(root,filename),'utf8'))).filter(topic => fs.existsSync(path.join(root,topic.slug,'seal.json')));
  for (const lang of ['zh','en']) {
    const locale = lang === 'zh' ? 'zh-CN' : 'en';
    const title = lang === 'zh' ? `企业 Data+AI 架构选型研究 · ${shift}` : `Enterprise Data+AI architecture selection · ${shift}`;
    const caution = lang === 'zh' ? '公开官方来源 + 明确合成成本假设；未开展云端性能测试。每篇回答一个真实业务架构决策。' : 'Public official sources plus explicitly synthetic costs. No cloud performance tests. Each guide answers one enterprise architecture decision.';
    const rows = topics.map(topic => [topic[lang].title,topic[lang].boundary]);
    const body = topics.map(topic => `<details class="panel"><summary><h2>${escape(topic[lang].title)}</h2></summary><p>${escape(topic[lang].boundary)}</p><p><a href="${topic.slug}/workbench.${locale}.html">H5 workbench / 选型工作台</a> · <a href="${topic.slug}/cards.${locale}.html">7-Card</a> · <a href="${topic.slug}/architecture.${locale}.svg">SVG</a> · <a href="https://github.com/turbo998/data-lab/blob/main/docs/${topic.slug}-selection-faq${lang==='zh'?'':'.en'}.md">FAQ</a></p></details>`).join('');
    fs.writeFileSync(path.join(root,`index${lang==='zh'?'':'.en'}.html`),`<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>${escape(title)}</title><style>${theme}</style></head><body><main><p class="eyebrow">ENTERPRISE DATA + AI · DESIGN STUDIES</p><h1>${escape(title)}</h1><p class="note">${escape(caution)}</p><nav><a href="index${lang==='zh'?'.en':''}.html">${lang==='zh'?'English':'中文'}</a></nav>${body}<footer>AI-assisted research · provenance=synthetic · independently_reproduced=false · <a href="assets/NOTICE.md">Official icon terms</a></footer></main></body></html>`);
    fs.writeFileSync(path.join(root,`README${lang==='zh'?'':'.en'}.md`),`# ${title}\n\n> ${caution}\n\n[${lang==='zh'?'English':'中文'}](README${lang==='zh'?'.en':''}.md) · [H5](index${lang==='zh'?'':'.en'}.html)\n\n| Topic / 专题 | Decision / 核心边界 |\n| --- | --- |\n${rows.map((row,i)=>`| [${row[0]}](../${topics[i].slug}-selection-faq${lang==='zh'?'':'.en'}.md) | ${row[1]} |`).join('\n')}\n\n## Reproduce / 本地复现\n\n\`node docs\\${directory}\\render.cjs <topic.json>\`\n\n\`node --test docs\\enterprise-data-ai-20261220\\render.test.cjs\`\n\nAll report values are generated from topic JSON inputs. Missing cloud latency remains null. Files are hashed in each topic's seal.json. [Icon terms](assets/NOTICE.md).\n`);
  }
}

module.exports = {costScenario,breakEven,reconcileLedger,buildReport,renderTopic,buildIndex,publicPricingMarkdown};
if (require.main === module) {
  const files = process.argv.slice(2);
  if (!files.length) throw new Error('Pass one or more topic JSON files');
  files.forEach(file => renderTopic(file));
  buildIndex();
}
