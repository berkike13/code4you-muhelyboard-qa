const fs = require('node:fs');
const path = require('node:path');
const sequence = require('./sequence.json');
const stage = process.argv[2];
const files = stage === 'L04' ? sequence.source : sequence.stages[stage];
if (!files) throw new Error('Unknown lesson');
for (const [name, content] of Object.entries(files)) {
  const target = path.join('lesson-project', name);
  fs.mkdirSync(path.dirname(target), {recursive: true});
  fs.writeFileSync(target, content);
}
console.log(stage + ': ' + Object.keys(files).length + ' lesson files applied');
