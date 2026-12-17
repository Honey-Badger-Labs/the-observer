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
function expose(){
 const c=$('#lens').getContext('2d'),value=Number($('#exposure').value)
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
drag($('#lens'),e=>{angle=e.offsetX/$('#lens').clientWidth*tau;expose()})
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
const path=[
 ['The Sun','About 8 minutes','By the time you see sunlight cross the kitchen table, it has already spent several minutes in space.',12],
 ['Proxima Centauri','About 4.25 years','Think back four birthdays. Light reaching us from our nearest stellar neighbour was already on its way.',5],
 ['The Pillars of Creation','About 6,500 years','The light in that image left the nebula before the first Egyptian pyramids were built. What might the pillars look like today?',0]
]
function clock(t){
 const c=$('#clock').getContext('2d'),i=Number($('#distance').value),r=[106,256,400][i]
 c.clearRect(0,0,900,900)
 for(let n of [106,256,400]){
  c.strokeStyle=n===r?'#9aceffad':'#739dc244';c.lineWidth=2
  c.beginPath();c.arc(450,450,n,0,tau);c.stroke()
 }
 glow(c,450,450,89,'#3f9dffad');dot(c,450,450,27,'#62d7e9');dot(c,460,445,23,'#102444')
 c.save();c.translate(450,450);c.rotate([-.7,-2.2,-.95][i])
 glow(c,r,0,92,'#ff944abb');dot(c,r,0,16,'#fffac3')
 const x=r*(1-(t/(1800+i*1500))%1)
 c.fillStyle='#ffdaa477';c.fillRect(x,0,r-x,2)
 glow(c,x,0,20,'#ffb455');dot(c,x,0,5,'white');c.restore()
}
function changeTime(){
 const [name,delay,thought,n]=path[$('#distance').value]
 $('#object').textContent=name;$('#delay').textContent=delay;$('#thought').textContent=thought
 $('#distance').setAttribute('aria-valuetext',name+', '+delay)
 clock(age);ping(n)
}
$('#distance').oninput=changeTime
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
document.onvisibilitychange=()=>{if(sound)document.hidden?ac.suspend():ac.resume()}
function frame(t){
 const delta=Math.min(t-prev,60)
 if(!paused&&delta>=32){
  prev=t;age+=delta
  if(page===0)$('#spiral').style.transform='rotate(-23deg) scaleY(.77) rotate('+age*.000026+'rad)'
  if(page===3)clock(age)
  if(page===4)$('#iris').style.transform='scale('+(1+.018*Math.sin(age*.001))+')'
 }
 if(!paused)requestAnimationFrame(frame)
}
function motion(){
 $('#motion').textContent=paused?'Resume motion':'Pause motion'
 document.body.classList.toggle('still',paused)
 if(!paused)requestAnimationFrame(frame)
}
$('#motion').onclick=()=>{paused=!paused;motion()};motion()
const dialog=$('dialog')
$('#index').onclick=()=>dialog.showModal()
$('#close').onclick=()=>dialog.close()
function show(i){
 dialog.close()
 page=i
 pages.forEach((s,j)=>s.hidden=i!==j)
 $('#progress').textContent=['Prologue　 /　 Artistic sky','01　 /　 Perception','02　 /　 Wavelength','03　 /　 Time','04　 /　 Meaning'][i]
 const heading=pages[i].querySelector('h1,h2')
 heading.tabIndex=-1;heading.focus({preventScroll:true});scrollTo(0,0)
 if(i===3)changeTime()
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
