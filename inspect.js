const fs = require('node:fs');
const assess = require('./engine');
try {
  const path = process.argv[2];
  if (!path) throw Error('Usage: node inspect.js ledger.json');
  if (fs.statSync(path).size > 1000000) throw Error('File exceeds 1 MB.');
  const {summary,entries} = assess(JSON.parse(fs.readFileSync(path,'utf8')));
  console.log(summary);
  for (const {id,reasons} of entries) console.log(JSON.stringify(id) + ' — ' + (reasons.join(' · ') || 'healthy'));
} catch (err) {
  console.error('Import failed:', err.message);
  process.exitCode = 1;
}
