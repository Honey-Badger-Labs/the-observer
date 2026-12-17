// Metres in log10 space. The camera eases between illustrative compositions.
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
if(typeof module!=='undefined')module.exports={stops,locate,scaleLabel}
const voyage=typeof document==='undefined'?null:(()=>{
 const c=$('#atlas').getContext('2d'),slider=$('#distance'),sail=$('#sail'),home=$('#return')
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
 function beacon(g,x,y,r,col){
  glow(g,x,y,r*12,col+'55');glow(g,x,y,r*4,col);dot(g,x,y,r,'#fff4d9')
  mist(g,x,y,r*21,col+'aa',.035)
 }
 function terrain(g,city){
  const sky=g.createLinearGradient(0,-500,0,210)
  ;['#02071a','#143563','#846493','#ffbc86'].forEach((v,i)=>sky.addColorStop(i/3,v))
  g.fillStyle=sky;g.fillRect(-500,-500,1000,1000)
  for(let i=0;i<4600;i++){
   const x=rand()*1000-500,y=i%3?-.57*x-170+(rand()+rand()-1)*180:rand()*605-500
   dot(g,x,y,rand()**6*1.9+.3,'#dcf4ff99')
   if(!(i%44))glow(g,x,y,rand()*70,'#70aaff20')
  }
  for(let j=0;j<6;j++){
   let h=0
   const ridge=[[-500,500]]
   for(let x=-500;x<=500;x+=4){
    h=h*.93+(rand()-.5)*12
    ridge.push([x,75+j*44+Math.sin(x*.008+j)*47+Math.sin(x*.022)*16+h])
   }
   line(g,[...ridge,[500,500]],['#655075','#413964','#302452','#1c193c','#10132a','#070a17'][j],1,true)
  }
  if(city){
   for(let i=0;i<4800;i++){
    const x=rand()*960-480,y=170+rand()*250+Math.cos(x/92)*50
    if(Math.sin(x/56+y/40)+Math.cos(y/22)<-.35)continue
    glow(g,x,y,rand()*5+1,i%7?'#ffac55bf':'#9fceff')
   }
   return
  }
  line(g,[[-500,440],[-200,314],[-50,256],[55,260],[368,370],[500,500],[-500,500]],'#020510',1,true)
  dot(g,0,151,10,'#030713')
  line(g,[[-8,161],[8,161],[15,165],[20,211],[13,213],[10,184],[9,260],[3,260],[0,214],[-5,260],[-12,260],[-10,183],[-15,214],[-21,211],[-16,167]],'#030713',1,true)
 }
 function world(g){
  glow(g,0,0,466,'#148bff');dot(g,0,0,361,'#7edcff')
  g.save();g.beginPath();g.arc(0,0,355,0,tau);g.clip()
  g.fillStyle='#094982';g.fillRect(-360,-360,720,720)
  const coast=[[-255,-101],[-211,-183],[-119,-219],[-89,-181],[36,-162],[80,-88],[151,-74],[95,11],[85,113],[31,165],[8,230],[-45,252],[-83,145],[-119,95],[-111,25],[-144,-20],[-225,-25]]
  line(g,coast,'#408988',1,true)
  line(g,[[95,-200],[222,-197],[261,-128],[156,-90]],'#c79965',1,true)
  line(g,[[-360,-310],[350,-370],[360,-140],[250,-181],[198,-206],[90,-181],[0,-216],[-78,-239],[-181,-218]],'#688878',1,true)
  line(g,[[119,117],[149,70],[135,147],[113,169]],'#618b74',1,true)
  mist(g,-140,-123,175,'#ffbd69',.57)
  for(let i=0;i<430;i++){
   const x=rand()*780-390,y=rand()*720-360
   for(let j=0;j<40;j++)mist(g,x+j*2,y+13*Math.sin((x+j*2)/42)+rand()*16,rand()*21,'#ddfaff35',.4)
  }
  const shade=g.createRadialGradient(-304,-200,50,-300,-180,639)
  ;['#bcffff55','#3767a10a','#02112dae','#010418f6'].forEach((v,i)=>shade.addColorStop(i/3,v))
  g.fillStyle=shade;g.fillRect(-360,-360,720,720)
  for(const [x,y] of [[28,135],[19,158],[-34,224],[66,37],[174,-163],[215,-205],[116,-231]]){
   for(let i=0;i<100;i++)glow(g,x+(rand()+rand()-1)*35,y+(rand()+rand()-1)*22,rand()*3,'#ffbd52')
  }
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
 function layer(i){
  if(layers.has(i))return layers.get(i)
  const el=document.createElement('canvas');el.width=el.height=resolution
  const g=el.getContext('2d');g.scale(resolution/1000,resolution/1000);g.translate(500,500)
  seed=912+i*55
  if(i===0)g.drawImage($('#iris'),-500,-500)
  if(i===1||i===2)terrain(g,i===2)
  if(i===3)world(g)
  if(i===4){
   g.save();g.translate(-262,57);g.scale(.24,.24);world(g);g.restore()
   glow(g,269,-57,60,'#dfedff88');dot(g,269,-57,31,'#dadbe2');dot(g,278,-53,28,'#34384c')
   line(g,[[-166,37],[231,-48]],'#ffc678aa',2)
  }
  if(i===5){
   g.rotate(-.4);g.scale(1,.61)
   ;[50,80,109,154,215,279,353,430].forEach((r,j)=>{
    g.beginPath();g.arc(0,0,r,0,tau);g.strokeStyle='#96cbff62';g.lineWidth=2;g.stroke()
    const a=j*2.4,x=r*Math.cos(a),y=r*Math.sin(a)
    g.save();g.translate(x,y);g.scale(1,1/.61)
    if(j===5){g.beginPath();g.ellipse(0,0,29,6,0,0,tau);g.strokeStyle='#efd093';g.stroke()}
    beacon(g,0,0,[3,5,6,4,15,12,8,8][j],['#feb474','#ffd698','#46b7ff','#ff613d','#edb476','#ffd779','#61ecf0','#498dff'][j])
    g.restore()
   })
   g.scale(1,1/.61);beacon(g,0,0,24,'#ffa344')
  }
  if(i===6){
   for(let k=0;k<160;k++)beacon(g,rand()*960-480,rand()*960-480,rand()**5*3+.4,k%2?'#85bcff':'#ffac76')
   beacon(g,-184,96,6,'#ffb85d');beacon(g,174,-82,5,'#ff5334')
  }
  if(i===7||i===8){
   for(let j=0;j<(i===7?1:36);j++){
    const r=i===7?1020:j<2?356:rand()*58+16
    g.save()
    if(i===8)g.translate(j<2?(j?195:-205):rand()*930-465,j<2?(j?-90:87):rand()*930-465)
    g.rotate(j?rand()*tau:-.47);g.scale(1,j?.36:.67)
    g.drawImage($('#spiral'),-r/2,-r/2,r,r)
    if(i===7)beacon(g,194,119,5,'#ffbe44')
    g.restore()
   }
  }
  if(i>8)web(g,i===10)
  if(i===1||i===2||i===9){
   const mask=g.createRadialGradient(0,0,308,0,0,499)
   mask.addColorStop(0,'#000');mask.addColorStop(1,'#0000')
   g.globalCompositeOperation='destination-in';g.fillStyle=mask
   g.fillRect(-500,-500,1000,1000)
  }
  layers.set(i,el)
  if(layers.size>4)layers.delete(layers.keys().next().value)
  return el
 }
 const points=Array.from({length:525},()=>[rand()*tau,rand(),rand()**5])
 const back=['Here you are. For a moment, a small part of the universe has been looking back at itself.','There you are on the ridge. What will you carry down with you?','One of these lights belongs to someone waiting for you.','The oceans have colour again. Can you find southern Africa?','The distance between two worlds has shrunk to a single breath of light.','Among the travellers circling this star, look for a little blue one.','One warm point in this crowd is the Sun.','On the way home, a whole galaxy becomes a signpost.','Two spirals come into view. Ours is the one on the left.','Choose a filament. Follow it towards the glow of a gathering of galaxies.','Turn around. We’re going to find a single pair of eyes.']
 function render(){
  const [i,f,k]=locate(z),u=f*f*(3-2*f)
  c.fillStyle='#030611';c.fillRect(0,0,1000,1000)
  c.save();c.translate(500,500)
  mist(c,0,0,530,'#18396699')
  for(const [a,b,s] of points){
   const d=(b+20-z*.25)%1,r=d*680
   c.fillStyle='rgba(192,220,255,'+Math.sin(d*Math.PI)*.85+')'
   c.fillRect(r*Math.cos(a),r*Math.sin(a),s*2.8+.6,s*2.8+.6)
  }
  for(const [j,alpha,scale] of [[i+1,u,3.4**(1-u)],[i,1-u,.24**u]]){
   if(alpha<.002)continue
   c.save();c.globalAlpha=alpha;c.rotate((j-i-u)*.18);c.scale(scale,scale)
   c.drawImage(layer(j),-500,-500,1000,1000);c.restore()
  }
  if(inward && z<1){
   const fade=clamp((1-z)/1.5)
   c.globalAlpha=.7*Math.sin(fade*Math.PI)
   c.globalCompositeOperation='lighter'
   for(let n=0;n<95;n++){
    const a=n*2.4,r=105+(n*83)%290
    const x=r*Math.cos(a),y=r*Math.sin(a)
    const nx=x*(1.22-fade*.4),ny=y*(1.22-fade*.4)
    line(c,[[x,y],[nx+22,ny-14],[nx*1.3,ny*1.3]],'#86ddff',1.7)
    glow(c,x,y,16,'#73cfff');dot(c,x,y,3,'#ffffff')
   }
  }
  c.restore()
  if(k!==scene){
   scene=k
   $('#stage').textContent='Illustration　 /　 '+String(k+1).padStart(2,'0')+' of 11'
   $('#place').textContent=stops[k][1]
   if(dir)tone(stops[k][3]+(dir>0?19:12),0,.045,3)
  }
  const caption=inward||returned?back[k]:stops[k][2]
  if($('#voice').textContent!==caption)$('#voice').textContent=caption
  $('#spanSize').textContent=scaleLabel(z)
  $('#power').innerHTML='10<sup>'+z.toFixed(2)+'</sup> m'
  slider.value=z
  slider.setAttribute('aria-valuetext',stops[k][1]+', '+scaleLabel(z))
  $('#nearer').disabled=z<=-2;$('#farther').disabled=z>=+slider.max
  home.disabled=z<=-2
  sail.textContent=dir===1?'Pause':dir===-1?'Travel outward':z>=+slider.max?'Replay outward':z===-2?'Travel out':'Travel farther'
  home.textContent=dir<0?'Pause return':'Return home'
 }
 let inward=false
 function stop(){
  if(dir){dir=0;render()}
 }
 function start(d){
  if(dir===d){stop();return}
  if(paused){paused=false;motion()}
  if(d===1&&z>=+slider.max)z=-2
  dir=d;inward=d<0;returned=false;lastTime=performance.now();render()
  tone(stops[scene][3]-12,0,.06,6)
 }
 sail.onclick=()=>start(1)
 home.onclick=()=>start(-1)
 function seek(next){
  dir=0;inward=returned=false;z=next;render();ping(scene)
 }
 slider.oninput=()=>seek(+slider.value)
 $('#farther').onclick=()=>seek(stops.find(s=>s[0]>z)[0])
 $('#nearer').onclick=()=>seek([...stops].reverse().find(s=>s[0]<z)[0])
 function tick(t){
  if(!dir)return
  const delta=Math.max(0,Math.min(t-lastTime,1200));lastTime=t
  const [i,f]=locate(z)
  const position=Math.max(0,Math.min(end,i+f+dir*delta/(dir>0?5300:3400)))
  const a=Math.min(end-1,Math.floor(position)),v=position-a
  z=position===end?+slider.max:stops[a][0]+v*(stops[a+1][0]-stops[a][0])
  if(position===end||position===0){
   returned=position===0;dir=0
   ;[0,7,12,16,24].forEach((n,j)=>tone(n,.42*j,.038,6))
  }
  render()
 }
 return {tick,stop,enter:render,key:()=>stops[Math.max(scene,0)][3]}
})()
