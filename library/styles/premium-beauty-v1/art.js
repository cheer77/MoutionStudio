const ctx=document.querySelector('canvas').getContext('2d',{alpha:false}),pi=Math.PI; 
let ink,rose,milk,pink,lav,style,project,P,M,D,c;
const tl=gsap.timeline({paused:true});window.__timelines={main:tl};
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>gsap.parseEase('power3.out')(clamp(x)),smooth=x=>gsap.parseEase('sine.inOut')(clamp(x)),pop=x=>gsap.parseEase('back.out(1.45)')(clamp(x));
let clips,t,frame;
function local(x,y,r,z,fn){ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(z,z);fn();ctx.restore()}
function box(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function text(str,x,y,size,color=ink,font='600',max=990){
 ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=font+' '+size+'px '+(font.includes('italic')||font==='normal'?style.fonts.display:style.fonts.sans);ctx.fillText(str,x,y,max)
}
function path(d,col,width=4,p=1){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=col;ctx.lineWidth=width;ctx.setLineDash([Math.max(.01,clamp(p)*800),2000]);ctx.stroke(new Path2D(d));ctx.restore()
}
function oval(x,y,w,h,c){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*pi);ctx.fillStyle=c;ctx.fill()}
function star(x,y,r,c=milk,rot=0){local(x,y,rot,r*(.87+.13*Math.cos(t*5+x)),()=>{ctx.fillStyle=c;ctx.fill(new Path2D('M0 -1Q.1 -.1 1 0Q.1 .1 0 1Q-.1 .1 -1 0Q-.1 -.1 0 -1'))})}
function bead(x,y,r,c){
 let g=ctx.createRadialGradient(x-.32*r,y-.45*r,0,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.28,milk);g.addColorStop(.8,c);g.addColorStop(1,'#ffffffaa');oval(x,y,r,r,g)
}
function paper(a,b){
 let g=ctx.createLinearGradient(0,0,640,1850);g.addColorStop(0,a);g.addColorStop(.55,milk);g.addColorStop(1,b);box(0,0,1080,1920,0,g)
}
function astro(x,y,r,night){
 local(x,y,0,r/100,()=>{
 if(night){
 const g=ctx.createLinearGradient(-90,-80,80,90);g.addColorStop(0,'#8e78ce');g.addColorStop(.48,'#bc9efa');g.addColorStop(1,'#7a5cb9');
 ctx.fillStyle=g;ctx.fill(new Path2D('M18 -94A98 98 0 1 0 95 33A86 86 0 0 1 18 -94Z'));
 star(63,-55,31,milk,t*.35);star(109,-4,12,'#9464b2')
 }else{
 for(let j=0;j<12;j++)local(0,0,j*pi/6+t*.36,1,()=>box(-5,-114,10,31,5,'#ee9353'));
 bead(0,0,67,'#ffb43c')
 }
 })
}
const assets=new Map(),bounds=new Map();
const buffer=document.createElement('canvas'),bc=buffer.getContext('2d');
function product(key,x,y,w,r=0,sweep=-1){
 if(w<1)return;
 const [sx,sy,sw,sh]=bounds.get(key);
 w=Math.min(w, (c.kind==='product'?397:c.kind==='hero'?760:386)*sw/sh);
 const h=w*sh/sw,im=assets.get(key);
 const W=Math.ceil(w*1.45),H=Math.ceil(h*1.45);
 buffer.width=W;buffer.height=H;
 bc.imageSmoothingQuality='high';bc.drawImage(im,sx,sy,sw,sh,0,0,W,H);
 if(M>0&&sweep>0&&sweep<1){
  const u=W*(sweep*2.35-.63);
  const g=bc.createLinearGradient(u,0,u+W*.46,W*.14);
  g.addColorStop(0,'#ffffff00');g.addColorStop(.46,'#ffffff50');g.addColorStop(.58,'#ffffff35');g.addColorStop(1,'#ffffff00');
  bc.globalAlpha=Math.min(1,M);bc.globalCompositeOperation='source-atop';bc.fillStyle=g;bc.fillRect(0,0,W,H);
 }
 local(x,y,r,1,()=>{
  ctx.shadowBlur=w*.095;ctx.shadowOffsetX=w*.031;ctx.shadowOffsetY=w*.065;ctx.shadowColor='#50213b38';
  ctx.drawImage(buffer,-w/2,-h/2,w,h);
 })
}
function bubble(x,y,r){
 local(x,y+M*.28*r*Math.sin(t*2+x),0,r,()=>{
  let g=ctx.createRadialGradient(-.12,-.14,.22,0,0,1);
  for(const [a,col] of [[0,'#ffffff08'],[.6,'#ffeaf325'],[.84,'#bd8fb73a'],[.95,'#ffffffa8'],[1,'#ffffff39']])g.addColorStop(a,col);
  oval(0,0,1,1,g);path('M-.75 -.32Q-.6 -.73 -.18 -.8','#ffffffed',.09);
  path('M.68 .34Q.57 .59 .27 .7','#ffe8d9',.055);oval(.05,-.8,.063,.043,'white')
 })
}
function ground(x,y,w,h,alpha){
 local(x,y,0,1,()=>{ctx.scale(w,h);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(70,23,55,'+alpha+')');g.addColorStop(1,'#65245500');oval(0,0,1,1,g)})
}
function detail(k){
 const v=t,key=c.item,right=k!==2;
 const a=ease(v/style.motion.rise),x=(right?867:153)+(right?1:-1)*145*M*(1-a),y=1624+Math.sin(v*2.6)*9*M;
 const size=c.width??[0,116,94,96][k];
 const tilt=[0,.13,-.11,.26][k]+M*.038*Math.sin(2*v);
 const cx=right?940:80;
 ctx.save();ctx.beginPath();ctx.rect(0,1362,1080,558);ctx.clip();
 ctx.beginPath();for(let i=0;i<80;i++){
  const theta=i*pi/40,R=1+M*.09*Math.sin(3*theta+v*1.8)+M*.055*Math.cos(4*theta-v);
  ctx.lineTo(cx+R*278*Math.cos(theta),1770+R*280*Math.sin(theta)+130*(1-a))
 }ctx.closePath();ctx.fillStyle=P.liquid[k-1];ctx.fill();
 if(k===1){bubble(739,1686,43);bubble(978,1532,28)}
 if(k===2){bubble(269,1714,30);star(72,1500,24,milk,v)}
 if(k===3){star(734,1660,26,rose,v*.3);bubble(975,1598,37)}
 ground(x,1828,120,21,.24*a);
 product(key,x,y+198*M*(1-a),size*a,tilt+(1-a)*.31,(v-.51)/1.18);
 ctx.restore()
}
function hook(){
 t*=94/30/D;
 const q=smooth((t-1.36)/.35),night=t>=1.53;
 paper(...P.hook);
 ctx.save();ctx.beginPath();ctx.arc(1030,1330,q*1800,0,2*pi);ctx.clip();paper(...P.hook.slice(2));ctx.restore();
 const a=pop((t+.1)/.48),b=ease((t+.02)/.46);
 local(510,718,-.07+.13*q,a,()=>{
 for(let j=0;j<60;j++)local(0,0,j*pi/30+t*.14,1,()=>box(-2,-390,4,j%5?14:35,2,'#73354b60'));
 text(c.copy[0],0,4,698,ink,'italic',580);
 });
 astro(805,444,91+10*Math.sin(t*4),night);
 local(530,1060,-.066+.11*q,b,()=>{box(-350,-83,700,166,83,ink);text(c.copy[1],0,-2,118,milk,'600',630)});
 let dt=night?t-1.53:t;
 local(540,1255,0,1,()=>{ctx.beginPath();ctx.rect(-500,-85,1000,170);ctx.clip();text(c.copy[night?3:2],0,5+155*(1-ease((dt-.05)/.32)),136,night?'#72539b':rose,'italic',850)});
 product(c.pair[0],166-440*q+45*(1-b),860+16*Math.sin(3*t),292,-.13,(t-.24)/.76);
 product(c.pair[1],1360-518*q,837+22*Math.sin(3*t),304,.1,(t-1.68)/.82);
 star(205,500,49,rose,t*.5);star(793,1380,32,'#936cb5');bead(261,1490,44,pink);
 path('M337 1372Q510 1330 723 1360Q630 1350 547 1383',rose,7,(dt-.22)*1.5)
}
function split(){
 const v=t*155/30/D,q=smooth((v-2.65)/.55),mid=630-180*q;
 paper(...P.split);ctx.save();ctx.beginPath();ctx.moveTo(mid+56,0);ctx.bezierCurveTo(mid-108,650,mid+80,1140,mid-38,1920);ctx.lineTo(1080,1920);ctx.lineTo(1080,0);ctx.closePath();ctx.clip();paper(...P.split.slice(2));ctx.restore();
 for(let n=0;n<2;n++){
  let x=n?(1080+mid)/2:mid/2,k=n?q:1-q,s=(.7+.3*k)*pop((v+.04-n*.09)/.48);
  astro(x,494+Math.sin(v*2+n)*14,72+36*k,n);
  text(c.copy[n],x,700,84+24*k,n?'#654687' : '#933b52','italic',390);
  ground(x,1160,240*s,32,.18*s);
  product(c.pair[n],x,954+17*Math.sin(v*2.7+n),440*s,(n?.055:-.06)+.038*Math.sin(v*2+n),(v-(n?3.15:.5))/1.08);
  star(x-153,760,19,milk,v);star(x+166,1195,17,n?'#9068aa':rose)
 }
}
function tracked(n){
 const keys=c.track;
 if(!keys||n<keys[0][0]||n>keys.at(-1)[0])return;
 const j=keys.findLastIndex(row=>row[0]<=n),a0=keys[j],a1=keys[j+1]||a0;
 const [,x,y,a,w,h]=a0.map((v,i)=>v+(a1[i]-v)*(n-a0[0])/((a1[0]-a0[0])||1));
 const tube=c.mask==='corner',single=c.mask!=='arch',age=n-keys[0][0],life=keys.at(-1)[0]-keys[0][0]+1;
 local(x,y,a,1,()=>{
 ctx.globalAlpha=Math.min(1,(life-age)/4,(age+1)/3);
 ctx.shadowColor='#6d325266';ctx.shadowBlur=4;
 const W=w+(tube?48:17),H=h*(tube?.51:.70);
 const p=ease(age/11);
 for(let side of (tube||single?[1]:[-1,1])){
 ctx.save();ctx.scale(side,1);
 path('M'+W+' '+(-H)+' Q'+(W+10)+' 0 '+(W-1)+' '+H,milk,3.8,p*.55);
 ctx.restore()
 }
 star(W+4,H*(2*p-1),17,milk,t);
 if(!single&&!tube){path('M-174 92Q-118 93 -99 38L-121 52M-99 38L-92 65',milk,4,(age-5)/26);star(-159,129,12,pink)}
 if(tube)path('M222 63Q196 12 141 26L158 8M141 26L166 41',milk,4,(age-4)/18);
 })
}
function caption(c,i,k){
 const line=c.lines?.findLast(([off])=>off<=i);
 if(!line||!line[1])return;
 const [off,txt,key]=line;
 if(c.kind==='hero'){text(txt,520,1582,47,ink,'540',850);return}
 const p=ease((i-off+1)/style.motion.captionFrames),words=txt.trim().split(/\s+/);
 const {weight,captionSize,sans}=style.fonts;
 ctx.font=weight+' '+captionSize+'px '+sans;
 const widths=words.map(w=>ctx.measureText(w).width),width=widths.reduce((a,b)=>a+b)+16*(words.length-1)+84;
 const split=c.kind==='split',detail=k>0&&k<4;
 const [cx,yy,max]=c.caption??[split?540:k===2?593:detail?465:507,split?1390:1464,split?735:detail?694:856];
 const scale=Math.min(1,max/width);
 if(scale<style.qa.minCaptionScale)throw Error('Shorten caption: '+txt);
 local(cx,yy+22*M*(1-p),0,scale,()=>{
 ctx.globalAlpha=p;ctx.save();ctx.shadowColor='#39102e20';ctx.shadowBlur=24;ctx.shadowOffsetY=9;box(-width/2,-62,width,124,62,milk);ctx.restore();
 let x=-width/2+42;
 words.forEach((w,j)=>{
 const s=ease((i-off+1-j*.65)/7);
 if(j===key)box(x-9,-34,(widths[j]+18)*s,72,19,k===2||split?lav:pink);
 text(w,x+widths[j]/2,3+12*M*(1-s),captionSize,ink,String(weight));x+=widths[j]+16
 })
 })
}
function outro(){
 const v=t,pan=M*Math.sin(v*1.24);
 paper(...P.hero);
 const glow=ctx.createRadialGradient(510,885,20,510,885,805);
 glow.addColorStop(0,'#ffffff');glow.addColorStop(1,'#fffaeb00');box(0,0,1080,1920,0,glow);
 for(let j=0;j<2;j++)local(520-25*pan,951,.17*Math.cos(v*.91)-.21,1,()=>{
  ctx.beginPath();ctx.ellipse(0,0,562+29*j,464+20*j,0,0,2*pi);ctx.strokeStyle='#ffffffbc';ctx.lineWidth=2;ctx.stroke()
 });
 bubble(110+17*pan,635,72);bubble(953-13*pan,832,54);bubble(193,492,22);
 local(540,271+28*(1-ease(v/.42)),0,1,()=>{
  ctx.globalAlpha=ease(v/.4);ctx.letterSpacing='12px';text(project.brand,6,0,35,ink,'500',835)
 });
 text(project.title,535,421+32*(1-ease(v/.5)),160,ink,'italic',870);
 const stone=ctx.createLinearGradient(0,1280,0,1550);
 stone.addColorStop(0,P.stone[0]);stone.addColorStop(.37,P.stone[1]);stone.addColorStop(1,P.stone[2]);
 ground(540,1515,620,85,.17);
 box(39,1312,1002,155,0,stone);oval(540,1467,501,60,stone);
 oval(540,1312,501,100,P.stone[3]);
 const items=c.layout??c.items.map((key,j)=>{
 const front=c.items.length>3&&j>=3,count=front?c.items.length-3:Math.min(3,c.items.length);
 const x=540+((front?j-3:j)-(count-1)/2)*Math.min(330,820/count);
 const [,,w,h]=bounds.get(key),width=Math.min(770/count,(front?260:740)*w/h);
 return [key,x,(front?1360:1290)-width*h/w/2,width,(x-540)*.00024,front];
 });
 items.forEach(([key,x,y,w,r,front],j)=>{
 const dt=v-Math.min(style.motion.stagger,D*.4/items.length)*j,p=ease(dt/.66),a=smooth(dt/.36);
 if(dt<0)return;
 const dx=(front?14:6)*pan,dy=Math.sin(v*2.3+j)*5*M;
 ctx.save();ctx.globalAlpha=a;
 ground(x+dx,front?1363:1288,w*.74,front?24:37,.30*p);
 product(key,x+dx+(x-540)*.18*(1-p),y+dy+170*M*(1-p),w*(.83+.17*p),r+.065*(1-p)+.009*pan,(v-.92-j*.21)/style.motion.sweep);
 ctx.restore()
 });
 star(920,568,32,milk,v*.6);star(121,997,21,rose,v*.5);
}

async function decode(url){
 const im=new Image();im.src=url;await im.decode();return im
}
window.build=async data=>{
 ({style,project}=data);P=style.palette;({ink,rose,milk,pink,lav}=P);
 M=style.motion.intensity;clips=project.scenes;
 for(const [key,url] of Object.entries(data.images)){
  const im=await decode(url);assets.set(key,im);
  const w=buffer.width=im.width,h=buffer.height=im.height;
  bc.drawImage(im,0,0);
  const rgba=bc.getImageData(0,0,w,h).data;
  let l=w,r=-1,u=h,b=-1,clear=false;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   if(rgba[(y*w+x)*4+3]<8){clear=true;continue}
   l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);b=Math.max(b,y)
  }
  if(!clear||r<0)throw Error('Expected transparent cutout: '+key);
  bounds.set(key,[l,u,r-l+1,b-u+1])
 }
 await document.fonts.load(style.fonts.weight+' 61px '+style.fonts.sans,'AaЯя');
 await document.fonts.ready;
 document.querySelector('canvas').dataset.duration=data.total/30;
 tl.set({}, {},data.total/30)
};
window.paint=async ({i,url})=>{
 c=clips.findLast(s=>s.at<=i);
 const f=i-c.at,u=f/c.n;
 D=c.n/30;t=f/30;tl.seek(i/30,false);
 const k=c.kind==='product'?({arch:2,corner:3,full:4}[c.mask]??1):0;
 if(c.kind==='hook')hook();
 else if(c.kind==='split')split();
 else if(c.kind==='hero')outro();
 else{
 const im=await decode(url);
 paper(k===2?lav:pink,k===3?lav:'#ffe0d7');
 const z=(c.zoom??[1.5,1.31,1.38,1.26,1.5][k])+M*(c.push??[.052,.024,.03,.034,0][k])*smooth(u);
 const x=540-z*360+(c.x??0),y=c.y??[-100,44,-8,42,-68][k];
 ctx.save();ctx.beginPath();
 if(k===2)ctx.roundRect(45,76,990,1295,[470,470,80,80]);
 else if(k===1||k===3)ctx.roundRect(540-360*z,72,720*z,1290,k===3?[65,65,363,65]:[70,70,70,315]);
 else ctx.rect(0,0,1080,1920);
 ctx.clip();ctx.translate(x,y);ctx.scale(z,z);ctx.drawImage(im,0,0,720,1280);tracked(f);ctx.restore();
 if(k){
 const a=pop((f+1)/14);
 if(c.badge)local(k===4?515:k===3?890:123,k===4?1320:1354,-.12,a,()=>{oval(0,0,60,60,k===2?lav:pink);text(c.badge,0,2,58,ink,'italic',105)});
 if(k!==4){
 detail(k);
 if(c.label){text(c.label,k===2?599:477,1631,30,ink,'540',350);star(k===2?402:276,1631,13,rose)}
 }
 }
 }
 caption(c,f,k);
 const len=style.motion.transitionFrames;
 if(len)for(const shot of clips.slice(1)){
 if(shot.transition===false)continue;
 const phase=(i-shot.at)/len+.5;
 if(phase<0||phase>=1)continue;
 const a=M*Math.sin(pi*phase)**2;
 ctx.save();ctx.globalAlpha=.17*a;box(0,0,1080,1920,0,milk);ctx.restore();
 for(const x of [0,1080])oval(x,1920*(1-phase),66*a,800,shot.at%3?pink:lav)
 }
};
