const fs = require('node:fs');
const path = require('node:path');
const {renderTopic, buildIndex} = require('../enterprise-data-ai-20261220/render.cjs');
const {auditFanout} = require('./order-grain.cjs');
const {recoveryBudget} = require('./reseed-budget.cjs');
const {territoryAt} = require('./territory-history.cjs');
const {resultCoverage} = require('./result-coverage.cjs');

const files = process.argv.slice(2);
if (!files.length) throw new Error('Pass current-shift topic JSON files');
for (const file of files) {
  const resolved = path.resolve(file);
  if (path.dirname(resolved) !== __dirname || !resolved.endsWith('.topic.json')) {
    throw new Error('Only this shift topic JSON files are accepted');
  }
  const topic = JSON.parse(fs.readFileSync(resolved, 'utf8'));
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
  renderTopic(resolved, __dirname);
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
