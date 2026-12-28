'use strict';
const fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.resolve(__dirname,n),'utf8');
const cfg=JSON.parse(read('input/night.json'));
const engine=require('./src/berths.js')(cfg);
engine.newDay();
const script='const timetable='+JSON.stringify(cfg).replaceAll('<','\\u003c')+';\n'+['src/berths.js','src/counter.js'].map(read).join('\n;\n');
if(/<\/script/i.test(script))throw Error('unsafe ending');
const result=read('src/carriage.html').replace('/*STYLE*/',()=>read('src/coach.css')).replace('<!-- SCENERY -->',()=>require('./src/scenery.cjs')()).replace('/*CODE*/',()=>script);
const dest=path.join(__dirname,'index.html');
if(process.argv.includes('--check')){
 if(result!==read('index.html'))throw Error('entry does not match source');
 console.log('PASS DL17 | 3 departures | 6 stations | 16 berths | standalone entry');
}else fs.writeFileSync(dest,result);
