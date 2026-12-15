import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
const lib=import.meta.dirname, base=path.resolve(lib,'../premium-beauty-v1')
const root=path.resolve(lib,'../../..'),[mode,id]=process.argv.slice(2)
assert(['prepare','check','render'].includes(mode)&&/^projects\/[a-zA-Z0-9_-]+$/.test(id))
const dir=path.resolve(root,id)
assert.equal(fs.realpathSync(dir),dir)
const read=f=>fs.readFileSync(f,'utf8')
const project=JSON.parse(read(dir+'/project.json')), S=JSON.parse(read(dir+'/style.json'))
const opt=project.beauty
assert(opt && S.version==='1.0','Set project.beauty for the optional kit')
const bounded=(n,l,h)=>{assert(Number.isFinite(n)&&n>=l&&n<=h);return n}
const out=fs.mkdtempSync(dir+'/.beauty-')
const save=(f,s)=>fs.writeFileSync(out+'/'+f,s)
function patch(file,changes){
 let s=read(base+'/'+file)
 for(const [a,b] of changes){
  assert(s.split(a).length===2,'Unexpected template '+file+': '+a)
  s=s.replace(a,()=>b)
 }
 save(file,s)
}
let at=0
for(const c of project.scenes){
 let n=c.n??S.durationFrames[c.kind]
 if(c.endBeat!=null){
  const {bpm,origin=0}=opt.grid
  const stop=Math.round(bounded(origin,0,300)+bounded(c.endBeat,0,5000)*1800/bounded(bpm,40,240))
  const delta=stop-at-n
  assert(Math.abs(delta)<=6&&n+delta>0,'Choose a closer beat')
  assert(delta>=0||c.voiceFrames<=n+delta,'Do not trim speech to fit the grid')
  c.voiceFrames??=n
  c.n=n+=delta
 }
 if(c.reveal)assert(project.products[c.reveal.key]&&c.reveal.subtitle)
 if(c.macro){
  const m=c.macro
  assert(c.kind==='portrait'&&Number.isInteger(m.frame)&&m.frame>=0)
  bounded(m.x,1,719);bounded(m.top,0,1900);bounded(m.height,1,1920)
  bounded(m.bottom,1,1280);bounded(m.scale,1.5,4);bounded(m.push,0,.4)
  assert(Math.min(m.x,720-m.x)*m.scale>=540&&m.bottom*m.scale>=m.height)
 }
 if(c.beat){
  const {bpm,origin=0}=opt.grid
  const p=1800/bounded(bpm,40,240),anchor=bounded(origin,0,300)
  for(const beat of c.beat){
   const f=Math.round(anchor+beat[0]*p)-at
   assert(f>=0&&f<n,'Beat outside scene')
   ;(c.cues??=[]).push([f/n,...beat.slice(1)])
  }
 }
 at+=n
}
const G=opt.grade
let grade=''
if(G)grade=',eq=brightness='+bounded(G.lift,-.06,.06)+':gamma='+bounded(G.gamma,.9,1.18)+':contrast='+bounded(G.contrast,.9,1.15)+':saturation='+bounded(G.saturation,.8,1.2)+',colorbalance=rm='+bounded(G.warmth,-.035,.035)+':bm='+(-G.warmth*.7)+',unsharp=5:5:0.22:3:3:0'
const music=opt.music
if(music){
 assert(/^src\/[\w.-]+\.wav$/.test(music.file))
 assert(fs.realpathSync(dir+'/'+music.file)===dir+'/'+music.file)
 bounded(music.gain,0,1.5)
}
save('resolved.json',JSON.stringify(project,null,2))
for(const f of ['voice.py','sync.py'])save(f,read(base+'/'+f))
patch('index.html',[['../../animations/','../../../library/animations/']])
save('index.html',read(out+'/index.html').replaceAll('../../fonts/','../../../library/fonts/'))
patch('studio.mjs',[
 ["read(dir+'/project.json')","read(base+'/resolved.json')"],
 ['const grade=render.grade?', 'const grade='+JSON.stringify(grade)+' || (render.grade?'],
 ["3:3:0':'';","3:3:0':'');"],
 [' const start=c.video',` if(c.macro){
  const start=c.macro.frame;
  ff(['-i',project.source,'-vf','fps=30,trim=start_frame='+start+':end_frame='+(start+c.n)+',setpts=PTS-STARTPTS,scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,setsar=1'+grade,'-q:v','1','-start_number',String(c.at),'macro-%d.jpg']);
 }
 const start=c.video`],
 ['await page.evaluate(data=>window.paint(data),{i,url:',"const macroFile=cwd+'/macro-'+i+'.jpg';await page.evaluate(data=>window.paint(data),{i,second:fs.existsSync(macroFile)?uri(macroFile,'jpeg'):null,url:"]
])
patch('art.js',[
 ['async ({i,url})','async ({i,url,second})'],
 [' caption(c,f,k);',` if(c.reveal)reveal(c.reveal);
 if(c.macro)await macro(c.macro,second);
 if(c.light)rimLight(c.light);
 if(c.endCard)endCard(c.endCard);
 caption(c,f,k);`],
 ['if(phase<0||phase>=1)continue;', 'if(phase<0||phase>=1)continue;if(shot.silk){silk(phase);continue}'],
 ['text(txt,520,1582','text(txt,520,c.endCard?1418:1582'],
 ['if(j===key)box','if(j===key&&c.animated){const q=ease((i-off-1)/10);box(x-9,31,(widths[j]+18)*q,3,1,rose)}\n if(j===key)box'],
 ['box(x-9,31','box(x-9,40'],
 ['text(w,x+widths[j]/2,3+12*M*(1-s)','text(w,x+widths[j]/2,3+(c.animated?24:12)*M*(1-s)']
])
fs.appendFileSync(out+'/art.js','\n'+read(lib+'/layers.js'))
patch('mix.mjs',music?[
 ['if(fx.length){',`args.push('-i',import.meta.dirname+'/../${music.file}');
 graph.push('['+(fx.length+1)+':a]aresample=48000,aformat=channel_layouts=stereo,volume=${music.gain}[music]');{`],
 ["join('')+'amix=inputs='+fx.length","join('')+'[music]amix=inputs='+(fx.length+1)"],
 ['ratio=2:attack=6:release=185','ratio=2.6:attack=4:release=320'],
 ["}else graph.push('[0:a]alimiter=limit='+cfg.limit+':latency=true:level=false[a]');","}"],
 ["...(fx.length?['-map','[effects]','-c:a','pcm_s24le','effects.wav']:[])","'-map','[effects]','-c:a','pcm_s24le','effects.wav'"]
]:[])
for(const f of ['studio.mjs','art.js','mix.mjs'])execFileSync(process.execPath,['--check',out+'/'+f])
console.log('Prepared',out,at,'frames')
if(mode!=='prepare')execFileSync(process.execPath,[out+'/studio.mjs',mode,dir],{stdio:'inherit'})
