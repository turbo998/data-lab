const test = require('node:test');
const assert = require('node:assert/strict');
const {resumeBilling} = require('./resume-billing.cjs');
const example = {resume_count: 30, seconds_per_resume: 20, minimum_seconds: 60, milli_credits_per_hour: 1000, complete: true};

test('independent resumes use each supplied minimum, not summed query duration', () => {
  assert.equal(resumeBilling(example).billable_seconds, 1800);
  assert.equal(resumeBilling(example).platform_credits, 0.5);
  assert.equal(resumeBilling({...example, minimum_seconds: 3600, milli_credits_per_hour: 600}).platform_credits, 18);
  assert.equal(resumeBilling({...example, seconds_per_resume: 61}).billable_seconds, 1830);
  assert.equal(resumeBilling(example).usd, null);
  assert.equal(resumeBilling(example).business_action_authorized, false);
});

test('unknown or incomplete scopes HOLD while explicitly complete no-activity can be known zero', () => {
  for (const field of ['resume_count', 'seconds_per_resume', 'minimum_seconds', 'milli_credits_per_hour']) {
    const result = resumeBilling({...example, [field]: null});
    assert.equal(result.state, 'hold');
    assert.equal(result.platform_credits, null);
  }
  assert.equal(resumeBilling({...example, complete: false}).platform_credits, null);
  assert.equal(resumeBilling({...example, resume_count: 0}).platform_credits, 0);
});

test('missing, invalid and overflowing resume assumptions fail explicitly', () => {
  for (const resume_count of [-1, 1.5, '', Infinity, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => resumeBilling({...example, resume_count}));
  }
  assert.throws(() => resumeBilling({...example, complete: null}));
  const missing = {...example};
  delete missing.minimum_seconds;
  assert.throws(() => resumeBilling(missing), /Missing/);
});
