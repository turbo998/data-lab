const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const {refundReview} = require('./refund-review.cjs');
const {inspectionReview} = require('./inspection-review.cjs');
const {experimentReview} = require('./experiment-review.cjs');
const {mrrCohortReview} = require('./mrr-cohort-review.cjs');
const {batchManifestReview} = require('./batch-manifest-review.cjs');
const {grantUnionReview} = require('./grant-union-review.cjs');
const {assertUniqueTopicSlug} = require('./render.cjs');
const {reviewInventory} = require('../enterprise-data-ai-20261225/inventory-review.cjs');
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');

test('cross-shift slugs are rejected before shared FAQ paths can be overwritten', () => {
  const historicalFaq = path.join(__dirname, '..', 'healthcare-commercial-data-governance-selection-faq.md');
  const before = fs.readFileSync(historicalFaq);
  assert.throws(() => assertUniqueTopicSlug('healthcare-commercial-data-governance'), /already archived in enterprise-data-ai-20261225/);
  assertUniqueTopicSlug('healthcare-procurement-controls');
  assert.deepEqual(fs.readFileSync(historicalFaq), before);
});

test('current-shift topics preserve bilingual guides, seven architecture cards, offline scripts and exact seals', () => {
  const topics = fs.readdirSync(__dirname).filter(name => name.endsWith('.topic.json'));
  assert.ok(topics.length > 0);
  for (const name of topics) {
    const topic = JSON.parse(fs.readFileSync(path.join(__dirname, name)));
    assert.ok(['2026-12-26', '2026-12-27'].includes(topic.verified_on));
    const directory = path.join(__dirname, topic.slug);
    const report = JSON.parse(fs.readFileSync(path.join(directory, 'report.json')));
    assert.equal(report.provenance, 'synthetic');
    assert.equal(report.cloud_benchmark_executed, false);
    if (topic.slug === 'saas-data-product-exit-sharing') {
      assert.equal(report.migration.transition, 56000);
      assert.equal(report.migration.payback_months, 28);
      assert.equal(report.migration.old_horizon, 288000);
      assert.equal(report.migration.new_horizon, 296000);
    }
    assert.ok(report.latency.every(row => row.primary_ms === null && row.baseline_ms === null));
    const seal = JSON.parse(fs.readFileSync(path.join(directory, 'seal.json')));
    for (const [file, digest] of Object.entries(seal.files)) assert.equal(hash(fs.readFileSync(path.join(directory, file))), digest);
    for (const locale of ['zh-CN', 'en']) {
      const guide = fs.readFileSync(path.join(__dirname, '..', `${topic.slug}-selection-faq${locale === 'en' ? '.en' : ''}.md`), 'utf8');
      assert.equal((guide.match(/^## /gm) || []).length, 6);
      assert.equal((guide.match(/```mermaid/g) || []).length, 3);
      const cards = fs.readFileSync(path.join(directory, `cards.${locale}.html`), 'utf8');
      assert.equal((cards.match(/<article class="card"/g) || []).length, 7);
      assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
      assert.doesNotMatch(cards, /<script\b/);
      const html = fs.readFileSync(path.join(directory, `workbench.${locale}.html`), 'utf8');
      assert.doesNotMatch(html, /C:\\Users\\|session-state|<iframe\b|<form\b/);
      const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
      assert.doesNotMatch(script, /\r|\bfetch\(|XMLHttpRequest|document\.cookie/);
      assert.ok(html.includes(`script-src 'sha256-${crypto.createHash('sha256').update(script).digest('base64')}'`));
      const elements = Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1], {
        value: '', textContent: '', dataset: {}, addEventListener(event, callback) {this[event] = callback;}
      }]));
      for (const match of html.matchAll(/<input\b[^>]*>/g)) {
        const id = match[0].match(/\bid="([^"]+)"/)?.[1];
        if (id) elements[id].value = match[0].match(/\bvalue="([^"]*)"/)?.[1] || '';
      }
      elements.priority.value = '0';
      vm.runInNewContext(script, {URLSearchParams, Intl,
        window: {location: {search: '?scoutTheme=light'}, matchMedia: () => ({matches: true})},
        document: {documentElement: {setAttribute(key, value) {elements.theme = value;}},
          getElementById: id => elements[id],
          querySelectorAll: selector => Object.entries(elements)
            .filter(([id]) => selector.includes('quote-') ? id.startsWith('quote-') : id !== 'theme')
            .map(([, element]) => element)}
      });
      assert.equal(elements.theme, 'light');
      for (let index = 0; index < 5; index++) assert.equal(elements[`quote-${index}-result`].dataset.state, 'unknown');
      if (topic.refund_cases) {
        const expected = refundReview(topic.refund_cases[0].input);
        assert.equal(elements['refund-result'].dataset.state, expected.state);
        assert.ok(elements['refund-result'].textContent.includes('"difference_cents":2000'));
        elements['refund-case'].value = '1';
        elements['refund-case'].change();
        assert.equal(elements['refund-result'].dataset.state, 'hold');
        assert.ok(elements['refund-result'].textContent.includes('"settled_cents":null'));
        const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json')));
        assert.deepEqual(summary.cases.map(item => item.result), topic.refund_cases.map(item => refundReview(item.input)));
      }
      if (topic.inspection_cases) {
        assert.equal(elements['inspection-result'].dataset.state, 'review-ready-with-pending');
        assert.ok(elements['inspection-result'].textContent.includes('"finalized_pass_fraction":0.75'));
        assert.ok(elements['inspection-result'].textContent.includes('"completion_fraction":0.8'));
        elements['inspection-case'].value = '1';
        elements['inspection-case'].change();
        assert.equal(elements['inspection-result'].dataset.state, 'hold');
        assert.ok(elements['inspection-result'].textContent.includes('"completion_fraction":null'));
        const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json')));
        assert.deepEqual(summary.cases.map(item => item.result), topic.inspection_cases.map(item => inspectionReview(item.input)));
      }
      if (topic.experiment_cases) {
        assert.equal(elements['experiment-result'].dataset.state, 'descriptive-only');
        assert.ok(elements['experiment-result'].textContent.includes('"control_fraction":0.05'));
        assert.ok(elements['experiment-result'].textContent.includes('"treatment_fraction":0.06'));
        assert.ok(elements['experiment-result'].textContent.includes('"causal_effect_verified":false'));
        elements['experiment-case'].value = '1';
        elements['experiment-case'].change();
        assert.equal(elements['experiment-result'].dataset.state, 'hold');
        assert.ok(elements['experiment-result'].textContent.includes('"difference_percentage_points":null'));
        const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json')));
        assert.deepEqual(summary.cases.map(item => item.result), topic.experiment_cases.map(item => experimentReview(item.input)));
      }
      if (topic.mrr_cases) {
        assert.equal(elements['mrr-result'].dataset.state, 'descriptive-only');
        assert.ok(elements['mrr-result'].textContent.includes('"nrr_fraction":1.1'));
        assert.ok(elements['mrr-result'].textContent.includes('"grr_fraction":0.8'));
        elements['mrr-case'].value = '1';
        elements['mrr-case'].change();
        assert.equal(elements['mrr-result'].dataset.state, 'hold');
        assert.ok(elements['mrr-result'].textContent.includes('"opening_mrr_cents":null'));
        const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json')));
        assert.deepEqual(summary.cases.map(item => item.result), topic.mrr_cases.map(item => mrrCohortReview(item.input)));
      }
      if (topic.batch_cases) {
        assert.equal(elements['batch-result'].dataset.state, 'hold');
        assert.ok(elements['batch-result'].textContent.includes('"expected_count":5'));
        assert.ok(elements['batch-result'].textContent.includes('"returned_count":4'));
        assert.ok(elements['batch-result'].textContent.includes('"missing_ids":["e"]'));
        elements['batch-case'].value = '1';
        elements['batch-case'].change();
        assert.equal(elements['batch-result'].dataset.state, 'review-ready');
        assert.ok(elements['batch-result'].textContent.includes('"publish_authorized":false'));
        const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json')));
        assert.deepEqual(summary.cases.map(item => item.result), topic.batch_cases.map(item => batchManifestReview(item.input)));
      }
      if (topic.grant_cases) {
        assert.equal(elements['grant-result'].dataset.state, 'review-required');
        assert.ok(elements['grant-result'].textContent.includes('"declared_union_count":3'));
        assert.ok(elements['grant-result'].textContent.includes('"out_of_scope_ids":["c"]'));
        elements['grant-case'].value = '1';
        elements['grant-case'].change();
        assert.equal(elements['grant-result'].dataset.state, 'hold');
        assert.ok(elements['grant-result'].textContent.includes('"declared_union_count":null'));
        const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json')));
        assert.deepEqual(summary.cases.map(item => item.result), topic.grant_cases.map(item => grantUnionReview(item.input)));
      }
      if (topic.inventory_cases) {
        assert.equal(elements['inventory-result'].dataset.state, 'analysis-ready');
        assert.ok(elements['inventory-result'].textContent.includes('"available_units":60'));
        elements['inventory-case'].value = '1';
        elements['inventory-case'].change();
        assert.equal(elements['inventory-result'].dataset.state, 'hold');
        assert.ok(elements['inventory-result'].textContent.includes('"business_write_authorized":false'));
        const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json')));
        assert.deepEqual(summary.cases.map(item => item.result), topic.inventory_cases.map(item => reviewInventory(item.input)));
      }
      const svg = fs.readFileSync(path.join(directory, `architecture.${locale}.svg`), 'utf8');
      assert.ok(svg.includes('CONTROL PLANE') && svg.includes('DATA PLANE'));
      assert.equal((svg.match(/<image /g) || []).length, 1);
      if (topic.primary_icon === 'azure-ai-search') {
        assert.ok(svg.includes('Azure AI Search official icon'));
        const bytes = Buffer.from(svg.match(/data:image\/svg\+xml;base64,([^"]+)/)[1], 'base64');
        assert.equal(hash(bytes), 'f7af1213ce089236593835cb5564d6d3f01358cba6488fe562aa8bbc8adc3b38');
      }
    }
  }
});
