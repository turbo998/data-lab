const test = require('node:test');
const assert = require('node:assert/strict');
const {cohortRetention} = require('./cohort-retention.cjs');
const event = (id, player_id, relative_day) => ({id, player_id, relative_day, active: true});
const base = {
  cohort_ids: ['p1', 'p2', 'p3', 'p4'], target_day: 7, observed_through_day: 10,
  mode: 'exact-day', scope_complete: true,
  events: [event('e1', 'p1', 7), event('e1', 'p1', 7), event('e2', 'p2', 8),
    event('e3', 'p3', 9), event('outside', 'p5', 7)]
};
test('exact D7 and on-or-after D7 are different metrics on the same declared cohort', () => {
  assert.equal(cohortRetention(base).retention_fraction, 0.25);
  const rolling = cohortRetention({...base, mode: 'on-or-after'});
  assert.equal(rolling.retention_fraction, 0.75);
  assert.deepEqual(rolling.retained_players, ['p1', 'p2', 'p3']);
  assert.equal(rolling.business_actions_authorized, false);
});
test('empty, immature and incomplete cohorts never publish zero retention as a valid rate', () => {
  for (const input of [{...base, cohort_ids: []}, {...base, observed_through_day: 6},
    {...base, scope_complete: false}, {...base, scope_complete: null}]) {
    const result = cohortRetention(input);
    assert.equal(result.state, 'hold');
    assert.equal(result.retention_fraction, null);
  }
});
test('duplicate delivery is safe but conflicting event IDs and invalid relative days fail explicitly', () => {
  assert.equal(cohortRetention(base).retained_count, 1);
  assert.throws(() => cohortRetention({...base, events: [event('same', 'p1', 7), event('same', 'p2', 7)]}), /conflicting/);
  assert.throws(() => cohortRetention({...base, events: [event('bad', 'p1', 7.5)]}), /whole relative day/);
  assert.throws(() => cohortRetention({...base, cohort_ids: ['p1', 'p1']}), /unique/);
});
