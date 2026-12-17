const $=s=>document.querySelector(s),pages=[...document.querySelectorAll('section')]
let page=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,angle=0,age=0,prev=0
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
function sky(){
 const b=$('#night'),w=b.width=innerWidth,h=b.height=innerHeight,c=b.getContext('2d')
 glow(c,w*.2,h*.4,w*.6,'#112b4b77')
 glow(c,w*.9,h*.84,w*.52,'#50235044')
 for(let i=0;i<Math.min(2100,w*h/440);i++)dot(c,rand()*w,rand()*h,.22+rand()**6*1.1,'#c0dbff70')
}
sky();window.addEventListener('resize',sky)
const galaxy=$('#spiral').getContext('2d'),eye=$('#iris').getContext('2d')
function create(){
 seed=177
 galaxy.translate(550,550);eye.translate(500,500)
 for(let c of [galaxy,eye])c.globalCompositeOperation='lighter'
 glow(galaxy,0,0,515,'#214e9745')
 glow(eye,0,0,495,'#16568379')
 for(let i=0;i<43000;i++){
  const u=rand(),a=rand()*tau,r=452*u,b=5.8*Math.log(1+u*4)+Math.floor(a/tau*3)*tau/3
  const drift=(rand()+rand()+rand()-1.5)*(.19+u*.36)
  const t=b+drift+(i%5===0?a:0)
  const x=Math.cos(t)*r,y=Math.sin(t)*r
  const colour=u<.24?'#ffb663':i%7===0?'#ff8481':i%3?'#609aff':'#95e4ff'
  if(i%15===0)glow(galaxy,x,y,rand()*42+10,colour+'17')
  const size=rand()**8*1.7+.28
  dot(galaxy,x,y,size,colour+(i%9?'51':'df'))
  if(i%177===0)glow(galaxy,x,y,12,colour+'82')
  const ray=a+.025*Math.sin(14*a+u*6),d=138+u*(243+14*Math.sin(36*a))
  const intensity=Math.sin(386*a+Math.sin(57*a)*5)
  const ink=(u<.22+.12*Math.sin(a*17)?'#e59045':i%6?'#378cbd':'#7afacc')
  eye.strokeStyle=ink+(intensity>0?'55':'14');eye.lineWidth=size*1.5
  eye.beginPath();eye.moveTo(d*Math.cos(ray),d*Math.sin(ray));eye.lineTo((d+rand()*41)*Math.cos(ray+.004),(d+rand()*41)*Math.sin(ray+.004));eye.stroke()
 }
 glow(galaxy,0,0,185,'#ff9457b0');glow(galaxy,0,0,67,'#ffdb88');glow(galaxy,0,0,23,'#ffffff')
 eye.globalCompositeOperation='source-over';dot(eye,0,0,135,'#02040c')
 glow(eye,-92,-106,65,'#d2f5ff8b');dot(eye,-92,-106,17,'#fffcf0')
}
create()
const stars=Array.from({length:3700},()=>[rand()*tau,Math.sqrt(rand())*410,rand(),rand()])
const deep=$('#deep'),exposure=$('#exposure')
let real=false,zoomed=false,chosen=false
function expose(){
 const value=Number(exposure.value)
 $('#lens').hidden=real;deep.hidden=!real
 $('#fieldtype').textContent=real?'01　 /　 Hubble · December 1995':'01　 /　 Simulated star field'
 $('#switch').textContent=real?'Simulated sky':'Hubble Deep Field'
 $('#zoom').hidden=!real
 $('#reticle').hidden=!real||zoomed||value>20
 $('#question').textContent=real?'Vera　“Hold a pin at arm’s length. That tiny head could hide the patch of sky Hubble watched for ten days. How many galaxies do you think it found?”':'Vera　“Pick a dark patch between two stars. If we could collect fainter light, would it still look empty?”'
 if(real){
  deep.style.filter='brightness('+(.02+.98*(value/100)**1.75)+')'
  $('#count').textContent=value>=95?'About 3,000 galaxies':value>=55?'First estimate · 1,500 galaxies':'1995　/　Near the Big Dipper'
  $('#reveal').textContent=(value>=95?'Many galaxies hold billions of stars. Some of this light travelled 10 billion years. Magnify and drag to explore.':value>=55?'Astronomers revised that count. Keep going to the right.':'Slide to reveal Hubble’s finished photograph.')+' Brightness is simulated.'
  return
 }
 $('#reveal').textContent='Drag to rotate this imaginary sky. The controls illustrate a detection threshold. '+(deep.naturalWidth?'':'If the photograph is unavailable, open the NASA original below.')
 const c=$('#lens').getContext('2d')
 c.clearRect(0,0,900,900)
 glow(c,450,450,448,'#24549180')
 let total=0
 for(const [a,r,b,d] of stars){
  if(b*100>value+.4)continue
  total++
  const x=450+Math.cos(a+angle)*r,y=450+Math.sin(a+angle)*r
  const colour=d<.16?'#ffc487':'#aadfff',size=.55+3.7/(1+b*40)
  if(b<.09)glow(c,x,y,size*6,colour+'b9')
  dot(c,x,y,size,colour)
 }
 $('#count').textContent=total.toLocaleString('en')+' simulated stars visible'
}
$('#exposure').oninput=()=>{expose();ping(Number($('#exposure').value)/8)}
expose()
function drag(el,cb){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);cb(e)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))cb(e)}
}
drag($('#field'),e=>{
 const r=$('#field').getBoundingClientRect()
 if(real){
  if(zoomed)deep.style.transformOrigin=100*(e.clientX-r.left)/r.width+'% '+100*(e.clientY-r.top)/r.height+'%'
 }else{angle=(e.clientX-r.left)/r.width*tau;expose()}
})
$('#switch').onclick=()=>{
 chosen=true
 if(!deep.naturalWidth){$('#reveal').textContent='The photograph has not loaded. See the NASA original under the image notes.';return}
 real=!real;expose()
}
$('#zoom').onclick=()=>{
 zoomed=!zoomed;deep.classList.toggle('zoomed',zoomed);deep.style.transform=zoomed?'scale(3)':'none'
 $('#zoom').textContent=zoomed?'Full field':'Magnify 3×'
}
deep.onload=()=>{real=!chosen;expose()}
deep.src='https://science.nasa.gov/wp-content/uploads/2023/07/51220197450-f7f9bb9095-o.jpg'
const source='https://assets.science.nasa.gov/dynamicimage/assets/science/missions/webb/science/2022/10/STScI-01GFNQZAFP4YXE5X0JB9SXBFD9.png?fit=clip&h=618&w=1280'
let loaded=false
function compare(){
 const v=Number($('#compare').value)
 $('#pair').style.setProperty('--x',100-v+'%')
 if(loaded){$('#compare').setAttribute('aria-valuetext',v+' percent Webb');return}
 const c=$('#dust').getContext('2d')
 c.fillStyle='#15132f';c.fillRect(0,0,620,620)
 for(let [a,r,b,d] of stars){
  let x=310+Math.cos(a)*r*.8,y=310+Math.sin(a)*r*.8
  if(d<.88&&x<620*(1-v/100))continue
  dot(c,x,y,.5+b,'#ffeab8')
 }
 for(let i=0;i<28;i++)glow(c,155+Math.sin(i*.26)*80,620-i*18,125,'#b353352c')
 $('#compare').setAttribute('aria-valuetext',v+' percent revealed')
}
$('#compare').oninput=compare
function setLens(v){$('#compare').value=v;compare();ping(v/10)}
$('#visible').onclick=()=>setLens(0);$('#infra').onclick=()=>setLens(100)
drag($('#pair'),e=>{const r=$('#pair').getBoundingClientRect();setLens(100-100*(e.clientX-r.left)/r.width)})
compare()
function fallback(){
 if(loaded)return
 $('#caption').textContent='The telescope image is unavailable here. This simplified drawing illustrates obscuration. Open the NASA link below for the observations.'
 $('#visible').textContent='Visible model';$('#infra').textContent='Infrared model'
 $('#compare').setAttribute('aria-label','Reveal simulated stars')
 $('#pair').closest('section').querySelector('p').textContent='Slide the divide to see the effect of dust in a simplified model.'
}
setTimeout(fallback,8500)
for(let img of [$('#nasa'),$('#webb')])img.src=source
Promise.all([$('#nasa').decode(),$('#webb').decode()]).then(()=>{
 loaded=true;compare()
 $('#observations').hidden=false;$('#dust').hidden=true
 $('#kind').textContent='02　 /　 Telescope observations'
 $('#visible').textContent='Hubble';$('#infra').textContent='Webb'
 $('#caption').textContent='Hubble shows the dust in visible light. Webb’s near-infrared view reveals stars hidden by some of that dust. Both have blind spots.'
}).catch(fallback)
let seconds=0,rate=1,running=false,last=0
function clock(){
 const c=$('#clock').getContext('2d')
 c.clearRect(0,0,1000,620)
 c.font='24px monospace';c.fillStyle='#a3d5ef';c.textAlign='right';c.fillText('EARTH',976,37)
 flights.forEach(([name,d,label,col],i)=>{
  const y=126+143*i,f=Math.min(1,seconds/d),x=82+836*f
  c.font='500 33px system-ui';c.fillStyle='#fff3dc';c.textAlign='left';c.fillText(name,42,y-48)
  c.textAlign='right';c.fillStyle=f===1?'#91f9da':'#c9d8ec';c.font='28px system-ui';c.fillText((f===1?'Arrived · ':'')+label,967,y-48)
  c.fillStyle='#39465f';c.fillRect(82,y-2,836,4)
  c.fillStyle=col;c.fillRect(82,y-3,x-82,6)
  glow(c,82,y,51,col+'88');dot(c,82,y,23,col)
  if(i===0)dot(c,91,y-5,18,'#51566b')
  if(i===3)for(let j=0;j<30;j++)dot(c,82+Math.sin(23*j)*j,y+Math.cos(j)*j,2,'#ffecd9')
  glow(c,918,y,56,f===1?'#89ffdbce':'#488bfc75')
  dot(c,918,y,23,'#70ddfe');dot(c,926,y-4,20,'#1e3f70')
  if(seconds>0){glow(c,x,y,32,'#ffdf9e');dot(c,x,y,8,'#fff')}
 })
 $('#elapsed').textContent=duration(seconds)
 $('#rate').textContent=rate===1?'Real time · 1×':rate===60?'1 minute / second':rate===year?'1 year / second':'1,000 years / second'
 const n=arrivals(seconds)
 $('#remaining').textContent=n===0?'Each row has its own scale. Start at real speed.':n===1?'Sunlight still has '+duration(flights[1][1]-seconds)+' to go.':n===2?'Proxima’s flash is '+(seconds/flights[2][1]*100).toFixed(5)+'% of the way here.':n===3?'The last signal still has '+duration(flights[3][1]-seconds)+' to travel.':'Four signals received.'
}
function controls(){
 $('#launch').textContent=running?'Pause':arrivals(seconds)===4?'Replay':seconds?'Continue':'Send light'
 $('#skip').disabled=arrivals(seconds)===4
 document.querySelectorAll('[data-rate]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.rate)===rate))
}
function stopFlight(){running=false;controls()}
function advance(t){
 const old=arrivals(seconds)
 seconds=Math.min(flights[3][1],t)
 const n=arrivals(seconds)
 if(n!==old||seconds===0){
  $('#thought').textContent=[
   'Send four flashes towards Earth at once. Watch the Moon’s signal arrive, then look at the Sun’s.',
   'Moonlight has arrived. In that same 1.28 seconds, sunlight covered only 0.26% of its journey. Try 1 min/s.',
   'Sunlight arrives after about 499 seconds. Nearly 390 one-way lunar crossings. Try 1 yr/s to meet the next flash.',
   'More than four years have passed. Proxima’s signal is here. Try 1,000 yr/s for the Pillars.',
   'About 6,500 years have passed. Imagine who might be here to receive a reply.'
  ][n]
  if(n>old)tone(28-n*5,0,.07,2)
 }
 if(n===4)stopFlight()
 clock()
}
function tickFlight(){
 const now=performance.now()
 if(running)advance(seconds+(now-last)*rate/1000)
 last=now
}
$('#launch').onclick=()=>{
 if(running){tickFlight();stopFlight();return}
 if(arrivals(seconds)===4){rate=1;advance(0)}
 if(paused){paused=false;motion()}
 running=true;last=performance.now();controls();tone(10)
}
$('#reset').onclick=()=>{rate=1;stopFlight();advance(0)}
$('#skip').onclick=()=>{stopFlight();advance(flights[arrivals(seconds)][1])}
document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{
 tickFlight();rate=Number(b.dataset.rate);controls();clock()
})
let ac,sound=false,bar=0,lastPing=-1e4
function tone(n,delay=0,volume=.045,length=4){
 if(!sound||document.hidden)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.frequency.value=110*2**(n/12)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(volume,t+Math.min(.4,length/8));g.gain.exponentialRampToValueAtTime(.00001,t+length)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+length+.1)
}
function ping(n){
 if(performance.now()-lastPing<110)return
 lastPing=performance.now();tone(12+n,0,.052,1.3)
}
function music(){
 if(!sound||document.hidden)return
 const n=[0,5,7,-2,0][page],melody=[12,19,24,16,26,19,28,24]
 tone(n+melody[bar%8],0,.026,5)
 if(bar%4===0){tone(n-12,0,.055,10);tone(n+7,.4,.034,9)}
 bar++
}
setInterval(music,1700)
$('#audio').onclick=async()=>{
 try{
  ac??=new AudioContext()
  if(sound)await ac.suspend()
  else await ac.resume()
  sound=ac.state==='running'
  $('#audio').setAttribute('aria-pressed',sound)
  $('#audio').textContent=sound?'Sound on':'Sound off'
  if(sound){tone(-9,0,.08,.5);tone(-10,.26,.065,.5);music()}
 }catch{$('#audio').textContent='Audio unavailable'}
}
document.onvisibilitychange=()=>{if(document.hidden)stopFlight();if(sound)document.hidden?ac.suspend():ac.resume()}
function frame(t){
 const delta=Math.min(t-prev,60)
 if(!paused&&delta>=32){
  prev=t;age+=delta
  if(page===0)$('#spiral').style.transform='rotate(-23deg) scaleY(.77) rotate('+age*.000026+'rad)'
  if(page===3&&running)tickFlight()
  if(page===4)$('#iris').style.transform='scale('+(1+.018*Math.sin(age*.001))+')'
 }
 if(!paused)requestAnimationFrame(frame)
}
function motion(){
 $('#motion').textContent=paused?'Resume motion':'Pause motion'
 document.body.classList.toggle('still',paused)
 if(!paused)requestAnimationFrame(frame)
}
$('#motion').onclick=()=>{paused=!paused;if(paused)stopFlight();motion()};motion()
const dialog=$('dialog')
$('#index').onclick=()=>{stopFlight();dialog.showModal()}
$('#close').onclick=()=>dialog.close()
function show(i){
 dialog.close()
 stopFlight();page=i
 pages.forEach((s,j)=>s.hidden=i!==j)
 $('#progress').textContent=['Prologue　 /　 Artistic sky','01　 /　 Perception','02　 /　 Wavelength','03　 /　 Time','04　 /　 Meaning'][i]
 const heading=pages[i].querySelector('h1,h2')
 heading.tabIndex=-1;heading.focus({preventScroll:true});scrollTo(0,0)
 if(i===3){controls();clock()}
 else [0,7,12,16].forEach((n,j)=>tone(n+i,.35*j))
}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>show(Number(b.dataset.page)))
const key='observer.firstlight.note'
try{$('#note').value=localStorage.getItem(key)||''}catch{}
function save(erase){
 try{
  if(erase){localStorage.removeItem(key);$('#note').value=''}
  else localStorage.setItem(key,$('#note').value)
  $('#message').textContent=erase?'Note erased.':'Saved in this browser.'
 }catch{$('#message').textContent='Browser storage is unavailable.'}
}
$('#save').onclick=()=>save(false)
$('#clear').onclick=()=>{if(confirm('Erase this note from the browser?'))save(true)}
