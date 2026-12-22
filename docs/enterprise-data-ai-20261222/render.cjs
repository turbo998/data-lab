const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic, buildIndex} = require('../enterprise-data-ai-20261220/render.cjs');
const {auditFanout} = require('./order-grain.cjs');
const {recoveryBudget} = require('./reseed-budget.cjs');
const {territoryAt} = require('./territory-history.cjs');
const {resultCoverage} = require('./result-coverage.cjs');
const {SourceBudgetInputError, sourceBudget} = require('./source-budget.cjs');
const {translateAssignedRates} = require('./fx-translation.cjs');

function addSourceWorksheet(topic) {
  const out = path.join(__dirname, topic.slug);
  const sealPath = path.join(out, 'seal.json');
  const seal = JSON.parse(fs.readFileSync(sealPath, 'utf8'));
  const fields = ['users', 'visuals_per_refresh', 'refreshes_per_hour', 'source_calls_per_visual',
    'cache_hit_fraction', 'source_cpu_ms_per_call', 'analysis_cpu_seconds_per_hour'];
  for (const locale of ['zh-CN', 'en']) {
    const zh = locale === 'zh-CN';
    const labels = zh ? ['用户数（假设）', '每次刷新图表数', '每小时刷新次数',
      '每图表源调用系数（假设）', '结果缓存命中比例（0到1，假设）',
      '每次源调用CPU毫秒（假设）', '每小时分析可用CPU秒（假设）']
      : ['Users (assumed)', 'Visuals per refresh', 'Refreshes per hour',
        'Source calls per visual (assumed)', 'Result-cache hit fraction (0 to 1, assumed)',
        'Source CPU milliseconds per call (assumed)', 'Analysis CPU seconds/hour (assumed)'];
    const messages = zh ? {
      within: '在假设预算内；仍需DBA核实突发、连接与真实SLO',
      exceeds: '超出假设预算；复核后再选架构，不自动扩容或接生产',
      invalid: '输入无效；空白/未知不是零。',
      logical: '逻辑请求/h', calls: '模型源调用/h', cpu: '模型CPU秒/h', remaining: '假设余量秒/h'
    } : {
      within: 'Within assumed budget; DBA must still verify bursts, connections and actual SLOs',
      exceeds: 'Assumed budget exceeded; review before architecture or production changes',
      invalid: 'Invalid assumptions; blank or unknown is not zero.',
      logical: 'logical requests/h', calls: 'modeled source calls/h', cpu: 'modeled CPU seconds/h', remaining: 'assumed seconds/h remaining'
    };
    const section = `<section class="panel" id="source-budget"><h2>${zh ? '源压力假设工作表：不是实测或部署批准' : 'Source-pressure worksheet: not measurements or deployment approval'}</h2><p class="note">${zh ? '全部默认值为synthetic；图表请求不等于物理SQL。下方TCO用量独立填报，未自动换算运行日程。' : 'Every default is synthetic; visual requests are not physical SQL calls. TCO volume below is independent, without an assumed operating calendar.'}</p><div class="grid"><div>${fields.map((field, i) => `<label>${labels[i]} <input id="source-${field}" type="number" min="0" step="any"${field === 'cache_hit_fraction' ? ' max="1"' : ''} value="${topic.federation_example[field]}"></label>`).join('')}</div><div><p id="source-budget-result" class="result" aria-live="polite"></p><p>${zh ? '本表只做显式假设算术，不预测连接峰值、锁等待、IO、排队、P95或ERP可用性。未测输入须先保留未知，不能靠本表批准生产。' : 'This worksheet checks assumptions only. It predicts neither peak connections, locks, I/O, queues, P95 nor ERP availability. Unknown measurements and production approval remain separate.'}</p></div></div></section>`;
    const extra = `
(() => {
${SourceBudgetInputError.toString()}
${sourceBudget.toString()}
const fields=${JSON.stringify(fields)},messages=${JSON.stringify(messages)};
function updateSourceBudget(){
 const output=document.getElementById('source-budget-result');
 const input=Object.fromEntries(fields.map(field=>{const element=document.getElementById('source-'+field);return [field,element.value.trim()===''?NaN:Number(element.value)];}));
 try {
  const result=sourceBudget(input);
  const format=value=>value.toLocaleString('en-US',{maximumFractionDigits:2});
  output.dataset.state=result.state;
  output.dataset.cpuSeconds=String(result.modeled_source_cpu_seconds_per_hour);
  output.textContent=(result.state==='within_assumption_budget'?messages.within:messages.exceeds)+' · '+messages.logical+': '+format(result.modeled_logical_requests_per_hour)+' · '+messages.calls+': '+format(result.modeled_source_calls_per_hour)+' · '+messages.cpu+': '+format(result.modeled_source_cpu_seconds_per_hour)+' · '+messages.remaining+': '+format(result.remaining_assumed_cpu_seconds_per_hour);
 } catch(error) {
  if(!(error instanceof SourceBudgetInputError)) throw error;
  output.dataset.state='invalid';
  delete output.dataset.cpuSeconds;
  output.textContent=messages.invalid+' '+error.message;
 }
}
fields.forEach(field=>document.getElementById('source-'+field).addEventListener('input',updateSourceBudget));
updateSourceBudget();
})();`;
    const filename = `workbench.${locale}.html`;
    const file = path.join(out, filename);
    let html = fs.readFileSync(file, 'utf8');
    const original = html.match(/<script>([\s\S]*?)<\/script>/);
    if (!original) throw new Error('Expected the single self-contained workbench script');
    const script = original[1] + '\n' + extra;
    const digest = crypto.createHash('sha256').update(script).digest('base64');
    html = html.replace('<section class="panel">', () => section + '<section class="panel">')
      .replace(original[0], () => `<script>${script}</script>`)
      .replace(/script-src 'sha256-[^']+'/, `script-src 'sha256-${digest}'`);
    fs.writeFileSync(file, html);
    seal.files[filename] = crypto.createHash('sha256').update(html).digest('hex');
  }
  fs.writeFileSync(sealPath, JSON.stringify(seal, null, 2) + '\n');
}

const files = process.argv.slice(2);
if (!files.length) throw new Error('Pass current-shift topic JSON files');
for (const file of files) {
  const resolved = path.resolve(file);
  if (path.dirname(resolved) !== __dirname || !resolved.endsWith('.topic.json')) {
    throw new Error('Only this shift topic JSON files are accepted');
  }
  const topic = JSON.parse(fs.readFileSync(resolved, 'utf8'));
  if (!/^[a-z0-9-]+$/.test(topic.slug)) throw new Error('Unsafe current-shift topic slug');
  if (topic.verified_on !== '2026-12-22' && topic.verified_on !== '2026-12-23') {
    throw new Error('Current-shift public source verification date is required');
  }
  if (topic.order_example) {
    const out = path.join(__dirname, topic.slug);
    fs.mkdirSync(out, {recursive: true});
    fs.writeFileSync(path.join(out, 'order-grain-evidence.json'), JSON.stringify({
      provenance: 'synthetic', input: topic.order_example,
      result: auditFanout(topic.order_example),
      scope: 'Local integer arithmetic, not cloud SQL, causal attribution or accounting approval'
    }, null, 2) + '\n');
  }
  if (topic.reseed_example) {
    const out = path.join(__dirname, topic.slug);
    fs.mkdirSync(out, {recursive: true});
    fs.writeFileSync(path.join(out, 'reseed-evidence.json'), JSON.stringify({
      provenance: 'synthetic', input: topic.reseed_example,
      result: recoveryBudget(topic.reseed_example),
      scope: 'Constant-rate sequential planning only; not cloud throughput, WAL retention or a recovery SLA'
    }, null, 2) + '\n');
  }
  if (topic.territory_example) {
    const out = path.join(__dirname, topic.slug);
    fs.mkdirSync(out, {recursive: true});
    fs.writeFileSync(path.join(out, 'territory-evidence.json'), JSON.stringify({
      provenance: 'synthetic', input: topic.territory_example,
      results: topic.territory_example.queries.map(query => territoryAt(topic.territory_example.rows, query)),
      scope: 'Local selection from explicit version rows, not native CDC construction, SQL execution or historical access authorization'
    }, null, 2) + '\n');
  }
  if (topic.coverage_examples) {
    const out = path.join(__dirname, topic.slug);
    fs.mkdirSync(out, {recursive: true});
    fs.writeFileSync(path.join(out, 'coverage-evidence.json'), JSON.stringify({
      provenance: 'synthetic', inputs: topic.coverage_examples,
      results: topic.coverage_examples.map(resultCoverage),
      scope: 'Normalized declared metadata only; not a provider SDK, row-payload verification, query correctness or authorization'
    }, null, 2) + '\n');
  }
  if (topic.federation_example) {
    const out = path.join(__dirname, topic.slug);
    fs.mkdirSync(out, {recursive: true});
    const noCache = {...topic.federation_example, cache_hit_fraction: 0};
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', input: topic.federation_example, result: sourceBudget(topic.federation_example),
      no_cache: {input: noCache, result: sourceBudget(noCache)},
      scope: 'Assumed logical demand/source CPU arithmetic only; no queries, physical-call observations or ERP SLO prediction'
    }, null, 2) + '\n');
  }
  if (topic.fx_examples) {
    const out = path.join(__dirname, topic.slug);
    fs.mkdirSync(out, {recursive: true});
    fs.writeFileSync(path.join(out, 'summary.json'), JSON.stringify({
      provenance: 'synthetic', independently_reproduced: false,
      cases: topic.fx_examples.map(example => ({
        label: example.label, input: example.input, result: translateAssignedRates(example.input)
      })),
      scope: 'Explicit assigned-rate arithmetic; no market feed, date/policy selection, ledger posting or accounting approval'
    }, null, 2) + '\n');
  }
  renderTopic(resolved, __dirname);
  if (topic.federation_example) addSourceWorksheet(topic);
  if (topic.federation_example || topic.fx_examples) {
    const out = path.join(__dirname, topic.slug);
    const sealPath = path.join(out, 'seal.json');
    const seal = JSON.parse(fs.readFileSync(sealPath, 'utf8'));
    seal.files['summary.json'] = crypto.createHash('sha256')
      .update(fs.readFileSync(path.join(out, 'summary.json'))).digest('hex');
    fs.writeFileSync(sealPath, JSON.stringify(seal, null, 2) + '\n');
  }
}
buildIndex(__dirname);
for (const [file, label] of [
  ['index.html', '完整最新双语归档（GitHub main）；本站为静态学习快照'],
  ['index.en.html', 'Full latest bilingual archive on GitHub main; this page is a static study snapshot']
]) {
  const index = path.join(__dirname, file);
  const link = `<p class="note"><a href="https://github.com/turbo998/data-lab/tree/main/docs/enterprise-data-ai-20261222">${label}</a></p>`;
  fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('</nav>', `</nav>${link}`));
}
