// Years before today are the single source of truth. Calendar windows are linear.
const cosmicAge=13.8e9, perSecond=cosmicAge/31536000
const eras=[
 [cosmicAge,'Before there was a sky','Imagine opening your eyes. Light is everywhere, but it scatters so often that you cannot see into the distance. There is no clear view in any direction.'],
 [cosmicAge-380000,'The fog lifts','Fourteen minutes into January, light can finally travel freely. We still catch that ancient glow as microwaves. The first sunrise is days away.'],
 [13.6e9,'A first spark','Somewhere in the dark, gravity squeezes gas until a star shines. Nobody knows the exact date. Imagine watching that first point of light appear.'],
 [13.4e9,'Islands of light','Little gatherings of stars begin to merge. Some of the light leaving distant galaxies will travel for billions of years before it reaches a tiny patch of Hubble’s detector.'],
 [9e9,'A spiral takes shape','In galaxies like this one, generations of stars make carbon and oxygen. Some die and scatter those elements. The Sun is still more than a hundred calendar days away.'],
 [5e9,'The inheritance','Remember the Pillars? In another cloud like them, gas and grains from older stars will one day become our neighbourhood. Nearly two thirds of the year has passed.'],
 [4.6e9,'Our sunrise','A cloud collapses. A young Sun lights a disc of dust. Watch the grains circling it. Some of that material will become the ground beneath your feet.'],
 [4.5e9,'A world on fire','Earth takes shape through collisions. There are no trees, waves or footprints. For the first eight months of this year there was no Earth at all.'],
 [4e9,'Rain on rock','The surface cools. Water gathers in low places. Follow a drop into the ocean. Almost everything that happens next will be too small to see from orbit.'],
 [3.5e9,'A planet of microbes','Life is already here. Now wait almost eighty calendar days for the next scene. Most of Earth’s living history fits under a microscope.'],
 [510e6,'Eyes in the water','A shadow crosses the seabed. An animal sees it and moves. Long before anyone names a star, sunlight is shaping what living creatures do.'],
 [150e6,'Four days remain','A long neck rises above the ferns. In this forest, the light in the sky is the same sunlight you timed on its way to Earth.'],
 [66e6,'A sky full of fire','An impact ends the reign of the non-avian dinosaurs. Birds survive. Nearly two calendar days still separate this forest from your first breath.'],
 [300000,'Someone looks up','In Africa, our species enters the story. Every human voice you have ever heard belongs to the last twelve minutes of this year.'],
 [perSecond,'One second left','Inside this second we turn telescopes on the sky, walk on the Moon and send Hubble to stare into the dark. The light it collects has travelled for months of this calendar.'],
 [0,'And here you are.','A star made the carbon in your eye. Tonight that eye can look back towards the first stars. How much of this year have you been here to see?']
]
function cosmicDate(left){
 if(left<=0)return '31 Dec · 24:00:00'
 const ms=Math.min(31535999999,Math.floor(31536000000-left/perSecond*1000))
 const d=new Date(Date.UTC(2001,0,1)+ms)
 return d.getUTCDate()+' '+('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getUTCMonth()])+' · '+d.toISOString().slice(11,left<=perSecond?23:19)
}
function eraAt(left){return eras.findLastIndex(e=>left<=e[0])}
function atBeat(p){
 if(Number.isInteger(p))return eras[p][0]
 const i=Math.min(eras.length-2,Math.floor(p)),a=eras[i][0],b=eras[i+1][0]
 return a+(b-a)*(p-i)
}
function beatAt(left){
 const i=Math.min(eras.length-2,eraAt(left))
 return i+(eras[i][0]-left)/(eras[i][0]-eras[i+1][0])
}
if(typeof module!=='undefined')module.exports={eras,atBeat,beatAt,cosmicDate,perSecond}
const calendar=typeof document==='undefined'?null:(()=>{
 const c=$('#epoch').getContext('2d'),bar=$('#when'),play=$('#playYear'),back=$('#rewind')
 let left=cosmicAge,span=31536000,dir=0,last=0,prior=-1
 const windows=[...document.querySelectorAll('[data-span]')]
 const limit=eras.length-1
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 const sheets=[0,1,2,3].map(n=>{
  const img=new Image()
  img.onload=()=>{if(page===5)draw()}
  img.onerror=()=>{if(page===5)draw()}
  img.src='sky'+n+'.webp'
  return img
 })
 const lens=document.createElement('canvas')
 lens.width=880;lens.height=660
 const g=lens.getContext('2d')
 // A moving aperture shares a focal point with the next field.
 const focus=[[.56,.38],[.45,.48],[.34,.33],[.54,.48],[.68,.38],[.53,.51],[.69,.62],[.38,.26],[.49,.55],[.54,.44],[.43,.04],[.61,.26],[.53,.44],[.43,.16],[.45,.31],[.5,.48]]
 const motes=stars.slice(0,150)
 function field(ctx,i,f){
  const img=sheets[i>>2],w=img.naturalWidth/2,h=img.naturalHeight/2
  if(!w){ctx.fillStyle='#080d21';ctx.fillRect(0,0,880,660);return}
  ctx.drawImage(img,(i%2)*w+5,(i>>1)%2*h+5,w-10,h-10,0,0,880,660)
  const [u,v]=focus[i],x=u*880,y=v*660
  ctx.save();ctx.globalCompositeOperation='screen'
  const t=i+f
  if(i===6||i===4||i===3){
   ctx.translate(i===6?466:460,i===6?213:305)
   ctx.rotate(i===6?.27:-.54);ctx.scale(1,i===6?.28:.72)
   for(const [a,r,b,d] of motes){
    const radius=75+r
    const q=a+t*(175/radius)**1.5
    dot(ctx,Math.cos(q)*radius,Math.sin(q)*radius,.8+d*2,b>.5?'#fff2bfb0':'#c2eaff99')
   }
  }else if(i===12){
   for(const [a,r,b,d] of motes.slice(0,42)){
    const age=(b+f*.9)%1,h=age*age*350
    ctx.globalAlpha=Math.sin(age*Math.PI)
    ctx.beginPath();ctx.moveTo(250+730*d-h*1.2,h);ctx.lineTo(250+730*d-h*1.2+35*age,h-29*age)
    ctx.strokeStyle='#ffb04e';ctx.lineWidth=1+a*.25;ctx.stroke()
   }
  }else if(i!==15){
   for(const [a,r,b,d] of motes){
    const water=i===9||i===10
    const px=880*b+Math.sin(t*3+a)*d*(water?42:3)
    const py=water?(d*660+660-f*(55+r*.33))%660:r*(i>=11?.8:1.6)
    ctx.globalAlpha=(.5+.45*Math.cos(t*6+a))*d
    if(water)glow(ctx,px,py,2+9*d,'#77eade')
    else if(i<6||i>12)dot(ctx,px,py,.5+d*1.5,'#ffefda')
    else glow(ctx,px,py-f*60,3+9*d,'#ffb751')
   }
  }
  ctx.restore()
  if(i===2||i===0||i===5)glow(ctx,x,y,125+55*Math.cos(t*5),'#ffe2bf55')
 }
 function paint(p){
  const i=Math.floor(p),f=p-i,open=ease((f-.52)/.48)
  const [u,v]=focus[i],x=u*880,y=v*660
  field(c,i,f)
  if(open>0&&i<limit){
   field(g,i+1,f-1)
   const radius=open*1190
   const mask=g.createRadialGradient(x,y,Math.max(0,radius-180),x,y,radius+50)
   mask.addColorStop(0,'#fff');mask.addColorStop(1,'#fff0')
   g.globalCompositeOperation='destination-in';g.fillStyle=mask;g.fillRect(0,0,880,660)
   g.globalCompositeOperation='source-over'
   c.globalAlpha=ease(open*6);c.drawImage(lens,0,0);c.globalAlpha=1
  }
  $('#lost').hidden=!!sheets[i>>2].naturalWidth
  if(!$('#lost').hidden)$('#lost').textContent=eras[i][1]
 }
 const pitch=()=>[0,-5,7,2,5,0,7,-5,2,4,7,9,-7,0,5,0][Math.max(0,prior)]
 let currentNote=-1
 function stop(){
  dir=0;play.textContent=left===0?'Replay':left===cosmicAge?'Play year':'Play'
  back.textContent='Rewind'
 }
 function draw(){
  const p=beatAt(left),i=eraAt(left)
  paint(p)
  if(i!==prior){
   prior=i
   $('#headline').textContent=eras[i][1];$('#story').textContent=eras[i][2]
   $('#sceneNo').textContent=String(i+1).padStart(2,'0')+' / 16'
   $('#legend').textContent=['The gold line tracks the full year. Drag the picture to move between moments.','One calendar day spans about 38 million years.','A minute on this clock holds more than 26,000 years.','One calendar second holds about 438 years.'][i>=14?3:i>=13?2:i>=10?1:0]
   $('#life').hidden=i<14
   if(i===limit&&dir)[0,7,12,16,24].forEach((n,j)=>tone(n,j*.53,.05,6))
  }
  const note=Math.floor(p*4)
  if(dir&&note!==currentNote){
   currentNote=note
   if(i<limit&&i!==1){
    tone(pitch()+[12,19,24,16][note%4],0,.034,4)
    if(note%4===0){tone(pitch()-12,0,.052,8);tone(pitch()-5,.17,.025,6)}
   }
  }
  $('#date').textContent=cosmicDate(left)
  $('#ago').textContent=left===0?'Present day':(left>=1e9?(left/1e9).toFixed(3)+' billion':left>=1e6?(left/1e6).toFixed(2)+' million':left<1?'Less than one':Math.round(left).toLocaleString('en'))+(left<=1?' year ago':' years ago')
  $('#yearTrack i').style.width=(100-100*left/cosmicAge)+'%'
  bar.value=Math.round(1e6*(1-left/(span*perSecond)))
  bar.setAttribute('aria-valuetext',$('#date').textContent+', '+$('#ago').textContent)
  $('#previous').disabled=back.disabled=left===cosmicAge
  $('#next').disabled=left===0
  windows.forEach(w=>w.setAttribute('aria-pressed',span===+w.dataset.span))
  $('#windowName').textContent=span===31536000?'Full year':({86400:'Last day',3600:'Last hour',1:'Last second'})[span]
 }
 function setMoment(t){
  left=t
  span=[1,3600,86400,31536000].find(s=>left<=s*perSecond)
 }
 function jump(n){
  const p=beatAt(left)
  const dest=n>0?Math.floor(p)+1:Math.ceil(p)-1
  setMoment(atBeat(Math.max(0,Math.min(limit,dest))))
  stop();draw();ping(prior)
 }
 $('#previous').onclick=()=>jump(-1)
 $('#next').onclick=()=>jump(1)
 bar.oninput=()=>{left=(1-bar.value/1e6)*span*perSecond;stop();draw();ping(prior)}
 windows.forEach(w=>w.onclick=()=>{
  span=+w.dataset.span;left=span*perSecond;stop();draw()
 })
 let grab
 c.canvas.onpointerdown=e=>{
  if(e.button!==0)return
  stop();grab=[e.clientX,beatAt(left)];c.canvas.setPointerCapture(e.pointerId)
 }
 c.canvas.onlostpointercapture=()=>{grab=null}
 c.canvas.onpointermove=e=>{
  if(!grab)return
  const p=grab[1]+2*(e.clientX-grab[0])/c.canvas.clientWidth
  setMoment(atBeat(Math.max(0,Math.min(limit,p))));stop();draw()
 }
 function start(d){
  if(dir===d){stop();return}
  if(d>0&&!left)setMoment(cosmicAge)
  if(paused){paused=false;motion()}
  dir=d;last=performance.now();play.textContent=d>0?'Pause':'Play';back.textContent=d<0?'Pause':'Rewind';draw()
 }
 play.onclick=()=>start(1);back.onclick=()=>start(-1)
 function tick(t){
  if(!dir||t<=last)return
  const p=Math.min(limit,Math.max(0,beatAt(left)+dir*Math.min(250,t-last)/6400));last=t
  setMoment(atBeat(p));draw();if(!left||left===cosmicAge)stop()
 }
 const years=$('#years'),blink=$('#blink')
 let flash
 years.oninput=()=>{
  const sec=years.valueAsNumber/perSecond
  blink.disabled=!years.value||!years.validity.valid
  $('#moment').textContent=blink.disabled?'1–125 years':sec.toFixed(3)+' s'
  $('#lifeLine i').style.width=blink.disabled?'0':100*sec+'%'
  $('#felt').textContent=''
 }
 years.oninput()
 blink.onclick=()=>{
  stop()
  const duration=years.valueAsNumber/perSecond
  clearTimeout(flash);$('#life').classList.add('pulse')
  $('#felt').textContent='Now'
  tone(7,0,.09,.12);tone(19,duration,.09,.15)
  flash=setTimeout(()=>{$('#life').classList.remove('pulse');$('#felt').textContent='That was it.'},duration*1000)
 }
 let visited=false
 function enter(){
  draw()
  if(!visited&&!paused)start(1)
  visited=true
 }
 return {draw,stop,tick,pitch,enter}
})()
if(typeof document!=='undefined'){
 const band=$('#band')
 band.oninput=()=>{
  const c=$('#bands').getContext('2d'),v=band.value/100
  c.fillStyle='#080b20';c.fillRect(0,0,700,300)
  for(const [a,r,b,d] of stars){
   const x=350+r*Math.cos(a),y=150+r*Math.sin(a)
   if(y<0||y>300)continue
   const depth=Math.exp(-(((y-145-70*Math.sin(x*.01))/66)**2))
   c.globalAlpha=d>.95?1:Math.exp(-6*depth*(1-.92*v))
   if(b>.94)glow(c,x,y,12,'#ffc48f')
   dot(c,x,y,.4+1.6*b,b>.5?'#fff4de':'#b1e4ff')
  }
  c.globalAlpha=1
 }
 band.oninput()
}
