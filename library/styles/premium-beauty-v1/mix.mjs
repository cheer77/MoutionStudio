import {execFileSync} from 'node:child_process';
export function mix(root,cwd,fx,cfg,length){
const args=['-v','error','-i','speech.wav'];
const graph=fx.map(({file,db,at,trim},i)=>{
 args.push('-i',root+'/library/sounds/'+file);
 return '['+(i+1)+':a]aresample=48000,atrim=start='+trim+',asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo,highpass=f=180,lowpass=f=6400,afade=in:d=0.022,volume='+db+'dB,adelay='+Math.round(at*48000)+'S:all=1[s'+i+']'
});
if(fx.length){
graph.push(fx.map((_,i)=>'[s'+i+']').join('')+'amix=inputs='+fx.length+':normalize=0,apad=whole_len='+length+',atrim=end_sample='+length+',afade=out:st='+Math.max(0,length/48000-.5)+':d=0.5[bed]');
graph.push('[0:a]asplit[voice][control];[control]apad=pad_dur=1[side];[bed][side]sidechaincompress=threshold='+cfg.duck+':ratio=2:attack=6:release=185:link=maximum,apad=whole_len='+length+',atrim=end_sample='+length+'[duck];[duck]asplit[effects][fx];[voice][fx]amix=inputs=2:duration=first:normalize=0,alimiter=limit='+cfg.limit+':latency=true:level=false[a]');
}else graph.push('[0:a]alimiter=limit='+cfg.limit+':latency=true:level=false[a]');
execFileSync('ffmpeg',[...args,'-filter_complex',graph.join(';'),'-map','[a]','-c:a','pcm_s24le','mix.wav',...(fx.length?['-map','[effects]','-c:a','pcm_s24le','effects.wav']:[])],{stdio:'inherit',cwd});

}
