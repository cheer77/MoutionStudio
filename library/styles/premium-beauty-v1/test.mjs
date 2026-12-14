// Local integration fixture. Only geometry and tone, no project media.
import {execFileSync as run} from 'node:child_process';
import fs from 'node:fs';
import {root} from '../../../tools/browser.mjs';
import assert from 'node:assert/strict';
const cli=import.meta.dirname+'/studio.mjs';
const tmp=fs.mkdtempSync(root+'/.cache/pb-test-');
const id=tmp.split('/').pop(),dir=tmp+'/fixture',file=root+'/results/'+id+'.mov';
const output=id+'.mp4';
const command=mode=>run(process.execPath,[cli,mode,dir],{stdio:'inherit'});
command('init');
const read=f=>JSON.parse(fs.readFileSync(dir+'/'+f+'.json'));
const write=(f,data)=>fs.writeFileSync(dir+'/'+f+'.json',JSON.stringify(data));
const s=read('style');
s.palette.ink='#102953';s.fonts.display='Arial';s.motion.intensity=.35;
s.durationFrames={hook:18,portrait:15,product:16,split:19,hero:32};
s.audio.effects=false;s.render.grade=false;s.render.preset='ultrafast';
write('style',s);
assert(!fs.existsSync(file)&&!fs.existsSync(root+'/results/'+output));
run('ffmpeg',['-v','error','-n','-f','lavfi','-i','color=c=gray:size=360x640:rate=30:d=4','-f','lavfi','-i','sine=frequency=450:duration=4:sample_rate=48000','-c:a','pcm_s16le','-c:v','libx264',file]);
for(const [id,w,h] of [['a',84,190],['b',140,140]]){
 run('ffmpeg',['-v','error','-f','lavfi','-i','color=c=0x7890bf:s='+w+'x'+h+',format=rgba,pad=240:240:20:20:color=black@0','-frames:v','1',dir+'/src/'+id+'.png']);
}
const p=read('project');
p.source=file;p.output=output;p.brand='QA';p.title='Aa';
p.scenes=[{kind:'hook',src:0,pair:['a','b'],copy:['1','A','a','b']},
 {kind:'portrait',src:18,lines:[[0,'A B',1]]},
 {kind:'product',src:33,item:'a',track:[[1,280,560,0,45,95],[12,340,540,.12,50,100]]},
 {kind:'split',src:49,pair:['b','a'],copy:['B','A']},
 {kind:'hero',src:68,items:['a','b']}];
write('project',p);
command('render');
const work=dir+'/work/'+fs.readdirSync(dir+'/work')[0];
assert.equal(JSON.parse(fs.readFileSync(work+'/export.json')).v.nb_frames,'100');
assert.deepEqual(JSON.parse(fs.readFileSync(work+'/sfx.json')),[]);
fs.unlinkSync(file);fs.unlinkSync(root+'/results/'+output);
console.log('PASS',work);
