const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../dist');
global.window = {};
for (const name of ['records','debut-records','nobel-records','culture-records','en-records','en-cinema']) {
  require(path.join(root, name + '.js'));
}
const normalize = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const previousEvidence = require('./prior-recognition.json');
const seen = new Set(), ledger = [];
for (const person of [...window.archiveRecords, ...window.debutRecords, ...window.nobelRecords, ...window.cultureRecords]) {
  const qid = person.qid || person.wikidata || '';
  const keys = [qid, ...[person.name,person.en].map(name=>'name:'+normalize(name)+'@'+person.birth)].filter(Boolean);
  if (keys.some(key=>seen.has(key))) continue;
  keys.forEach(key=>seen.add(key));
  const translation = window.englishRecords[person.id] || window.englishCinema[person.id];
  ledger.push({id:person.id,qid,name:person.name,en:person.en,age:person.age,year:person.year,
    title:person.title,titleEn:translation.title,url:person.sources[0].url,
    ...(previousEvidence[person.id] ? {earlier:previousEvidence[person.id]} : {})});
}
if (ledger.length !== 1663) throw Error('Unexpected previous collection size');
// Some later exhibits also move out of the gallery when an earlier career emerges.
const reviewNotes = require('./withdrawn-milestones.json').filter(row => row.record && row.reasonZh);
const additional = [];
for (const row of reviewNotes) {
  const record = row.record;
  const original = ledger.find(p => p.id === record.id || (record.qid && p.qid === record.qid) || p.en === record.en);
  const target = original || { ...record };
  target.withdrawal = { zh: row.reasonZh, en: row.reason, url: row.url, basis: row.basis || 'earlier-evidence' };
  if (!original) additional.push(target);
}
fs.writeFileSync(path.join(root, 'audit-ledger.js'), 'window.auditLedger=' + JSON.stringify(ledger) + ';\nwindow.additionalReviews=' + JSON.stringify(additional) + ';\n');
