const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const os = require('node:os');
const {execFileSync} = require('node:child_process');
const {costScenario,breakEven,reconcileLedger,buildReport,publicPricingMarkdown} = require('./render.cjs');
const model = {a_fixed:800,b_fixed:2000,a_unit:0.06,b_unit:0.03,volumes:[10000,40000,100000]};

test('the original renderer CLI still renders supplied topic files in its own dated directory', () => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(),'data-ai-render-cli-'));
  try {
    const root = path.join(temporary,'docs','enterprise-data-ai-20261220');
    fs.mkdirSync(path.join(root,'assets'),{recursive:true});
    for (const filename of ['render.cjs','retail-governed-data-agents.topic.json',path.join('assets','fabric.svg'),path.join('assets','NOTICE.md')]) {
      fs.copyFileSync(path.join(__dirname,filename),path.join(root,filename));
    }
    execFileSync(process.execPath,[path.join(root,'render.cjs'),path.join(root,'retail-governed-data-agents.topic.json')],{timeout:30000});
    assert.ok(fs.existsSync(path.join(root,'retail-governed-data-agents','seal.json')));
    assert.ok(fs.existsSync(path.join(root,'..','retail-governed-data-agents-selection-faq.en.md')));
    assert.ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('2026-12-20'));
  } finally {
    fs.rmSync(temporary,{recursive:true,force:true});
  }
});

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

test('synthetic reconciliation preserves refunds, unpriced records and unclassified residuals', () => {
  const ledger=reconcileLedger({currency:'USD',invoice_cents:100000,rows:[
    {id:'a-charge',tenant_id:'tenant-a',amount_cents:50000},
    {id:'a-adjustment',tenant_id:'tenant-a',amount_cents:-10000},
    {id:'b-charge',tenant_id:'tenant-b',amount_cents:35000},
    {id:'unmapped-charge',tenant_id:null,amount_cents:5000},
    {id:'unpriced',tenant_id:'tenant-b',amount_cents:null}
  ]});
  assert.deepEqual(ledger.tenants,{'tenant-a':400,'tenant-b':350});
  assert.equal(ledger.assigned_usd,750);
  assert.equal(ledger.residual_usd,250);
  assert.equal(ledger.known_unmapped_usd,50);
  assert.equal(ledger.unpriced_rows,1);
  assert.equal(ledger.unmapped_rows,1);
  assert.equal(ledger.rows.at(-1).amount_usd,null);
  assert.equal(ledger.status,'review');
});

test('known zero is priced, overassignment needs review and malformed ledger rows fail explicitly', () => {
  const row={id:'one',tenant_id:'tenant-a',amount_cents:0};
  const example={currency:'USD',invoice_cents:0,rows:[row]};
  const zero=reconcileLedger(example);
  assert.equal(zero.unpriced_rows,0);
  assert.equal(zero.status,'reconciled');
  const over=reconcileLedger({...example,rows:[{...row,amount_cents:100}]});
  assert.equal(over.residual_usd,-1);
  assert.equal(over.status,'review');
  assert.throws(()=>reconcileLedger({...example,rows:[row,row]}),/unique/);
  assert.throws(()=>reconcileLedger({...example,rows:[{id:'missing',tenant_id:'tenant-a'}]}),/explicit unpriced null/);
  assert.throws(()=>reconcileLedger({...example,rows:[{...row,amount_cents:1e308}]}),/safe integer/);
});

test('public query example applies free quota and migration includes overlap cost', () => {
  const topic={slug:'economics',verified_on:'2026-12-21',cost:model,sources:[],pricing_facts:[{price:null}],priced_examples:[{usage:0.5,free_units:1,rate:6.25},{usage:500,free_units:1,rate:6.25}],migration:{one_time:60000,old_monthly:18000,new_monthly:15000,overlap_months:2,horizon_months:12}};
  const report=buildReport(topic);
  assert.equal(report.pricing_facts[0].price,null);
  assert.deepEqual(report.priced_examples.map(row=>row.total_usd),[0,3118.75]);
  assert.equal(report.migration.payback_months,32);
  assert.equal(report.migration.old_horizon,216000);
  assert.equal(report.migration.new_horizon,276000);
  const preciseRate=buildReport({...topic,pricing_facts:[{platform:'example',meter:'final rate',price:0.234,unit:'USD / CU-hour',region:'example',conditions:'representation test',source_id:'test'}]});
  assert.ok(publicPricingMarkdown(preciseRate,'en').includes('0.234 USD / CU-hour'),'Published unit rates must not be rounded to two decimal places');
  const noPayback=buildReport({...topic,pricing_facts:[],migration:{...topic.migration,new_monthly:19000}});
  assert.equal(noPayback.migration.payback_months,null);
  assert.ok(publicPricingMarkdown(noPayback,'en').includes('**No positive payback**'));
  assert.ok(publicPricingMarkdown(noPayback,'zh').includes('**无正回本期**'));
  assert.ok(!publicPricingMarkdown(noPayback,'en').includes('pending / 未实测'));
  assert.throws(()=>buildReport({...topic,priced_examples:[{usage:1,free_units:1,rate:null}]}),/verified finite/);
});

test('migration horizons render without requiring or inventing public price observations', () => {
  const topic={slug:'migration-only',verified_on:'2026-12-22',cost:model,sources:[],migration:{one_time:100,old_monthly:100,new_monthly:50,overlap_months:2,horizon_months:12}};
  const report=buildReport(topic);
  assert.equal(report.migration.transition,300);
  assert.equal(report.migration.payback_months,6);
  assert.equal(report.migration.old_horizon,1200);
  assert.equal(report.migration.new_horizon,900);
  assert.ok(publicPricingMarkdown(report,'en').includes('**6 months**'));
  assert.ok(publicPricingMarkdown(report,'zh').includes('**6 个月**'));
  assert.ok(!publicPricingMarkdown(report,'en').includes('Public rate observations'));
  assert.equal(buildReport({...topic,migration:{...topic.migration,new_monthly:100}}).migration.payback_months,null);
  assert.throws(()=>buildReport({...topic,migration:null}),/Migration assumptions/);
});

test('all built topics have bilingual six-section FAQs, valid CSP hashes, seven cards and sealed files', () => {
  const roots=fs.readdirSync(path.dirname(__dirname),{withFileTypes:true}).filter(entry=>entry.isDirectory() && /^enterprise-data-ai-\d{8}$/.test(entry.name)).map(entry=>path.join(path.dirname(__dirname),entry.name));
  const topicFiles=roots.flatMap(root=>fs.readdirSync(root).filter(filename=>filename.endsWith('.topic.json')).map(filename=>({root,filename})));
  assert.ok(topicFiles.length>0,'No topics generated');
  for (const {root,filename} of topicFiles) {
    const topic=JSON.parse(fs.readFileSync(path.join(root,filename),'utf8'));
    const dir=path.join(root,topic.slug);
    const report=JSON.parse(fs.readFileSync(path.join(dir,'report.json'),'utf8'));
    assert.deepEqual(report,buildReport(topic));
    for (const lang of ['zh-CN','en']) {
      const md=fs.readFileSync(path.join(root,'..',`${topic.slug}-selection-faq${lang==='en'?'.en':''}.md`),'utf8');
      assert.ok(md.includes(`${path.basename(root)}/${topic.slug}/workbench.${lang}.html`),'FAQ assets must refer to the correct shift');
      assert.equal((md.match(/^## /gm)||[]).length,6);
      assert.equal((md.match(/```mermaid/g)||[]).length,3);
      assert.ok(md.includes('- [ ]'));
      const svg=fs.readFileSync(path.join(dir,`architecture.${lang}.svg`),'utf8');
      const canvasHeight=Number(svg.match(/<svg\b[^>]*\bheight="(\d+)"/)[1]);
      const rectangles=Array.from(svg.matchAll(/<rect\b[^>]*\by="(\d+)"[^>]*\bheight="(\d+)"/g),match=>({y:Number(match[1]),height:Number(match[2])}));
      assert.ok(rectangles.every(rect=>rect.y+rect.height<=canvasHeight),'Architecture comparison rows must fit the SVG canvas');
      const cards=fs.readFileSync(path.join(dir,`cards.${lang}.html`),'utf8');
      assert.deepEqual(Array.from(cards.matchAll(/<article class="card" data-card="(\d+)">/g),match=>Number(match[1])),[1,2,3,4,5,6,7]);
      assert.ok(!cards.includes('<script'));
      assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
      const encodedContract=cards.match(/<pre class="code">([\s\S]*?)<\/pre>/)[1];
      const decodedContract=encodedContract.replace(/&(quot|amp|lt|gt|#39);/g,match=>({'&quot;':'"','&amp;':'&','&lt;':'<','&gt;':'>','&#39;':"'"}[match]));
      const contract=JSON.parse(decodedContract);
      assert.equal(contract.topic,topic.slug);
      assert.equal(contract.latency_ms,null);
      assert.equal(contract.evidence.length,2);
      const html=fs.readFileSync(path.join(dir,`workbench.${lang}.html`),'utf8');
      const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
      const digest=crypto.createHash('sha256').update(js).digest('base64');
      assert.ok(html.includes(`script-src 'sha256-${digest}'`));
      assert.ok(!html.match(/(?:fetch\(|XMLHttpRequest|https?:\/\/[^"']+\.(?:js|css))/));
      assert.ok(html.includes("input.value.trim()===''?NaN"));
      const ids = [...new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g),match=>match[1]))];
      const elements = Object.fromEntries(ids.map(id => [id,{value:'',textContent:'',dataset:{},addEventListener(){}}]));
      const controls = [];
      for (const match of html.matchAll(/<(input|select)\b[^>]*>/g)) {
        const id=match[0].match(/\bid="([^"]+)"/)?.[1];
        if (!id) continue;
        controls.push(id);
        elements[id].value=match[0].match(/\bvalue="([^"]*)"/)?.[1] ?? '';
      }
      elements.priority.value='0';
      const context = vm.createContext({URLSearchParams,window:{location:{search:''},matchMedia:()=>({matches:false})},document:{documentElement:{setAttribute(){}},getElementById:id=>elements[id],querySelectorAll:()=>controls.map(id=>elements[id])}});
      vm.runInContext(js,context);
      const expected=costScenario(topic.cost,topic.cost.volumes[1]);
      assert.ok(elements['cost-result'].textContent.includes(`A: $${expected.a.toFixed(2)} / B: $${expected.b.toFixed(2)}`));
      elements.volume.value='';
      elements.priority.value='1';
      vm.runInContext('render()',context);
      assert.equal(elements['cost-result'].textContent,topic[lang === 'en' ? 'en' : 'zh'].invalid);
      assert.equal(elements.recommendation.textContent,topic[lang === 'en' ? 'en' : 'zh'].rules[1],'Selection must still update when budget input is invalid');
      elements.volume.value='1e308';
      elements.a_unit.value='1e308';
      vm.runInContext('render()',context);
      assert.equal(elements['cost-result'].textContent,topic[lang === 'en' ? 'en' : 'zh'].invalid);
    }
    const seal=JSON.parse(fs.readFileSync(path.join(dir,'seal.json'),'utf8'));
    assert.ok(!Object.hasOwn(seal.files,'seal.json'),'A seal cannot recursively hash itself');
    for(const [filename,digest] of Object.entries(seal.files)) {
      assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,filename))).digest('hex'),digest);
    }
  }
});
