function instant(value,name) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) throw new Error(`${name} requires an explicit UTC second timestamp`);
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed) || new Date(parsed).toISOString().replace('.000Z','Z') !== value) throw new Error(`${name} is not a valid UTC instant`);
  return parsed;
}

module.exports = {instant};
