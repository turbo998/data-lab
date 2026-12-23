'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {FinancialNumberInputError, normalizeFinancialNumber} = require('./financial-number.cjs');
const fixtures = require('./finance-number-presentation.fixtures.json');
const first = fixtures.cases[0];

test('declared conventions and scales normalize exact synthetic values without native or posting claims', () => {
  for (const item of fixtures.cases) {
    const result = normalizeFinancialNumber(item.input);
    assert.equal(result.normalized_amount, item.expected_amount, item.id);
    assert.equal(result.state, item.expected_amount === null ? 'needs_review' : 'presentation_normalized_for_review', item.id);
    assert.equal(result.financial_context_verified, false);
    assert.equal(result.native_target_fit_verified, false);
    assert.equal(result.posting_authorized, false);
  }
});

test('identical text is ambiguous without its declared convention, regardless of currency', () => {
  const en = normalizeFinancialNumber(fixtures.cases[2].input);
  const de = normalizeFinancialNumber(fixtures.cases[3].input);
  assert.notEqual(en.normalized_amount, de.normalized_amount);
  assert.equal(en.declared_currency, de.declared_currency);
  assert.equal(normalizeFinancialNumber(fixtures.cases[4].input).normalized_amount, null);
});

test('negative signs, zero and small scaled values retain exact decimal meaning', () => {
  assert.equal(normalizeFinancialNumber({...first.input, raw_value: '-0.00'}).normalized_amount, '0');
  assert.equal(normalizeFinancialNumber({...first.input, raw_value: '-1,234.56', scale_unit: 'thousands'}).normalized_amount, '-1234560');
  assert.equal(normalizeFinancialNumber({...first.input, raw_value: '0.000001', scale_unit: 'millions'}).normalized_amount, '1');
});

test('unsupported syntax and precision require review instead of permissive cleanup or rounding', () => {
  for (const raw_value of ['(1,234.56)', '$1,234.56', '1e3', ' 1234.56', '1.2345678', '01.2']) {
    assert.equal(normalizeFinancialNumber({...first.input, raw_value}).state, 'needs_review', raw_value);
  }
});

test('unknown metadata and absent values do not become zero or implicitly convert currency', () => {
  for (const patch of [{raw_value: null}, {convention: 'unknown'}, {scale_unit: null},
    {currency: '$'}, {schema_version: 'financial-number/v2'}]) {
    assert.equal(normalizeFinancialNumber({...first.input, ...patch}).normalized_amount, null);
  }
});

test('coercible numeric values, extra fields and invalid provenance shapes fail explicitly', () => {
  assert.throws(() => normalizeFinancialNumber({...first.input, raw_value: 1234.56}), FinancialNumberInputError);
  assert.throws(() => normalizeFinancialNumber({...first.input, auto_post: true}), FinancialNumberInputError);
  assert.throws(() => normalizeFinancialNumber({...first.input, source_revision: ''}), FinancialNumberInputError);
});

test('finance worksheet CSP covers normalized script bytes in both languages', () => {
  for (const locale of ['zh-CN', 'en']) {
    const html = fs.readFileSync(path.join(__dirname, 'finance-number-presentation',
      `workbench.${locale}.html`), 'utf8');
    const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\r\n?/g, '\n');
    const digest = crypto.createHash('sha256').update(script).digest('base64');
    assert.ok(html.includes(`script-src 'sha256-${digest}'`), locale);
  }
});
