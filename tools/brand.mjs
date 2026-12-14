import {launch,root} from './browser.mjs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const [dir=root+'/library/brand-template',out='brand-card.png',name,handle,topic]=process.argv.slice(2);
const url=pathToFileURL(path.resolve(dir,'preview.html'));
for(const [k,v] of Object.entries({name,handle,topic})) if(v) url.searchParams.set(k,v);
const b=await launch();
try{
 const p=await b.newPage({offline:true,viewport:{width:1080,height:1920}});
 await p.goto(url.href);
 await p.evaluate(async()=>{await document.fonts.ready});
 fs.writeFileSync(out,await p.screenshot(),{flag:'wx'});
}finally{await b.close()}
