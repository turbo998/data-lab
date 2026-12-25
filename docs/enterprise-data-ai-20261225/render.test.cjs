const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const {quoteTco, fields, formatUsdCents} = require('./cost-model.cjs');
const {cohortRetention} = require('./cohort-retention.cjs');
const {resumeBilling} = require('./resume-billing.cjs');
const {recoveryReview} = require('./recovery-review.cjs');
const {deliveryMetrics} = require('./delivery-metrics.cjs');

const complete = () => Object.fromEntries([
  ...fields.map(field => [field, '0.01']),
  ['horizon', '12'], ['overlap', '2'], ['migration', '0.03'], ['old_monthly', '0.02']
]);

test('quotation TCO includes exact cents, one-off migration and old-platform overlap only once', () => {
  assert.deepEqual(quoteTco(complete()), {monthly_cents: 7, migration_cents: 3, overlap_cents: 4, total_cents: 91});
  assert.equal(quoteTco({...complete(), overlap: '0'}).total_cents, 87);
});

test('unknown, negative, fractional-month and unsafe quotes cannot become zero or a ranking', () => {
  for (const compute of ['', '-1', 'NaN', 'Infinity', '1.001', '90071992547409.92']) {
    assert.throws(() => quoteTco({...complete(), compute}));
  }
  for (const horizon of ['0', '1.5', '121', '']) assert.throws(() => quoteTco({...complete(), horizon}));
  assert.throws(() => quoteTco({...complete(), overlap: '13'}), /exceed/);
  assert.throws(() => quoteTco({...complete(), compute: '90071992547409.91'}), /range/);
});

test('accepted large quotation totals retain their final cent in the displayed amount', () => {
  const input = {...complete(), horizon: '1', overlap: '0', migration: '0', old_monthly: '0'};
  for (const field of fields) input[field] = '0';
  input.compute = '90071992547409.91';
  const result = quoteTco(input);
  assert.equal(formatUsdCents(result.total_cents, 'en-US'), 'USD 90,071,992,547,409.91');
  assert.equal(formatUsdCents(result.total_cents, 'zh-CN'), 'USD 90,071,992,547,409.91');
  assert.equal(formatUsdCents(1, 'en-US'), 'USD 0.01');
});

test('current-shift assets preserve six-section bilingual guides, script hashes, sealed evidence and actual quote behavior', () => {
  const topics = fs.readdirSync(__dirname).filter(name => name.endsWith('.topic.json'));
  assert.ok(topics.length > 0);
  for (const name of topics) {
    const topic = JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8'));
    const directory = path.join(__dirname, topic.slug);
    const report = JSON.parse(fs.readFileSync(path.join(directory, 'report.json'), 'utf8'));
    assert.equal(report.cloud_benchmark_executed, false);
    assert.ok(report.latency.every(row => row.primary_ms === null && row.baseline_ms === null));
    if (topic.slug === 'five-platform-tco-migration') {
      assert.equal(report.migration.transition, 102000);
      assert.equal(report.migration.payback_months, 25.5);
      assert.equal(report.migration.old_horizon, 360000);
      assert.equal(report.migration.new_horizon, 390000);
      assert.equal(report.priced_examples[1].total_usd, 3118.75);
      assert.ok(report.pricing_facts.slice(1).every(fact => fact.price === null));
    }
    if (topic.cohort_cases) {
      const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json'), 'utf8'));
      assert.deepEqual(summary.cases.map(item => item.result), topic.cohort_cases.map(item => cohortRetention(item.input)));
      assert.equal(summary.cases[0].result.retention_fraction, 0.25);
      assert.equal(summary.cases[1].result.retention_fraction, 0.75);
    }
    if (topic.resume_cases) {
      const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json'), 'utf8'));
      assert.deepEqual(summary.cases.map(item => item.result), topic.resume_cases.map(item => resumeBilling(item.input)));
      assert.equal(summary.cases[0].result.platform_credits, 0.5);
      assert.equal(summary.cases[1].result.platform_credits, 18);
      assert.equal(summary.cases[2].result.platform_credits, null);
    }
    if (topic.recovery_cases) {
      const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json'), 'utf8'));
      assert.deepEqual(summary.cases.map(item => item.result), topic.recovery_cases.map(item => recoveryReview(item.input)));
      assert.equal(summary.cases[0].result.state, 'review-ready');
      assert.ok(summary.cases.slice(1).every(item => item.result.state === 'hold'));
      assert.ok(summary.cases.every(item => item.result.failover_authorized === false && item.result.measured_rto_minutes === null));
    }
    if (topic.delivery_cases) {
      const summary = JSON.parse(fs.readFileSync(path.join(directory, 'summary.json'), 'utf8'));
      assert.deepEqual(summary.cases.map(item => item.result), topic.delivery_cases.map(item => deliveryMetrics(item.input)));
      assert.equal(summary.cases[0].result.on_time_rate, 0.8);
      assert.equal(summary.cases[0].result.otif_rate, 0.6);
      assert.ok(summary.cases.slice(1).every(item => item.result.state === 'hold' && item.result.otif_rate === null));
    }
    if (topic.chargeback) {
      assert.equal(report.chargeback.invoice_usd, 100);
      assert.equal(report.chargeback.assigned_usd, 45);
      assert.equal(report.chargeback.residual_usd, 55);
      assert.equal(report.chargeback.known_unmapped_usd, 15);
      assert.equal(report.chargeback.unpriced_rows, 1);
      assert.equal(report.chargeback.tenants['tenant-a'], 25);
      assert.equal(report.chargeback.status, 'review');
    }
    for (const locale of ['zh-CN', 'en']) {
      const guide = fs.readFileSync(path.join(__dirname, '..', `${topic.slug}-selection-faq${locale === 'en' ? '.en' : ''}.md`), 'utf8');
      assert.equal((guide.match(/^## /gm) || []).length, 6);
      assert.equal((guide.match(/```mermaid/g) || []).length, 3);
      const cards = fs.readFileSync(path.join(directory, `cards.${locale}.html`), 'utf8');
      assert.equal((cards.match(/<article class="card"/g) || []).length, 7);
      assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
      assert.ok(!cards.includes('<script'));
      const svg = fs.readFileSync(path.join(directory, `architecture.${locale}.svg`), 'utf8');
      assert.ok(svg.includes('CONTROL PLANE'));
      assert.ok(svg.includes('DATA PLANE'));
      assert.equal((svg.match(/<image /g) || []).length, 1);
      if (topic.primary_icon === 'azure-ai-search') {
        assert.ok(svg.includes('Azure AI Search official icon'));
        const icon = Buffer.from(svg.match(/data:image\/svg\+xml;base64,([^"]+)/)[1], 'base64');
        assert.equal(crypto.createHash('sha256').update(icon).digest('hex'),
          'f7af1213ce089236593835cb5564d6d3f01358cba6488fe562aa8bbc8adc3b38');
      }
      const html = fs.readFileSync(path.join(directory, `workbench.${locale}.html`), 'utf8');
      const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
      for (const name of topic.quote_names || []) assert.ok(html.includes(`<h3>${name}</h3>`));
      assert.doesNotMatch(script, /\r/, 'CSP hashes must match browser-normalized script line endings');
      assert.ok(html.includes(`script-src 'sha256-${crypto.createHash('sha256').update(script).digest('base64')}'`));
      assert.doesNotMatch(script, /\bfetch\(|XMLHttpRequest|document\.cookie/);
      const elements = Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1], {
        value: '', textContent: '', dataset: {}, addEventListener(name, callback) {this[name] = callback;}
      }]));
      for (const match of html.matchAll(/<input\b[^>]*>/g)) {
        const id = match[0].match(/\bid="([^"]+)"/)?.[1];
        if (id) elements[id].value = match[0].match(/\bvalue="([^"]*)"/)?.[1] || '';
      }
      elements.priority.value = '0';
      const context = vm.createContext({
        URLSearchParams, Intl,
        window: {location: {search: '?scoutTheme=light'}, matchMedia: () => ({matches: true})},
        document: {
          documentElement: {setAttribute(name, value) {elements.theme = value;}},
          getElementById: id => elements[id],
          querySelectorAll: selector => Object.entries(elements)
            .filter(([id]) => selector.includes('quote-') ? id.startsWith('quote-') : id !== 'theme')
            .map(([, element]) => element)
        }
      });
      vm.runInContext(script, context);
      assert.equal(elements.theme, 'light', 'An explicit light theme overrides a dark OS preference');
      for (let index = 0; index < 5; index++) assert.equal(elements[`quote-${index}-result`].dataset.state, 'unknown');
      for (const [field, value] of Object.entries(complete())) {
        const id = field === 'horizon' || field === 'overlap' ? `quote-${field}` : `quote-0-${field}`;
        elements[id].value = value;
      }
      elements['quote-0-compute'].input();
      assert.equal(elements['quote-0-result'].dataset.state, 'calculated');
      assert.ok(elements['quote-0-result'].textContent.includes('0.91'));
      elements['quote-0-compute'].value = '';
      elements['quote-0-compute'].input();
      assert.equal(elements['quote-0-result'].dataset.state, 'unknown');
      if (topic.cohort_cases) {
        assert.ok(elements['cohort-result'].textContent.includes('"retention_fraction":0.25'));
        elements['cohort-case'].value = '1';
        elements['cohort-case'].change();
        assert.ok(elements['cohort-result'].textContent.includes('"retention_fraction":0.75'));
        elements['cohort-case'].value = '2';
        elements['cohort-case'].change();
        assert.equal(elements['cohort-result'].dataset.state, 'hold');
        assert.ok(elements['cohort-result'].textContent.includes('"retention_fraction":null'));
      }
      if (topic.resume_cases) {
        assert.ok(elements['resume-result'].textContent.includes('"platform_credits":0.5'));
        elements['resume-case'].value = '1';
        elements['resume-case'].change();
        assert.ok(elements['resume-result'].textContent.includes('"platform_credits":18'));
        elements['resume-case'].value = '2';
        elements['resume-case'].change();
        assert.equal(elements['resume-result'].dataset.state, 'hold');
        assert.ok(elements['resume-result'].textContent.includes('"platform_credits":null'));
      }
      if (topic.recovery_cases) {
        assert.equal(elements['recovery-result'].dataset.state, 'review-ready');
        elements['recovery-case'].value = '2';
        elements['recovery-case'].change();
        assert.equal(elements['recovery-result'].dataset.state, 'hold');
        assert.ok(elements['recovery-result'].textContent.includes('"failover_authorized":false'));
        elements['recovery-case'].value = '3';
        elements['recovery-case'].change();
        assert.ok(elements['recovery-result'].textContent.includes('"declared_lag_within_target":null'));
      }
      if (topic.delivery_cases) {
        assert.ok(elements['delivery-result'].textContent.includes('OTIF 60.0% (3/5)'));
        for (let index = 1; index < topic.delivery_cases.length; index++) {
          elements['delivery-case'].value = String(index);
          elements['delivery-case'].change();
          assert.equal(elements['delivery-result'].dataset.state, 'hold');
          assert.ok(elements['delivery-result'].textContent.includes('"otif_rate":null'));
        }
      }
    }
    const seal = JSON.parse(fs.readFileSync(path.join(directory, 'seal.json'), 'utf8'));
    for (const [file, digest] of Object.entries(seal.files)) {
      assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(directory, file))).digest('hex'), digest);
    }
  }
});
