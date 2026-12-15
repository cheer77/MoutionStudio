// Loaded beside the v1 canvas. Every state is derived from the requested frame.
function kinetic(str,x,y,size,width,delay,font='italic'){
 const k=ease((t-delay)/.44)
 local(x,y,0,1,()=>{
  ctx.beginPath();ctx.rect(-width/2-8,-size*.68,width+16,size*1.36);ctx.clip()
  text(str,0,1.3*size*(1-k),size,ink,font,width)
 })
}
function halo(x,y,r,opacity){
 ctx.save();ctx.globalAlpha*=opacity
 const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#fff7dd');g.addColorStop(1,'#ffecbd00')
 box(x-r,y-r,2*r,2*r,0,g);ctx.restore()
}
function reveal(spec){
 const q=ease((t+.07)/.69),v=smooth((t-D+.38)/.38)
 const y=1328+(1-q)*138+v*113
 ctx.save();ctx.globalAlpha=q*(1-v)
 local(0,y,0,1,()=>{
  const g=ctx.createLinearGradient(0,-150,920,180)
  g.addColorStop(0,milk);g.addColorStop(1,P.hero[0])
  box(46,-181,968,362,97,g)
  kinetic(spec.title??project.title,343,-52,84,465,.04)
  path('M130 8 H553',rose,1.8,ease((t-.18)/.5))
  kinetic(spec.subtitle,342,66,38,434,.28,'500')
  halo(780,-35,260,.92)
  ground(775,136,156,20,.22)
  product(spec.key,772+(1-q)*185,-37+7*Math.sin(t*3),315*q,-.075+(1-q)*.3+.045*Math.sin(t*2),(t-.48)/1.08)
  star(897,-198,24*q,milk,t)
 })
 ctx.restore()
}
async function macro(spec,url){
 const im=await decode(url),k=ease((t+.01)/.51)*(1-smooth((t-D+.36)/.36))
 const z=spec.scale*(1+spec.push*smooth(t/D)),y=spec.top+(1920-spec.top)*(1-k)
 ctx.save();ctx.beginPath();ctx.roundRect(-3,y,1086,1920,[112,112,0,0]);ctx.clip()
 ctx.drawImage(im,540-z*spec.x,y+spec.height-z*spec.bottom,z*720,z*1280)
 ctx.strokeStyle=milk;ctx.lineWidth=7;ctx.stroke()
 box(0,y+spec.height-1,1080,1100,0,milk)
 ctx.restore()
}
function rimLight(spec){
 const [x,y]=spec
 for(const [dx,dy,j] of [[0,0,0],[43,-61,.16],[-13,-125,.38]]){
  const q=clamp((t-j)/1.35),a=Math.sin(pi*q)
  halo(x+dx,y+dy,88,a*.32);star(x+dx,y+dy-44*q,26*a,milk,t*.52)
 }
}
function silk(phase){
 const a=Math.sin(pi*phase)**2
 ctx.save();ctx.globalAlpha=.52*a
 const x=1850*phase-380,g=ctx.createLinearGradient(x-470,500,x+470,800)
 for(const [o,col] of [[0,'#fff7ed00'],[.32,'#f9d29c88'],[.54,milk],[1,'#ffe7ce00']])g.addColorStop(o,col)
 box(0,0,1080,1920,0,g);ctx.restore()
}
function endCard(spec){
 const q=ease((t-.24)/.54)
 ctx.save();ctx.globalAlpha=q
 ctx.letterSpacing='4px'
 text(spec,518,545,33,ink,'500',759)
 ctx.restore();halo(905,1270,162,.42*Math.sin(pi*clamp(t/D)))
}
