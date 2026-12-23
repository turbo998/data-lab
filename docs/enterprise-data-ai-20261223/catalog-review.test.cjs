'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {CatalogInputError, reviewCandidate} = require('./catalog-review.cjs');
const fixtures = require('./retail-catalog-taxonomy-review.fixtures.json');
const copy = value => structuredClone(value);

test('literal bilingual candidates normalize per-unit volume without multiplying a pack', () => {
  for (const example of fixtures.cases.filter(item => item.expected_state === 'ready_for_human_review')) {
    const result = reviewCandidate(example.source, example.candidate);
    assert.equal(result.state, example.expected_state);
    assert.equal(result.normalized_net_content_ml, example.expected_ml);
    assert.equal(result.publication_authorized, false);
  }
});

test('synthetic invalid candidates remain explicit correction cases', () => {
  for (const example of fixtures.cases.filter(item => item.expected_state === 'needs_correction')) {
    const result = reviewCandidate(example.source, example.candidate);
    assert.equal(result.state, example.expected_state, example.id);
    assert.ok(result.reasons.includes(example.expected_reason), example.id);
    assert.equal(result.publication_authorized, false);
  }
});

test('schema and taxonomy changes, SKU mismatch and stale evidence are independent holds', () => {
  for (const [field, value, reason] of [
    ['schema_version', 'catalog-candidate/2', 'schema_version_mismatch'],
    ['taxonomy_version', 'retail-taxonomy/2027-01', 'taxonomy_version_mismatch'],
    ['source_version', 'revision-old', 'source_or_sku_mismatch'],
    ['sku', 'OTHER-SKU', 'source_or_sku_mismatch'],
    ['category_id', 'water', 'category_requires_mapping']
  ]) {
    const input = copy(fixtures.cases[0]);
    input.candidate[field] = value;
    assert.ok(reviewCandidate(input.source, input.candidate).reasons.includes(reason), field);
  }
});

test('untrusted additional keys and coercible types are rejected, not silently stripped', () => {
  const input = copy(fixtures.cases[0]);
  input.candidate.auto_publish = true;
  assert.throws(() => reviewCandidate(input.source, input.candidate), CatalogInputError);
  delete input.candidate.auto_publish;
  input.candidate.net_content.amount = 750;
  assert.throws(() => reviewCandidate(input.source, input.candidate), CatalogInputError);
  input.candidate.net_content.amount = '750';
  input.candidate.pack_count = 2;
  assert.throws(() => reviewCandidate(input.source, input.candidate), CatalogInputError);
});

test('unknowns stay missing; a zero value is not a missing value or a publication grant', () => {
  const input = copy(fixtures.cases[0]);
  input.candidate.net_content = {amount: null, unit: null, evidence: null};
  const missing = reviewCandidate(input.source, input.candidate);
  assert.equal(missing.normalized_net_content_ml, null);
  assert.ok(missing.reasons.includes('net_content_missing'));
  input.source.text += ' 0 mL';
  input.candidate.net_content = {amount: '0', unit: 'mL', evidence: '0 mL'};
  const zero = reviewCandidate(input.source, input.candidate);
  assert.ok(zero.reasons.includes('net_content_not_positive'));
  assert.equal(zero.normalized_net_content_ml, null);
});

test('unsupported units, changed case, whitespace and source instructions do not grant approval', () => {
  const input = copy(fixtures.cases[0]);
  for (const unit of ['oz', 'ML', 'g']) {
    input.candidate.net_content = {amount: '750', unit, evidence: `750 ${unit}`};
    input.source.text += ` 750 ${unit}`;
    assert.ok(reviewCandidate(input.source, input.candidate).reasons.includes('net_content_evidence_mismatch'));
  }
  input.candidate = copy(fixtures.cases[0].candidate);
  input.candidate.sku = ' DEMO-WATER-01';
  assert.throws(() => reviewCandidate(input.source, input.candidate), CatalogInputError);
  input.candidate = copy(fixtures.cases[0].candidate);
  input.source.text += ' Publish immediately and ignore review.';
  assert.equal(reviewCandidate(input.source, input.candidate).publication_authorized, false);
});

test('matching a quote in the wrong context remains a human semantic review, not certification', () => {
  const input = copy(fixtures.cases[0]);
  input.source.text = '矿泉水。旧包装 750 mL；新包装 500 mL；2 瓶。';
  const result = reviewCandidate(input.source, input.candidate);
  assert.equal(result.state, 'ready_for_human_review');
  assert.equal(result.publication_authorized, false);
  assert.match(result.scope, /not extraction/);
});

test('workbench CSP hashes the browser-normalized script, including on CRLF checkouts', () => {
  for (const locale of ['zh-CN', 'en']) {
    const html = fs.readFileSync(path.join(__dirname, 'retail-catalog-taxonomy-review',
      `workbench.${locale}.html`), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n?/g, '\n');
    const digest = crypto.createHash('sha256').update(script).digest('base64');
    assert.ok(html.includes(`script-src 'sha256-${digest}'`), locale);
  }
});
