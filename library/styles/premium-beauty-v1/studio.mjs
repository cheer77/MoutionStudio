import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {execFileSync,spawnSync,spawn} from 'node:child_process';
import {pipeline} from 'node:stream/promises';
import {once} from 'node:events';
import {launch,scene,root} from '../../../tools/browser.mjs';
import {mix} from './mix.mjs';

const base=import.meta.dirname;
const [mode,folder]=process.argv.slice(2);
assert(['init','check','render'].includes(mode)&&folder,'Use init|check|render projects/<id>');
const dir=path.resolve(folder);
const read=file=>JSON.parse(fs.readFileSync(file));
const write=(file,data)=>fs.writeFileSync(file,JSON.stringify(data,null,2));
if(mode==='init'){
 fs.mkdirSync(dir);
 for(const name of ['src','work','render'])fs.mkdirSync(path.join(dir,name));
 for(const name of ['style.json','project.json'])fs.copyFileSync(path.join(base,name),path.join(dir,name));
 console.log('Edit',dir+'/project.json');process.exit(0);
}
const project=read(dir+'/project.json'),style=read(dir+'/style.json');
const {audio,render,qa,motion}=style;
const {scenes,products={},output}=project;
const range=(v,min,max)=>assert(Number.isFinite(v)&&v>=min&&v<=max,'Invalid value '+v);
const frame=n=>Number.isSafeInteger(n)&&n>=0;
const str=v=>typeof v==='string'&&v.trim().length;
assert(style.version==='1.0'&&scenes.length&&/^[\p{L}\d_-][\p{L}\d_.-]*\.mp4$/u.test(output),'Invalid project or output');
const target=path.join(root,'results',output);
if(mode==='render')assert(!fs.existsSync(target),'Choose a new output name');
for(const v of Object.values(style.palette).flat())assert(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v),'Invalid color');
range(motion.intensity,0,1.5);range(motion.rise,.01,5);range(motion.sweep,.01,10);
range(motion.stagger,0,2);range(motion.captionFrames,1,60);range(motion.transitionFrames,0,60);
range(style.fonts.captionSize,24,72);range(style.fonts.weight,100,900);
range(audio.left,0,1);range(audio.limit,.0625,1);range(audio.duck,.001,1);
range(audio.target,-40,-6);range(audio.truePeak,-9,0);range(audio.gainDb,-90,20);
range(audio.highpass,20,500);range(audio.declick,1,100);range(audio.ratio,1,20);
range(audio.noise,0,5);range(audio.tail,0,1);
assert(audio.eq.length===3);for(const gain of audio.eq)range(gain,-15,15);
assert(typeof output==='string'&&typeof audio.effects==='boolean');
range(qa.minCaptionScale,.1,1);range(qa.maxTruePeak,-12,0);range(qa.loudnessTolerance,0,12);
range(render.jpeg,1,100);range(render.crf,0,51);range(render.bitrate,64,320);
project.source=path.resolve(dir,project.source);
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-of','json',file])).streams;
const streams=probe(project.source);
assert(streams.some(s=>s.codec_type==='video')&&streams.some(s=>s.codec_type==='audio'),'Source needs picture and speech');
const assets={};
const uri=(file,type)=>'data:image/'+type+';base64,'+fs.readFileSync(file,'base64');
for(const [id,file] of Object.entries(products)){
 assert(/^[a-zA-Z0-9_-]+$/.test(id)&&file.toLowerCase().endsWith('.png'));
 assets[id]=uri(path.resolve(dir,file),'png');
}
const catalog=read(root+'/library/sounds/catalog.json');
let total=0;
const fx=[],samples=new Set();
for(const c of scenes){
 const {kind,mask,lines=[]}=c;
 if(c.caption){
  const [x,y,w]=c.caption;
  range(w,1,1080);range(x,w/2,1080-w/2);range(y,62,1820);
 }
 assert(['portrait','hook','product','hero','split'].includes(kind),kind);
 c.at=total;c.n??=style.durationFrames[kind];c.voiceFrames??=c.n;
 assert(frame(c.src)&&frame(c.n)&&c.n>0&&frame(c.voiceFrames)&&c.voiceFrames<=c.n,'Frame range');
 total+=c.n;
 if(kind==='product'){
  assert(!mask||['round','arch','corner','full'].includes(mask));
  if(mask!=='full')assert(Object.hasOwn(assets,c.item),'Missing product '+c.item);
 }
 if(['hook','split'].includes(kind)){
  assert(c.copy.length===(kind==='hook'?4:2)&&c.copy.every(str)&&c.pair.length===2&&c.pair.every(k=>Object.hasOwn(assets,k)),'Invalid pair or copy');
 }
 if(kind==='hero'){
  assert(str(project.brand)&&str(project.title),'Brand and title required');
  const ids=c.layout?.map(row=>row[0])??c.items;
  assert(ids.length>0&&(c.layout||ids.length<=6)&&ids.every(k=>Object.hasOwn(assets,k)),'Hero items');
  if(c.layout)for(const [,x,y,w,r,front] of c.layout){
   range(x,0,1080);range(y,0,1920);range(w,1,1080);range(r,-Math.PI,Math.PI);assert(typeof front==='boolean');
  }
 }
 for(const rows of [lines,c.track??[]])rows.forEach(([off],j)=>{
  assert(frame(off)&&off<c.n&&(!j||off>rows[j-1][0]),'Check local offsets in scene '+c.at);
  samples.add(c.at+off);
 });
 for(const key of c.track??[])assert(key.length===6&&key.every(Number.isFinite));
 lines.forEach(([off,txt,key],j)=>{
  assert(typeof txt==='string'&&(key==null||frame(key)&&key<txt.trim().split(/\s+/).length),'Caption index');
  samples.add(c.at+Math.floor((off+(lines[j+1]?.[0]??c.n))/2));
 });
 for(const u of [0,.12,.5,.75,1])samples.add(c.at+Math.floor((c.n-1)*u));
 if(audio.effects)for(const [p,key,lead,db] of c.cues??audio.cues[mask]??audio.cues[kind]){
  range(p,0,.99999);range(lead,0,10);range(db,-100,0);
  const file=catalog.find(a=>a.file.endsWith('/'+key+'.mp3'))?.file;
  assert(file&&fs.existsSync(root+'/library/sounds/'+file),'Unknown sound '+key);
  const start=(c.at+c.n*p)/30-lead;
  fx.push({file,at:Math.max(0,start),trim:Math.max(0,-start),db:db+audio.gainDb});
 }
}
const job={style,project,total};
fs.mkdirSync(dir+'/work',{recursive:true});
const cwd=fs.mkdtempSync(dir+'/work/premium-');
const ff=args=>execFileSync('ffmpeg',['-v','error','-xerror',...args],{cwd,stdio:'inherit'});
write(cwd+'/job.json',job);write(cwd+'/sfx.json',fx);
console.log(cwd,total,'frames',fx.length,'cues');
execFileSync(root+'/.venv/bin/python',[base+'/voice.py'],{cwd,stdio:'inherit'});
mix(root,cwd,fx,audio,total*1600);
function measure(file){
 const r=spawnSync('ffmpeg',['-nostdin','-xerror','-i',file,'-af','loudnorm=print_format=json','-f','null','-'],{cwd,encoding:'utf8'});
 assert(r.status===0,r.stderr.slice(-500));
 const levels=JSON.parse(r.stderr.slice(r.stderr.lastIndexOf('{'),r.stderr.lastIndexOf('}')+1));
 console.log(file,levels.input_i,'LUFS',levels.input_tp,'dBTP');
 assert(+levels.input_tp<=qa.maxTruePeak&&Math.abs(+levels.input_i-audio.target)<=qa.loudnessTolerance,'Check mix levels');
 return levels;
}
write(cwd+'/levels.json',measure('mix.wav'));
const sync=file=>execFileSync(root+'/.venv/bin/python',[base+'/sync.py',file],{cwd,stdio:'inherit'});
sync('mix.wav');
const grade=render.grade?',eq=brightness=0.012:contrast=1.055:gamma=1.105:saturation=1.045,colorbalance=rm=0.012:bm=-0.009,unsharp=5:5:0.36:3:3:0':'';
for(const c of scenes.filter(c=>['portrait','product'].includes(c.kind))){
 const start=c.video??c.src;assert(frame(start));
 ff(['-i',project.source,'-vf','fps=30,trim=start_frame='+start+':end_frame='+(start+c.n)+',setpts=PTS-STARTPTS,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1'+grade,'-q:v','1','-start_number',String(c.at),'frame-%d.jpg']);
 assert(fs.existsSync(cwd+'/frame-'+(c.at+c.n-1)+'.jpg'),'Video outside source');
}
const browser=await launch();
try{
 const {page,seek}=await scene(browser,base);
 await page.evaluate(data=>window.build(data),{...job,images:assets});
 const cdp=await page.context().newCDPSession(page);
 async function capture(i){
  const file=cwd+'/frame-'+i+'.jpg';
  await page.evaluate(data=>window.paint(data),{i,url:fs.existsSync(file)?uri(file,'jpeg'):null});
  await seek(i/30);
  return Buffer.from((await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:render.jpeg})).data,'base64');
 }
 const review=[...samples].sort((a,b)=>a-b);
 write(cwd+'/frames.json',review);
 for(const [j,i] of review.entries())fs.writeFileSync(cwd+'/still-'+j+'.jpg',await capture(i));
 ff(['-start_number','0','-i','still-%d.jpg','-vf','scale=180:320,tile=5x5','-q:v','2','review-%02d.jpg']);
 if(mode==='render'){
  const enc=spawn('ffmpeg',['-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i','mix.wav','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset',render.preset,'-crf',String(render.crf),'-threads',String(render.threads),'-c:a','aac','-b:a',render.bitrate+'k','-ar','48000','-ac','2','-video_track_timescale','30','-movflags','+faststart','-n',target],{cwd,stdio:['pipe','inherit','inherit']});
  const done=once(enc,'close');
  async function* frames(){for(let i=0;i<total;i++)yield await capture(i)}
  await pipeline(frames(),enc.stdin);assert.equal((await done)[0],0);
  const [v,a]=probe(target);
  assert(v.width===1080&&v.height===1920&&v.avg_frame_rate==='30/1'&&+v.nb_frames===total&&v.pix_fmt==='yuv420p'&&v.codec_name==='h264');
  assert(a.codec_name==='aac'&&a.channels===2&&+a.sample_rate===48000&&Math.abs(a.duration-total/30)<.002&&Math.abs(v.duration-total/30)<.002&&a.start_time===v.start_time);
  write(cwd+'/export.json',{v,a,levels:measure(target)});
  sync(target);
 }
}finally{await browser.close()}
console.log('OK',mode==='render'?target:cwd);
