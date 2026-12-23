'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {renderTopic} = require('../enterprise-data-ai-20261220/render.cjs');
const root = __dirname;
const slug = 'enterprise-data-agent-followup';
renderTopic(path.join(root, `${slug}.topic.json`), root);
const out = path.join(root, slug);
for (const locale of ['zh-CN', 'en']) {
  const file = path.join(out, `cards.${locale}.html`);
  const mobile = `@media(max-width:720px){.deck{width:100%;padding:12px}.card{width:100%;height:auto;min-height:0;padding:24px;overflow:visible}.card h1{font-size:30px}.card .grid,.card .three{grid-template-columns:1fr}.card .code{font-size:14px}.card th,.card td{padding:8px;font-size:13px}}`;
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('</style>', mobile + '</style>'));
}
fs.writeFileSync(path.join(out, 'seal.json'), JSON.stringify({
  files: Object.fromEntries(fs.readdirSync(out).filter(name => name !== 'seal.json').sort()
    .map(name => [name, crypto.createHash('sha256').update(fs.readFileSync(path.join(out, name))).digest('hex')]))
}, null, 2) + '\n');
