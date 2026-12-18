// Years before today are the single source of truth. Calendar windows are linear.
const cosmicAge=13.8e9, perSecond=cosmicAge/31536000
const eras=[
 [cosmicAge,'The first morning','There is no sunrise yet. Space itself is expanding. The young universe is so hot that light keeps scattering off free electrons.'],
 [cosmicAge-380000,'Light breaks free','Atoms form and the fog clears. The light released into that clear sky still reaches us today as microwaves.'],
 [13.6e9,'The first stars','Imagine the first light since the long dark. Inside stars, the ingredients of future worlds begin to accumulate.'],
 [12e9,'A city of stars','Follow one bright knot. Gravity draws stars into galaxies. The spiral taking shape here is an imagined home for a future Sun.'],
 [4.6e9,'A star of our own','A cloud collapses. A disc of gas and dust circles the young Sun. Grains collide and stick together.'],
 [4.5e9,'A world takes shape','One of these worlds will be ours. Let the surface cool and watch an ocean take the place of molten rock.'],
 [3.5e9,'A living ocean','For most of the remaining year, the inhabitants of Earth are too small to see from here.'],
 [66e6,'An altered sky','An impact ends the age of the non-avian dinosaurs. Birds survive. There are still nearly two calendar days to go.'],
 [300000,'Someone looks up','Homo sapiens appears in Africa. Our entire species has less than twelve minutes left on the clock.'],
 [perSecond,'One second left','About 438 years fit in this last second. Somewhere in that sliver, someone first turns a telescope towards the stars.'],
 [0,'You are here','The year ends with you looking back. If you could send one observation into the next second, what would you say?']
]
function cosmicDate(left){
 if(left<=0)return '31 Dec · 24:00:00'
 const ms=Math.min(31535999999,Math.floor(31536000000-left/perSecond*1000))
 const d=new Date(Date.UTC(2001,0,1)+ms)
 return d.getUTCDate()+' '+('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[d.getUTCMonth()])+' · '+d.toISOString().slice(11,left<=perSecond?23:19)
}
function eraAt(left){return eras.findLastIndex(e=>left<=e[0])}
function atBeat(p){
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
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 const dust=stars.slice(0,1750)
 function paint(p){
  const clear=ease(p/2.17),form=ease((p-1.3)/2),earth=ease((p-4)/1.6),near=ease((p-5.7)/2.35)
  c.fillStyle='#040719';c.fillRect(0,0,880,680)
  c.save();c.translate(440,340)
  c.globalAlpha=1-clear
  c.fillStyle='#ae4828';c.fillRect(-440,-340,880,680)
  glow(c,0,0,620,'#fff4ac')
  for(const [a,r,b] of dust.slice(0,90))glow(c,Math.sin(a+p*.25)*r,Math.cos(a+p*.25)*r,135,b>.45?'#ffcc6540':'#621c4c33')
  c.globalAlpha=1
  const rise=near*190
  glow(c,0,-rise,460,'#373f8055')
  c.save();c.translate(0,-rise);c.rotate(-.45);c.scale(1,1-.45*form)
  for(const [a,r,b,d] of dust){
   const arm=(a<Math.PI?0:Math.PI)+r*.013+p*.56+(b-.5)*.85
   const q=a+(arm-a)*form,rad=r*(1.45-.5*form+.24*earth)
   const x=rad*Math.cos(q),y=rad*Math.sin(q)
   c.globalAlpha=ease((p-1.84-b*.6)*4)*(.28+.72*d)
   if(d>.96)glow(c,x,y,12,b>.4?'#96dfff':'#ffbe88')
   dot(c,x,y,.55+d*d*1.65,b>.3?'#cbebff':'#ffd4a1')
  }
  c.globalAlpha=ease(p-2)
  glow(c,0,0,210,'#ff9d45');glow(c,0,0,84,'#fff9cf')
  dot(c,0,0,2+29*ease(p-3),'#fff8da')
  c.restore()
  if(earth){
   const r=earth*(196+near*710),y=350+near*666-r*.05
   const cool=ease((p-5)/1.02)
   c.save();c.translate(0,y);c.scale(r,r)
   const haze=c.createRadialGradient(0,0,.96,0,0,1.14)
   haze.addColorStop(0,'#94faff');haze.addColorStop(1,'#248cff00')
   dot(c,0,0,1.14,haze)
   c.beginPath();c.arc(0,0,1,0,tau);c.clip()
   const ocean=c.createLinearGradient(0,-1,0,.55)
   ocean.addColorStop(0,'#ebffff');ocean.addColorStop(.055,'rgb('+Math.round(243-220*cool)+',123,'+Math.round(46+162*cool)+')');ocean.addColorStop(.55,'#101735');ocean.addColorStop(1,'#030617')
   c.fillStyle=ocean;c.fillRect(-1,-1,2,2)
   for(const [a,h,b,d] of dust.slice(0,420)){
    const lat=h/205-1,lon=a+p*.74
    if(Math.cos(lon)<0)continue
    c.fillStyle=b>.7?'#ffffff55':cool>.6?'#60a69499':'#ffaf4255'
    c.beginPath();c.ellipse(Math.sin(lon)*Math.sqrt(1-lat*lat),lat,.12*d,.022*d,.12,0,tau);c.fill()
   }
   c.restore()
  }
  if(p>=7&&p<7.55){
   const v=(p-7)/.55;c.globalAlpha=Math.sin(v*Math.PI);glow(c,-240+v*145,-100+v*280,110,'#ff934f');c.globalAlpha=1
  }
  if(near){
   c.save();c.translate(0,335-155*near);c.fillStyle='#020512'
   c.beginPath();c.moveTo(-450,220)
   for(let x=-450;x<=450;x+=5)c.lineTo(x,Math.abs(x)*.27+Math.sin(x*.028)*20+Math.cos(x*.095)*5)
   c.lineTo(450,220);c.fill()
   if(p>=8){
    c.scale(ease((p-8)*2),ease((p-8)*2))
    dot(c,0,-67,8,'#020512')
    c.fillRect(-9,-60,18,36)
    c.strokeStyle='#020512';c.lineWidth=7;c.beginPath();c.moveTo(-9,9);c.lineTo(0,-37);c.lineTo(10,10);c.stroke()
   }
   c.restore()
  }
  c.restore()
 }
 function stop(){dir=0;play.textContent=left===0?'Replay':'Play';back.textContent='Rewind'}
 function draw(){
  const p=beatAt(left),i=eraAt(left)
  paint(p)
  if(i!==prior){
   if(dir){tone(eras.length-i+7);if(!left)[7,14,19,23].forEach((n,j)=>tone(n,j*.32,.055,5))}
   prior=i
   $('#headline').textContent=eras[i][1];$('#story').textContent=eras[i][2]
  }
  $('#date').textContent=cosmicDate(left)
  $('#ago').textContent=left===0?'Present day':(left>=1e9?(left/1e9).toFixed(3)+' billion':left>=1e6?(left/1e6).toFixed(2)+' million':left<1?'less than one':Math.round(left).toLocaleString('en'))+(left<=1?' year ago':' years ago')
  bar.value=Math.round(1e6*(1-left/(span*perSecond)))
  bar.setAttribute('aria-valuetext',$('#date').textContent+', '+$('#ago').textContent)
  back.disabled=left===cosmicAge
  windows.forEach(w=>w.setAttribute('aria-pressed',span===+w.dataset.span))
  $('#legend').textContent='Illustration · '+(span===31536000?'Full year':'Final '+({86400:'day',3600:'hour',1:'second'})[span])+' · Playback changes speed. Use the slider for uniform time.'
 }
 bar.oninput=()=>{left=(1-bar.value/1e6)*span*perSecond;stop();draw();ping(prior)}
 windows.forEach(w=>w.onclick=()=>{
  span=+w.dataset.span;left=span*perSecond;stop();draw()
 })
 function start(d){
  if(dir===d){stop();return}
  if(d>0&&!left)left=span*perSecond
  if(paused){paused=false;motion()}
  dir=d;last=performance.now();play.textContent=d>0?'Pause':'Play';back.textContent=d<0?'Pause':'Rewind';draw()
 }
 play.onclick=()=>start(1);back.onclick=()=>start(-1)
 function tick(t){
  if(!dir||t<=last)return
  const p=Math.min(10,Math.max(0,beatAt(left)+dir*Math.min(250,t-last)/5400));last=t
  left=atBeat(p)
  if(left>span*perSecond)span=31536000
  draw();if(!left||left===cosmicAge)stop()
 }
 return {draw,stop,tick,pitch:()=>[0,2,5,7,9,7,5,2,0,-2,0][Math.max(0,prior)]}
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
