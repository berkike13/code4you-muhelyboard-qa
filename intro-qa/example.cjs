const fs=require('node:fs'),path=require('node:path');
const examples=require('./examples.json');
const root=path.join('lesson-project');
const name=process.argv[2],file=process.argv[3];
const names=name.split('+');
if(names.some(n=>typeof examples[n]!=='string')) throw Error('Unknown example');
const target=path.join(root,file);
fs.mkdirSync(path.dirname(target),{recursive:true});
fs.writeFileSync(target,names.map(n=>examples[n]).join('\n'));
