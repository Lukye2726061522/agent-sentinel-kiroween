const test = require('node:test');
const assert = require('node:assert/strict');
const assess = require('./engine');
const inspect = file => require('node:child_process').spawnSync(process.execPath,['inspect.js',file],{encoding:'utf8',cwd:__dirname});
test('empty ledger',()=>assert.equal(assess([]).count,0));
test('healthy CLI sample',()=>assert.match(inspect('healthy.json').stdout,/2 runs · 0 flagged · \$0.00/));
test('incident CLI sample',()=>assert.match(inspect('incident.json').stdout,/3 runs · 2 flagged · \$1.25/));
test('both reasons reported',()=>assert.deepEqual(assess(require('./incident.json')).entries[2].reasons,['run failed','exceeded budget by $1.25']));
test('missing file rejected',()=>assert.equal(inspect('missing.json').status,1));
for (const [label,value] of Object.entries({negative:{costCents:-1},fraction:{costCents:0.5},status:{status:'pending'},blank:{id:' '}})){
  test('reject '+label,()=>assert.throws(()=>assess([{id:'X',status:'ok',costCents:0,...value}]),/row 1/));
}
test('reject 1001 rows',()=>assert.throws(()=>assess(Array(1001)),/1000/));
