// Metres in log10 space. Magnification is compressed between landmarks.
const stops=[
 [-2,'Inside an eye','Light crosses a room. Your pupil widens. The universe has a way in.',0],
 [1,'Under southern skies','One person stands on a ridge. Keep your eye on them. How long until they disappear?',5],
 [4.6,'The sleeping valley','There are thousands of windows down there. Behind each one, a different idea of the world.',7],
 [7.105,'Earth','Somewhere on the night side, a single window is still lit. Someone is looking up.',2],
 [8.585,'The Moon','Even from our nearest neighbour, every border we ever drew has vanished.',-2],
 [12.95,'The Solar System','The Sun holds this family together. From here the oceans fit inside a point of light.',5],
 [16.605,'Nearby stars','Leave a message in a sunbeam. A child born today could walk and talk before it reached Proxima.',7],
 [20.976,'The Milky Way','Look for the little amber spark along a spiral arm. Imagine trying to find your window now.',0],
 [22.976,'The Local Group','Our entire galaxy has become one island of light. Andromeda is another.',-5],
 [25,'The cosmic web','The bright knots are gatherings of galaxies. Between them lie immense, quiet voids.',-2],
 [26.9446,'Our horizon','This circle belongs to us. An observer in another galaxy would draw a different one. Shall we go home?',0]
]
function locate(z){
 let i=0
 while(i<stops.length-2&&z>stops[i+1][0])i++
 const f=Math.max(0,Math.min(1,(z-stops[i][0])/(stops[i+1][0]-stops[i][0])))
 return [i,f,i+Number(f>=.5)]
}
function scaleLabel(z){
 const m=10**z
 const [unit,size]=m<1?['cm',.01]:m<1000?['m',1]:m<1e11?['km',1000]:m<9.46e15?['AU',1.496e11]:['ly',9.46073e15]
 return (m/size).toLocaleString('en',{maximumSignificantDigits:3,notation:m/size>=1e6?'compact':'standard'})+' '+(unit==='ly'?'light-years':unit)
}
// Each inner scene has a permanent position and magnification in its parent.
// Work in local coordinates to avoid subtracting astronomical world positions.
const mounts=[
 [2,118,1570], // iris within the face on the ridge
 [72,108,14],   // ridge among the valley lights
 [14,160,23],   // southern Africa
 [-262,57,5],
 [4.8,-69.5,12],  // Earth's centre sits on the third orbit
 [-184,96,18],
 [209,-17,30],  // Sun in the spiral arm
 [-205,87,4.2],
 [78,-65,16],
 [-86,37,14]
]
function project(z){
 const [i,f]=locate(z),[x,y,r]=mounts[i]
 // Slow gently at named landmarks, with continuous motion through each stop.
 const u=f-.60*Math.sin(2*Math.PI*f)/(2*Math.PI)
 const s=r**-u,pan=(1-s)/(1-1/r)
 const frames=[]
 frames[i]={x:x*pan,y:y*pan,s}
 for(let j=i-1;j>=0;j--){
  const p=frames[j+1],[a,b,m]=mounts[j]
  frames[j]={x:p.x+p.s*a,y:p.y+p.s*b,s:p.s/m}
 }
 for(let j=i;j<mounts.length;j++){
  const p=frames[j],[a,b,m]=mounts[j],size=p.s*m
  frames[j+1]={x:p.x-size*a,y:p.y-size*b,s:size}
 }
 return frames
}
if(typeof module!=='undefined')module.exports={stops,locate,scaleLabel,mounts,project}
const voyage=typeof document==='undefined'?null:(()=>{
 const c=$('#atlas').getContext('2d',{alpha:false}),slider=$('#distance'),sail=$('#sail'),home=$('#return')
 let z=-2,dir=0,lastTime=0,scene=-1,returned=false
 const resolution=matchMedia('(max-width:800px)').matches?480:680
 c.canvas.width=c.canvas.height=resolution
 c.scale(resolution/1000,resolution/1000)
 const layers=new Map(),end=stops.length-1
 const clamp=x=>Math.min(1,Math.max(0,x))
 function line(g,pts,col,w=1,fill=false){
  g.beginPath();for(const [x,y] of pts)g.lineTo(x,y)
  if(fill){g.fillStyle=col;g.fill()}else{g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 }
 function mist(g,x,y,r,col,stretch=1){
  g.save();g.translate(x,y);g.scale(1,stretch);glow(g,0,0,r,col);g.restore()
 }
 // Draw pinpoints at display resolution even when the globe fills the frame.
 const lights=[]
 for(const [x,y] of [[28,135],[19,158],[-34,224],[66,37],[174,-163],[215,-205],[116,-231]]){
  for(let i=0;i<145;i++){
   const u=x+(rand()+rand()-1)*35,v=y+(rand()+rand()-1)*22
   if(Math.hypot(u-14,v-160)>14)lights.push([u,v,rand()**2])
  }
 }
 function streetlights({x,y,s}){
  if(s<.08)return
  for(const [u,v,r] of lights){
   const a=x+u*s,b=y+v*s
   if(Math.abs(a)>505||Math.abs(b)>505)continue
   const size=Math.min(3,(.25+1.2*r)*Math.sqrt(s))
   c.fillStyle=r<.6?'#ffae5eaa':'#ffdda3'
   c.fillRect(a,b,size,size)
  }
 }

 const draw=artist(resolution,$('#spiral'))
 function layer(i){
  if(!layers.has(i))layers.set(i,draw(i))
  return layers.get(i)
 }
 function idleWarmup(){
  let i=1
  function warm(){
   if(i>end)return
   layer(i++)
   if(window.requestIdleCallback)requestIdleCallback(warm)
   else setTimeout(warm,60)
  }
  setTimeout(warm,0)
 }
 async function prepare(){
  let worker
  try{
   if(!window.OffscreenCanvas||!window.createImageBitmap)throw Error()
   worker=new Worker('voyage.js')
   worker.onerror=()=>{worker.terminate();idleWarmup()}
   worker.onmessage=({data:{i,image}})=>{
    if(layers.has(i))image.close()
    else layers.set(i,image)
    if(i===end)worker.terminate()
   }
   const spiral=await createImageBitmap($('#spiral'))
   worker.postMessage({resolution,spiral},[spiral])
  }catch{worker?.terminate();idleWarmup()}
 }
 prepare()
 const points=Array.from({length:210},()=>{
  const a=rand()*tau
  return [Math.cos(a),Math.sin(a),rand(),rand()**5]
 })
 const exponent=document.createElement('sup')
 $('#power').replaceChildren('10',exponent,' m')
 const back=['Here you are. For a moment, a small part of the universe has been looking back at itself.','There you are on the ridge. What will you carry down with you?','One of these lights belongs to someone waiting for you.','The oceans have colour again. Can you find southern Africa?','The distance between two worlds has shrunk to a single breath of light.','Among the travellers circling this star, look for a little blue one.','One warm point in this crowd is the Sun.','On the way home, a whole galaxy becomes a signpost.','Two spirals come into view. Ours is the one on the left.','Choose a filament. Follow it towards the glow of a gathering of galaxies.','Turn around. We’re going to find a single pair of eyes.']
 // Single profile looking up. The illuminated iris becomes a pinpoint.
 const figure=new Path2D(`M -12 140 L -12 132
 C -26 120 -15 102 -2 108 Q 6 109 6 118
 L 11 122 L 8 124 Q 10 132 2 132 L 2 139
 Q 12 141 13 151 L 15 185 L 11 191 L 8 188
 L 7 165 L 6 188 L 12 224 L 13 246 L 22 252 L 22 256
 L 4 256 L -3 221 L -7 204 L -12 231 L -17 255 L -34 255
 L -32 250 L -26 247 L -22 214 L -20 187 L -19 164
 L -23 185 L -22 191 L -27 193 L -30 184 L -26 151 Q -25 142 -12 140 Z`)
 const ridge=new Path2D('M -455 411 L -248 328 L -140 298 L -82 261 L -44 258 L -23 251 L 11 253 L 45 262 L 68 260 L 101 282 L 243 324 L 520 414 L 520 540 L -520 540 L -520 410')
 function silhouette(g){
  g.fillStyle='#020512';g.fill(ridge);g.fill(figure)
  // Starlight along a single eyelid disappears into the profile at distance.
  g.lineWidth=.036;g.strokeStyle='#537283'
  g.beginPath();g.moveTo(.8,118.3);g.quadraticCurveTo(1.85,116.98,3.1,118);g.stroke()
  g.strokeStyle='#f6bf8c';g.lineWidth=.32
  g.stroke(new Path2D('M -2 108 Q 6 109 6 118 L 11 122 L 8 124 Q 10 132 2 132 L 2 139 Q 12 141 13 151 L 15 185'))
 }
 // Short callouts stay attached to the feature as it moves.
 const annotations=[[],[],[[72,108,'Ridge']],[[14,160,'Home']],[[-262,57,'Earth'],[269,-57,'Moon']],[[0,0,'Sun']],[[-184,96,'Sun'],[174,-82,'Proxima']],[[209,-17,'Sun']],[[-205,87,'Milky Way'],[195,-90,'Andromeda']],[[78,-65,'Local Group']],[]]
 function labels(k,{x,y,s}){
  const opacity=clamp(1.4-Math.abs(Math.log(s))*2.2)
  if(!opacity)return
  c.save();c.globalAlpha=opacity;c.font='500 39px system-ui';c.textAlign='center'
  for(const [u,v,name] of annotations[k]){
   const a=x+u*s,b=y+v*s,w=c.measureText(name).width+26
   const tx=Math.min(380-w/2,Math.max(-380+w/2,a)),ty=b+(b>120?-108:b>0?112:-115)
   line(c,[[a,b],[tx,ty]],'#ffdb9d',2)
   dot(c,a,b,6,'#ffe4ad')
   c.fillStyle='#040818e6';c.fillRect(tx-w/2,ty-30,w,57)
   c.fillStyle='#ffedce';c.fillText(name,tx,ty+13)
  }
  c.restore()
 }
 // Sample only the visible rectangle at high magnification.
 function paint(image,x,y,s){
  if(s<=1){c.drawImage(image,-500,-500,1000,1000);return}
  const left=Math.max(-500,(-500-x)/s),top=Math.max(-500,(-500-y)/s)
  const w=Math.min(500,(500-x)/s)-left,h=Math.min(500,(500-y)/s)-top
  const pixels=image.width/1000
  if(w>0&&h>0)c.drawImage(image,(left+500)*pixels,(top+500)*pixels,w*pixels,h*pixels,left,top,w,h)
 }
 function render(){
  const [i,f,k]=locate(z),frames=project(z)
  c.fillStyle='#030611';c.fillRect(0,0,1000,1000)
  c.save();c.translate(500,500)
  mist(c,0,0,530,'#18396699')
  // Radial motion is a pure function of scale, including on the way back.
  c.fillStyle='#c0dcff'
  for(const [dx,dy,b,s] of points){
   const d=(b+20-(i+f)*.38)%1,r=760*d*d
   c.globalAlpha=Math.sin(d*Math.PI)*.85
   c.fillRect(r*dx,r*dy,s*2.8+.6,s*2.8+.6)
  }
  c.globalAlpha=1
  for(let j=end;j>=0;j--){
   const {x,y,s}=frames[j]
   if(s<.001||j>i+2)continue
   if(j>0&&frames[j-1].s>5&&j!==1)continue
   c.save();c.translate(x,y);c.scale(s,s)
   if(j===1){
    if(s<160)paint(layer(j),x,y,s)
    silhouette(c)
   }else if(j===0){
    c.drawImage($('#iris'),-500,-500,1000,1000)
   }else{
    paint(layer(j),x,y,s)
   }
   c.restore()
   if(j===3)streetlights(frames[j])
  }
  labels(k,frames[k])
  c.restore()
  if(k!==scene){
   scene=k
   $('#stage').textContent='Illustration　 /　 '+String(k+1).padStart(2,'0')+' of 11'
   $('#place').textContent=stops[k][1]
   if(dir)tone(stops[k][3]+(dir>0?19:12),0,.045,3)
  }
  if(dir&&performance.now()-lastHud<90&&k===lastScene)return
  lastScene=k;lastHud=performance.now()
  const caption=inward||returned?back[k]:stops[k][2]
  if($('#voice').textContent!==caption)$('#voice').textContent=caption
  const readout=scaleLabel(z)
  $('#spanSize').textContent=readout
  exponent.textContent=z.toFixed(2)
  if(dir||+slider.value!==z)slider.value=z
  slider.setAttribute('aria-valuetext',stops[k][1]+', '+readout)
  $('#nearer').disabled=z<=-2;$('#farther').disabled=z>=+slider.max
  home.disabled=z<=-2
  const action=dir===1?'Pause':dir===-1?'Travel outward':z>=+slider.max?'Replay outward':z===-2?'Travel out':'Travel farther'
  const reverse=dir<0?'Pause return':'Return home'
  if(sail.textContent!==action)sail.textContent=action
  if(home.textContent!==reverse)home.textContent=reverse
 }
 let inward=false,target=null,lastHud=-100,lastScene=-1
 function stop(){
  target=null;if(dir){dir=0;render()}
 }
 function start(d){
  if(dir===d){stop();return}
  target=null
  if(paused){paused=false;motion()}
  if(d===1&&z>=+slider.max)z=-2
  dir=d;inward=d<0;returned=false;lastTime=performance.now();render()
  tone(stops[scene][3]-12,0,.06,6)
 }
 sail.onclick=()=>start(1)
 home.onclick=()=>start(-1)
 function seek(next){
  dir=0;target=null;inward=returned=false;z=next;render();ping(scene)
 }
 slider.oninput=()=>seek(+slider.value)
 function step(d){
  const [i,f]=locate(z)
  const here=target!==null&&dir===d?target:i+f
  const to=d>0?Math.min(end,Math.floor(here)+1):Math.max(0,Math.ceil(here)-1)
  if(paused){seek(stops[to][0]);return}
  target=to;dir=d;inward=d<0;returned=false;lastTime=performance.now();render()
 }
 $('#farther').onclick=()=>step(1)
 $('#nearer').onclick=()=>step(-1)
 function tick(t){
  if(!dir||t<=lastTime)return
  const delta=Math.max(0,t-lastTime);lastTime=t
  const [i,f]=locate(z)
  const duration=(target!==null?1800:dir>0?5700:4100)*(i===0?1.55:1)
  let position=Math.max(0,Math.min(end,i+f+dir*delta/duration))
  if(target!==null&&dir*(position-target)>=0){
   position=target;target=null;dir=0
  }
  const a=Math.min(end-1,Math.floor(position)),v=position-a
  z=Number.isInteger(position)?stops[position][0]:stops[a][0]+v*(stops[a+1][0]-stops[a][0])
  if(position===end||position===0){
   returned=position===0;dir=0
   ;[0,7,12,16,24].forEach((n,j)=>tone(n,.42*j,.038,6))
  }
  render()
 }
 return {tick,stop,enter:render,key:()=>stops[Math.max(scene,0)][3]}
})()


// Use the same deterministic painter on the worker and on browsers without it.
function artist(resolution,spiral){
 let seed=11
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const tau=Math.PI*2
function dot(c,x,y,r,colour){
 c.fillStyle=colour;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function glow(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(c,x,y,r,g)
}
 function line(g,pts,col,w=1,fill=false){
  g.beginPath();for(const [x,y] of pts)g.lineTo(x,y)
  if(fill){g.fillStyle=col;g.fill()}else{g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 }
 function mist(g,x,y,r,col,stretch=1){
  g.save();g.translate(x,y);g.scale(1,stretch);glow(g,0,0,r,col);g.restore()
 }
 function beacon(g,x,y,r,col){
  glow(g,x,y,r*12,col+'55');glow(g,x,y,r*4,col);dot(g,x,y,r,'#fff4d9')
  mist(g,x,y,r*21,col+'aa',.035)
 }
 function terrain(g){
  const sky=g.createLinearGradient(0,-500,0,240)
  ;['#02071a','#143563','#846493','#ffbc86'].forEach((v,i)=>sky.addColorStop(i/3,v))
  g.fillStyle=sky;g.fillRect(-500,-500,1000,1000)
  for(let i=0;i<4600;i++){
   const x=rand()*1000-500,y=i%3?-.57*x-170+(rand()+rand()-1)*180:rand()*605-500
   dot(g,x,y,rand()**6*1.9+.3,'#dcf4ff99')
   if(!(i%44))glow(g,x,y,rand()*70,'#70aaff20')
  }
  glow(g,65,120,280,'#ffa655ae')
  dot(g,165,29,42,'#fff6cf');glow(g,165,29,108,'#ffdda378')
  for(let j=0;j<6;j++){
   let h=0
   const ridge=[[-500,500]]
   for(let x=-500;x<=500;x+=4){
    h=h*.93+(rand()-.5)*8
    ridge.push([x,202+j*30+Math.sin(x*.008+j)*47+Math.sin(x*.022)*16+h])
   }
   line(g,[...ridge,[500,500]],['#655075','#413964','#302452','#1c193c','#10132a','#070a17'][j],1,true)
  }
 }
 function valley(g){
  dot(g,0,0,499,'#061126')
  for(let j=0;j<24;j++){
   const angle=j*2.4,r=rand()*370
   const x=Math.cos(angle)*r,y=Math.sin(angle)*r
   glow(g,x,y,115,'#ca613428')
   for(let k=0;k<180;k++){
    const u=x+(rand()+rand()-1)*105,v=y+(rand()+rand()-1)*80
    glow(g,u,v,rand()*6+1,k%7?'#ffae58ce':'#b5ecff')
   }
   line(g,[[72,108],[(72+x)*.5+17,(108+y)*.5-9],[x,y]],'#ffca8350',1.2)
  }
  for(let j=0;j<8;j++){
   const pts=[]
   for(let x=-520;x<=520;x+=4)pts.push([x,Math.sin(x*.009)*85+Math.sin(x*.027)*30-90+j*3])
   line(g,pts,j===0?'#4793c8':'#061021',6)
  }
 }
 function world(g){
  glow(g,0,0,466,'#148bff');dot(g,0,0,361,'#7edcff')
  g.save();g.beginPath();g.arc(0,0,355,0,tau);g.clip()
  g.fillStyle='#094982';g.fillRect(-360,-360,720,720)
  const coast=[[-255,-101],[-211,-183],[-119,-219],[-89,-181],[36,-162],[80,-88],[151,-74],[95,11],[85,113],[31,165],[8,230],[-45,252],[-83,145],[-119,95],[-111,25],[-144,-20],[-225,-25]]
  line(g,coast,'#7baa7f',1,true)
  line(g,[[95,-200],[222,-197],[261,-128],[156,-90]],'#c79965',1,true)
  line(g,[[-360,-310],[350,-370],[360,-140],[250,-181],[198,-206],[90,-181],[0,-216],[-78,-239],[-181,-218]],'#688878',1,true)
  line(g,[[119,117],[149,70],[135,147],[113,169]],'#618b74',1,true)
  mist(g,-140,-123,181,'#ffce83',.57)
  for(let i=0;i<170;i++){
   const x=rand()*780-390,y=rand()*720-360
   for(let j=0;j<23;j++)mist(g,x+j*2,y+13*Math.sin((x+j*2)/42)+rand()*16,rand()*21,'#ddfaff35',.4)
  }
  const shade=g.createRadialGradient(-304,-200,50,-300,-180,639)
  ;['#bcffff55','#3767a10a','#02112dae','#010418f6'].forEach((v,i)=>shade.addColorStop(i/3,v))
  g.fillStyle=shade;g.fillRect(-360,-360,720,720)
  g.restore()
 }
 function web(g,round){
  const nodes=Array.from({length:round?420:80},()=>[rand()*1040-520,rand()*1040-520])
  if(round){g.beginPath();g.arc(0,0,401,0,tau);g.clip();glow(g,0,0,460,'#112961')}
  g.globalCompositeOperation='lighter'
  for(const [x,y] of nodes){
   glow(g,x,y,rand()*46+8,'#538aff66')
   for(const [a,b] of nodes){
    if(a<=x||Math.hypot(a-x,b-y)>(round?92:177))continue
    const bend=(rand()-.5)*43
    for(let j=0;j<92;j++){
     const f=rand(),w=(rand()+rand()-1)*22
     const u=x+f*(a-x)+w*rand(),v=y+f*(b-y)+Math.sin(f*Math.PI)*bend+w
     const size=rand()*3+1;g.fillStyle=j%8?'#8e94ff4e':'#ffd39ab5';g.fillRect(u,v,size,size)
    }
   }
   beacon(g,x,y,rand()*(round?1.5:3)+.35,'#f7ac70')
  }
  if(round){g.strokeStyle='#fcb781';g.lineWidth=6;g.beginPath();g.arc(0,0,399,0,tau);g.stroke()}
 }
 return function draw(i){
  const el=typeof document==='undefined'?new OffscreenCanvas(resolution,resolution):document.createElement('canvas');el.width=el.height=resolution
  const g=el.getContext('2d');g.scale(resolution/1000,resolution/1000);g.translate(500,500)
  seed=912+i*55
  if(i===1)terrain(g)
  if(i===2)valley(g)
  if(i===3)world(g)
  if(i===4){

   glow(g,269,-57,104,'#dfedff88');dot(g,269,-57,51,'#dadbe2')
   for(const [x,y,r] of [[-19,-23,9],[3,17,15],[-22,13,8],[17,-19,13]])dot(g,269+x,-57+y,r,'#afb2c3')
   dot(g,293,-62,44,'#242d47dd')
   line(g,[[-190,42],[217,-46]],'#ffc678aa',2)
  }
  if(i===5){
   g.rotate(-.4);g.scale(1,.61)
   ;[50,80,109,154,215,279,353,430].forEach((r,j)=>{
    g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle='#96cbff62';g.lineWidth=2;g.stroke()
    const a=j*2.4,x=r*Math.cos(a),y=r*Math.sin(a)
    g.save();g.translate(x,y);g.scale(1,1/.61)
    if(j===5){g.beginPath();g.ellipse(0,0,29,6,0,0,tau);g.strokeStyle='#efd093';g.stroke()}
    if(j!==2)beacon(g,0,0,[3,5,6,4,15,12,8,8][j],['#feb474','#ffd698','#46b7ff','#ff613d','#edb476','#ffd779','#61ecf0','#498dff'][j])
    g.restore()
   })
   g.scale(1,1/.61);beacon(g,0,0,24,'#ffa344')
  }
  if(i===6){
   for(let k=0;k<160;k++)beacon(g,rand()*960-480,rand()*960-480,rand()**5*3+.4,k%2?'#85bcff':'#ffac76')
   beacon(g,174,-82,10,'#ff5334')
   beacon(g,-184,96,9,'#ffd580')
  }
  if(i===7||i===8){
   for(let j=i===7?0:1;j<(i===7?1:36);j++){
    const r=i===7?1020:j<2?414:rand()*58+16
    g.save()
    if(i===8)g.translate(j<2?(j?195:-205):rand()*930-465,j<2?(j?-90:87):rand()*930-465)
    g.rotate(j?rand()*tau:-.47);g.scale(1,j?.36:.67)
    g.drawImage(spiral,-r/2,-r/2,r,r)

    g.restore()
   }
  }
  if(i>8)web(g,i===10)
  if(i===7)beacon(g,209,-17,7,'#ffbe44')
  if(i===1||i===2||i===9){
   const mask=g.createRadialGradient(0,0,308,0,0,499)
   mask.addColorStop(0,'#000');mask.addColorStop(1,'#0000')
   g.globalCompositeOperation='destination-in';g.fillStyle=mask
   g.fillRect(-500,-500,1000,1000)
  }
  // Cut a permanent aperture in the parent at its child, never a timed dissolve.
  if(i>=2){
   g.setTransform(resolution/1000,0,0,resolution/1000,resolution/2,resolution/2)
   const [x,y,m]=mounts[i-1]
   g.globalCompositeOperation='destination-out'
   const hole=g.createRadialGradient(x,y,500/m,x,y,680/m)
   hole.addColorStop(0,'black');hole.addColorStop(1,'#0000')
   dot(g,x,y,680/m,hole)
  }

  return el
 }

}
if(typeof WorkerGlobalScope!=='undefined' && self instanceof WorkerGlobalScope){
 self.onmessage=({data:{resolution,spiral}})=>{
  const draw=artist(resolution,spiral)
  for(let i=1;i<stops.length;i++){
   const image=draw(i).transferToImageBitmap()
   self.postMessage({i,image},[image])
  }
  spiral.close()
 }
}
