function experimentReview(input) {
  if (!input || typeof input.complete !== 'boolean' || typeof input.mature !== 'boolean') {
    throw new Error('Experiment declarations require explicit complete/mature booleans');
  }
  let unknown = false;
  const arms = {};
  for (const name of ['control', 'treatment']) {
    const arm = input[name];
    if (!arm || !Object.hasOwn(arm, 'eligible') || !Object.hasOwn(arm, 'converted')) {
      throw new Error('Each arm requires eligible and converted counts');
    }
    for (const field of ['eligible', 'converted']) {
      if (arm[field] !== null && (!Number.isSafeInteger(arm[field]) || arm[field] < 0)) {
        throw new Error('Arm counts must be nonnegative safe integers or explicit unknown null');
      }
      if (arm[field] === null) unknown = true;
    }
    if (arm.eligible !== null && arm.converted !== null && arm.converted > arm.eligible) {
      throw new Error('Converted experimental units cannot exceed eligible units');
    }
    arms[name] = {eligible: arm.eligible, converted: arm.converted};
  }
  const reviewable = input.complete && input.mature && !unknown && arms.control.eligible > 0 && arms.treatment.eligible > 0;
  const controlRate = reviewable ? arms.control.converted / arms.control.eligible : null;
  const treatmentRate = reviewable ? arms.treatment.converted / arms.treatment.eligible : null;
  const differenceNumerator = reviewable
    ? BigInt(arms.treatment.converted) * BigInt(arms.control.eligible) - BigInt(arms.control.converted) * BigInt(arms.treatment.eligible)
    : null;
  return {
    state: reviewable ? 'descriptive-only' : 'hold', arms,
    control_fraction: controlRate, treatment_fraction: treatmentRate,
    difference_percentage_points: reviewable ? Number(differenceNumerator) / Number(BigInt(arms.control.eligible) * BigInt(arms.treatment.eligible)) * 100 : null,
    relative_difference: reviewable && controlRate > 0 ? Number(differenceNumerator) / Number(BigInt(arms.control.converted) * BigInt(arms.treatment.eligible)) : null,
    causal_effect_verified: false, experiment_winner: null, marketing_action_authorized: false
  };
}
module.exports = {experimentReview};
