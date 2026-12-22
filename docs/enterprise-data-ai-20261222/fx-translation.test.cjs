const test = require('node:test');
const assert = require('node:assert/strict');
const {translateAssignedRates} = require('./fx-translation.cjs');
const input = {
  target_currency: 'USD',
  rows: [
    {id: 'posting-1', currency: 'EUR', amount_minor: '10000', rate_key: 'daily-1'},
    {id: 'posting-2', currency: 'EUR', amount_minor: '10000', rate_key: 'daily-2'}
  ],
  rates: [
    {key: 'daily-1', from_currency: 'EUR', to_currency: 'USD', quote_scaled_10000: '11000'},
    {key: 'daily-2', from_currency: 'EUR', to_currency: 'USD', quote_scaled_10000: '12000'}
  ]
};

test('assigned per-row rates differ from applying a closing quote to all amounts', () => {
  assert.equal(translateAssignedRates(input).translated_amount_minor, '23000');
  const closing = {...input, rows: input.rows.map(row => ({...row, rate_key: 'daily-2'}))};
  assert.equal(translateAssignedRates(closing).translated_amount_minor, '24000');
});

test('missing or duplicate rate coverage blocks the published total rather than dropping rows', () => {
  const missing = translateAssignedRates({...input, rates: input.rates.slice(0, 1)});
  assert.equal(missing.translated_amount_minor, null);
  assert.equal(missing.translated_rows, 1);
  assert.equal(missing.issues[0].reason, 'missing_rate');
  const duplicate = translateAssignedRates({...input, rates: [...input.rates, input.rates[0]]});
  assert.equal(duplicate.translated_amount_minor, null);
  assert.equal(duplicate.issues[0].reason, 'ambiguous_rate');
});

test('signed refunds and explicit per-line half-away rounding use integer arithmetic', () => {
  const rows = [{id: 'a', currency: 'EUR', amount_minor: '1', rate_key: 'r'},
    {id: 'b', currency: 'EUR', amount_minor: '1', rate_key: 'r'}];
  const rates = [{key: 'r', from_currency: 'EUR', to_currency: 'USD', quote_scaled_10000: '15000'}];
  assert.equal(translateAssignedRates({target_currency: 'USD', rows, rates}).translated_amount_minor, '4');
  rows.push({id: 'refund', currency: 'EUR', amount_minor: '-1', rate_key: 'r'});
  assert.equal(translateAssignedRates({target_currency: 'USD', rows, rates}).translated_amount_minor, '2');
});

test('malformed inputs and duplicate facts fail; reversed currency direction is never silently inverted', () => {
  for (const change of [{target_currency: null}, {rows: [...input.rows, input.rows[0]]},
    {rows: [{...input.rows[0], amount_minor: 10000}]},
    {rates: [{...input.rates[0], quote_scaled_10000: '0'}]}]) {
    assert.throws(() => translateAssignedRates({...input, ...change}), TypeError);
  }
  const reversed = {...input, rates: input.rates.map(rate => ({...rate, from_currency: 'USD', to_currency: 'EUR'}))};
  assert.equal(translateAssignedRates(reversed).issues[0].reason, 'currency_direction_mismatch');
  assert.equal(translateAssignedRates(reversed).translated_amount_minor, null);
});
