const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const {projectDeclaredOrders} = require('./order-replay.cjs');

test('the shift renderer seals replay evidence without leaking Node file operations into the route worksheet', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'data-ai-shift-render-'));
  try {
    const docs = path.join(temporary, 'docs');
    const root = path.join(docs, 'enterprise-data-ai-20261223');
    const shared = path.join(docs, 'enterprise-data-ai-20261220');
    fs.mkdirSync(path.join(root, 'assets'), {recursive: true});
    fs.mkdirSync(path.join(shared, 'assets'), {recursive: true});
    fs.copyFileSync(path.join(__dirname, 'assets', 'fabric-icon-provenance.json'),
      path.join(root, 'assets', 'fabric-icon-provenance.json'));
    const slugs = ['enterprise-data-ai-residency-inference-routing',
      'retail-order-correction-idempotent-ingestion'];
    for (const file of ['render.cjs', 'declared-route.cjs', 'order-replay.cjs', 'master-keys.cjs',
      ...slugs.map(slug => `${slug}.topic.json`)]) {
      fs.copyFileSync(path.join(__dirname, file), path.join(root, file));
    }
    for (const file of ['render.cjs', path.join('assets', 'fabric.svg'),
      path.join('assets', 'NOTICE.md')]) {
      fs.copyFileSync(path.join(__dirname, '..', 'enterprise-data-ai-20261220', file),
        path.join(shared, file));
    }
    execFileSync(process.execPath, [path.join(root, 'render.cjs'),
      ...slugs.map(slug => path.join(root, `${slug}.topic.json`))], {timeout: 30000});
    const topic = JSON.parse(fs.readFileSync(path.join(root, `${slugs[1]}.topic.json`), 'utf8'));
    const evidence = JSON.parse(fs.readFileSync(path.join(root, slugs[1], 'summary.json'), 'utf8'));
    assert.deepEqual(evidence.result, projectDeclaredOrders(topic.replay_example));
    const seal = JSON.parse(fs.readFileSync(path.join(root, slugs[1], 'seal.json'), 'utf8'));
    assert.ok(Object.hasOwn(seal.files, 'summary.json'));
    for (const locale of ['zh-CN', 'en']) {
      const html = fs.readFileSync(path.join(root, slugs[0], `workbench.${locale}.html`), 'utf8');
      const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
      assert.ok(script.includes('function updateRoute()'));
      assert.ok(!/\b(?:fs|path|topic)\./.test(script));
    }
  } finally {
    fs.rmSync(temporary, {recursive: true, force: true});
  }
});
