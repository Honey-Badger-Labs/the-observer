const year=31557600,cLight=299792.458
const flights=[
 ['Moon',384400/cLight,'1.28 seconds','#e0e4eb'],
 ['Sun',149597870.7/cLight,'8 min 19 s','#ffb753'],
 ['Voyager 1',86400,'24 hours','#73f3dc'],
 ['Proxima Centauri',4.25*year,'~4.25 years','#ff7756'],
 ['Pillars of Creation',6500*year,'~6,500 years','#bd91f5']
]
function arrivals(t){return flights.filter(f=>f[1]<=t).length}
function duration(t){
 if(t<60)return t.toFixed(2)+' s'
 if(t<3600)return Math.floor(t/60)+' min '+Math.floor(t%60)+' s'
 if(t<259200)return Math.floor(t/3600)+' h '+Math.floor(t%3600/60)+' min'
 if(t<year)return (t/86400).toFixed(1)+' days'
 return (t/year).toLocaleString('en',{maximumFractionDigits:3})+' years'
}
const milestones=flights.flatMap(([,d])=>[d,2*d])
function reached(t){return milestones.filter(d=>d<=t).length}
function echo(t,d){
 const legs=t/d,phase=legs%2
 return {f:phase>=1?2-phase:phase,back:phase>=1,cycles:Math.floor(legs/2)}
}
if(typeof module!=='undefined')module.exports={flights,year,arrivals,duration,echo,milestones,reached}
