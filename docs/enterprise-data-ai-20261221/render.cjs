const fs = require('node:fs');
const path = require('node:path');
const {renderTopic,buildIndex} = require('../enterprise-data-ai-20261220/render.cjs');
const {closeAt} = require('./close-reconciliation.cjs');
const {pageCoverage} = require('./document-page-coverage.cjs');
const {promotionGate} = require('./release-promotion-gate.cjs');
const {featuresAt} = require('./point-in-time-features.cjs');
const {assembleGenieResponse} = require('./genie-response-events.cjs');

const files = process.argv.slice(2);
if (!files.length) throw new Error('Pass one or more current-shift topic JSON files');
for (const file of files) {
  const topic = JSON.parse(fs.readFileSync(file,'utf8'));
  if (!/^[a-z0-9-]+$/.test(topic.slug)) throw new Error('Unsafe topic slug');
  if (topic.close_example) {
    const out = path.join(__dirname,topic.slug);
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'reconciliation.json'),JSON.stringify(closeAt(topic.close_example),null,2)+'\n');
  }
  if (topic.page_example) {
    const out = path.join(__dirname,topic.slug);
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'page-coverage.json'),JSON.stringify(pageCoverage(topic.page_example),null,2)+'\n');
  }
  if (topic.release_example) {
    const out = path.join(__dirname,topic.slug);
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'release-gate.json'),JSON.stringify(promotionGate(topic.release_example),null,2)+'\n');
  }
  if (topic.feature_example) {
    const out = path.join(__dirname,topic.slug);
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'feature-evidence.json'),JSON.stringify({provenance:'synthetic',input:topic.feature_example,result:featuresAt(topic.feature_example)},null,2)+'\n');
  }
  if (topic.stream_example) {
    const out = path.join(__dirname,topic.slug);
    fs.mkdirSync(out,{recursive:true});
    fs.writeFileSync(path.join(out,'stream-evidence.json'),JSON.stringify({provenance:'synthetic',input:topic.stream_example,result:assembleGenieResponse(topic.stream_example.events)},null,2)+'\n');
  }
  renderTopic(file,__dirname);
}
buildIndex(__dirname);
