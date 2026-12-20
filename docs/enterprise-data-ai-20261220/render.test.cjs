const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {costScenario,breakEven,buildReport} = require('./render.cjs');
const model = {a_fixed:800,b_fixed:2000,a_unit:0.06,b_unit:0.03,volumes:[10000,40000,100000]};

test('synthetic crossover preserves both costs and invalid inputs are explicit', () => {
  assert.equal(breakEven(model),40000);
  assert.deepEqual(costScenario(model,40000),{volume:40000,a:3200,b:3200});
  assert.equal(breakEven({...model,b_unit:0.06}),null);
  assert.equal(breakEven({...model,b_fixed:200}),null);
  assert.throws(()=>costScenario(model,NaN),/finite/);
  assert.throws(()=>costScenario(model,-1),/nonnegative/);
  assert.throws(()=>costScenario({...model,a_unit:1e308},1e308),/numeric range/);
});

test('report does not turn missing performance into measured zero', () => {
  const report=buildReport({slug:'sample',verified_on:'2026-12-20',cost:model,sources:[]});
  assert.equal(report.cloud_benchmark_executed,false);
  assert.equal(report.provenance,'synthetic');
  assert.ok(report.latency.every(row=>row.primary_ms===null && row.baseline_ms===null && row.repetitions===0));
  assert.deepEqual(report.sensitivity.map(row=>row.a),[2600,3200,3800]);
});

test('all built topics have bilingual six-section FAQs, valid CSP hashes, seven cards and sealed files', () => {
  const topicFiles=fs.readdirSync(__dirname).filter(filename=>filename.endsWith('.topic.json'));
  assert.ok(topicFiles.length>0,'No topics generated');
  for (const file of topicFiles) {
    const topic=JSON.parse(fs.readFileSync(path.join(__dirname,file),'utf8'));
    const dir=path.join(__dirname,topic.slug);
    const report=JSON.parse(fs.readFileSync(path.join(dir,'report.json'),'utf8'));
    assert.deepEqual(report,buildReport(topic));
    for (const lang of ['zh-CN','en']) {
      const md=fs.readFileSync(path.join(__dirname,'..',`${topic.slug}-selection-faq${lang==='en'?'.en':''}.md`),'utf8');
      assert.equal((md.match(/^## /gm)||[]).length,6);
      assert.equal((md.match(/```mermaid/g)||[]).length,3);
      assert.ok(md.includes('- [ ]'));
      const cards=fs.readFileSync(path.join(dir,`cards.${lang}.html`),'utf8');
      assert.equal((cards.match(/data-card="/g)||[]).length,7);
      assert.ok(!cards.includes('<script'));
      assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
      const html=fs.readFileSync(path.join(dir,`workbench.${lang}.html`),'utf8');
      const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
      const digest=crypto.createHash('sha256').update(js).digest('base64');
      assert.ok(html.includes(`script-src 'sha256-${digest}'`));
      assert.ok(!html.match(/(?:fetch\(|XMLHttpRequest|https?:\/\/[^"']+\.(?:js|css))/));
      assert.ok(html.includes("input.value.trim()===''?NaN"));
    }
    const seal=JSON.parse(fs.readFileSync(path.join(dir,'seal.json'),'utf8'));
    assert.ok(!Object.hasOwn(seal.files,'seal.json'),'A seal cannot recursively hash itself');
    for(const [filename,digest] of Object.entries(seal.files)) {
      assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,filename))).digest('hex'),digest);
    }
  }
});
