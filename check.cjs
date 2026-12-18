const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync('dist/index.html','utf8'),js=fs.readFileSync('dist/light.js','utf8')+'\n'+fs.readFileSync('dist/voyage.js','utf8')
new (require('node:vm').Script)(js)
const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(ids).size,ids.length)
for(const [,id] of js.matchAll(/\$\('#([\w-]+)'\)/g))assert(ids.includes(id),id)
assert.equal(html.match(/<section[ >]/g).length,7)
for(let i=0;i<7;i++)assert(html.includes('data-page="'+i+'"'))
assert(!js.includes('fetch('))
assert(js.includes('localStorage.removeItem'))
assert(html.includes('no-referrer'))
console.log('Script, controls, navigation and journal checks passed')
const {flights,arrivals,year}=require('./dist/travel')
assert.equal(flights[0][1].toFixed(2),'1.28')
assert.equal(Math.round(flights[1][1]),499)
assert.equal((100*flights[0][1]/flights[1][1]).toFixed(2),'0.26')
assert.deepEqual([0,1.28,1.29,499,500,4.25*year,6500*year].map(arrivals),[0,0,1,1,2,4,5])
const {echo,milestones,reached}=require('./dist/travel')
for(const [,d] of flights){
 assert.deepEqual(echo(d,d),{f:1,back:true,cycles:0})
 assert.deepEqual(echo(2*d,d),{f:0,back:false,cycles:1})
 assert(Math.abs(echo(1.5*d,d).f-.5)<1e-9)
}
assert.deepEqual(milestones.map(reached),[1,2,3,4,5,6,7,8,9,10])
assert.equal(echo(flights[1][1],flights[0][1]).cycles,194)
assert.deepEqual(milestones.slice(4,6),[86400,172800])
assert.equal(echo(129600,86400).back,true)
assert.equal(milestones.at(-1),13000*year)
console.log('Reflection, direction, counts and milestones passed')
assert.equal(fs.readFileSync('dist/survey.jpg').readUInt16BE(0),0xffd8)
const {stops,locate,scaleLabel}=require('./dist/voyage')
stops.forEach(([z],i)=>{
 assert.equal(locate(z)[2],i)
 assert(!scaleLabel(z).includes('NaN'))
 if(i)assert(z>stops[i-1][0])
})
assert.equal(scaleLabel(-2),'1 cm')
assert.equal(scaleLabel(26.9446),'93B light-years')
console.log('All eleven scale landmarks passed')
// Keep each instrument together, above captions even in single-column layout.
for(const ids of [['field','exposure','dive','switch','question'],['pair','compare','visible','caption'],['clock','launch','data-rate','thought'],['atlas','distance','sail','nearer','voice']]){
 const order=ids.map(id=>html.indexOf(id==='data-rate'?id:'id="'+id+'"'))
 assert(order.every((n,i)=>n>=0&&(!i||n>order[i-1])),ids.join(' → '))
}
const {mounts,project,skyAt}=require('./dist/voyage')
for(let i=0;i<stops.length;i++){
 const z=stops[i][0],frame=project(z)[i]
 assert(Math.hypot(frame.x,frame.y)<1e-8&&Math.abs(frame.s-1)<1e-8)
 for(const d of [-1e-8,1e-8]){
  const next=project(z+d)[i]
  assert(Math.hypot(next.x,next.y)<.001)
 }
}
for(let n=0;n<=600;n++){
 const z=-2+28.9446*n/600,frames=project(z)
 const state=skyAt(z)
 if(z>=7&&z<=17){
  const earth=frames[3],sun=frames[5],[x,y]=state.planets[2]
  assert(Math.hypot(earth.x-sun.x-x*sun.s,earth.y-sun.y-y*sun.s)<1e-7*Math.max(1,sun.s))
 }
 project(26.9446)
 assert.deepEqual(project(z),frames)
 state.links.forEach(([x,y,m],i)=>{
  const p=frames[i+1],q=frames[i]
  assert(Math.hypot(q.x-p.x-p.s*x,q.y-p.y-p.s*y)<1e-8*Math.max(1,p.s))
  assert(Math.abs(p.s/q.s-m)<1e-7)
 })
}
console.log('Camera continuity and nested placement passed')
const moving=fs.readFileSync('dist/voyage.js','utf8')
assert(!moving.includes('layers.delete('))
assert(!moving.includes('function portrait('))
for(let i=0;i<stops.length-1;i++){
 const a=stops[i][0],b=stops[i+1][0]
 let previous=Infinity
 for(let j=0;j<=120;j++){
  const size=project(a+(b-a)*j/120)[i].s
  assert(size<previous)
  previous=size
 }
}
console.log('Monotonic zoom and scene retention checks passed')
const {eras,atBeat,beatAt,cosmicDate,perSecond}=require('./dist/calendar')
assert.equal(cosmicDate(atBeat(0)),'1 Jan · 00:00:00')
assert.equal(cosmicDate(perSecond),'31 Dec · 23:59:59.000')
assert.equal(cosmicDate(0),'31 Dec · 24:00:00')
for(let j=0;j<=1500;j++){
 const t=j/100
 assert(Math.abs(beatAt(atBeat(t))-t)<1e-8)
 if(j)assert(atBeat(t)<atBeat(t-.01))
}
eras.forEach(([age],j)=>assert.equal(atBeat(j),age))
new (require('node:vm').Script)(js+'\n'+fs.readFileSync('dist/calendar.js','utf8'))
console.log('Calendar landmarks, time windows and reversibility passed')
assert.equal(eras.length,16)
assert.equal((48/perSecond).toFixed(3),'0.110')
assert.equal((80/perSecond).toFixed(3),'0.183')
assert(html.includes('class="go nextYear" data-page="5"'))
assert(moving.includes("'Pillars of Creation'"))
for(let n=0;n<4;n++){
 const bytes=fs.readFileSync('dist/sky'+n+'.webp')
 assert.equal(bytes.subarray(8,12).toString(),'WEBP')
}
console.log('Illustrations, lifetime pulse and chapter links passed')
const chapters=html.split('<section').slice(1).map(s=>s.split('</section>')[0])
const bubbles=chapters[0].split('class="chapterBubbles"')[1].split('</nav>')[0]
assert.deepEqual([...bubbles.matchAll(/data-page="(\d+)"/g)].map(m=>+m[1]),[1,2,3,4,5,6])
for(let i=1;i<=4;i++){
 const [controls,below]=chapters[i].split('Next · ')
 assert(controls.includes('data-page="'+(i+1)+'"'))
 assert(below.includes('data-page="'+(i+1)+'"'))
}
console.log('Six shortcuts and both forward routes for chapters 1–4 passed')
