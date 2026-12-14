// A course unit is 25 cm. The HUD, achievements and records share this conversion.
const Passport=(()=>{
 const free=typeof module==='undefined'?Freestyle:require('./tricks')
 const kmh=s=>Math.round((s.id==='tour'?100:s.speed)*.9*s.timeScale)
 const day=()=>new Date().toISOString().slice(0,10)
 const styles={
   classic:{name:'Team colors',kit:{}},
   storm:{name:'Storm',kit:{suit:'#234067',pack:'#39e5fa',scarf:'#41edcf',skis:'#03dbca',lens:'#40fff1',mark:'bolt'}},
   mango:{name:'Mango',kit:{suit:'#ff9833',pack:'#831c58',scarf:'#f83c72',skis:'#fb3672',lens:'#fedb42',mark:'stripe'}}
 }
 const goals=[
  ['coins',20,'Collect 20 coins','Ice helmet','helmet','#2ce1e8','reward'],
  ['chain',3,'Link 3 gates','Mint scarf','scarf','#30e7ae','reward'],
  ['secret',1,'Find a secret','Penguin','character','penguin','world0'],
  ['passes',5,'Pass 5 skiers','Sunset goggles','lens','#fa39aa','traffic'],
  ['speed',150,'Reach 150 km/h','Rocket skis','skis','#48faff','world8'],
  ['escape',1,'Escape an avalanche','Aurora trail','trail','#9e43ff','chase'],
  ['master',3,'Land 3 different tricks','Astronaut','character','astronaut','tricks'],
  ['perfect',3,'3 perfect landings','Electric suit','suit','#7843fc','tricks'],
  ['chain',20,'Link 20 gates','Robot','character','robot','world1'],
  ['stars',4,'Win 4 event passes','Glacier board','board',true,'event1'],
  ['summits',12,'Clear 12 peaks','Yeti','character','yeti','world0']
 ]
 function load(raw,legacy){
   let p
   try{p=JSON.parse(raw)}catch{}
   if(p?.version!==2||!['records','progress','gear','wins','moves','days'].every(k=>p[k]&&typeof p[k]==='object'&&!Array.isArray(p[k]))||!Number.isInteger(p.peaks)||p.peaks<0||p.peaks>12)
     p={version:2,records:{},progress:{},gear:{},wins:{},moves:{},days:{},peaks:0}
   if(!Object.hasOwn(styles,p.style))p.style='classic'
   if(!Object.hasOwn(free.crew,p.rider))p.rider='nova'
   if(p.rules!==3){
     // Keep the old leaderboard readable without comparing incompatible runs.
     for(const id of Object.keys(p.records)){
       if(id==='legacy'||id.startsWith('daily-'))continue
       p.records['v3.0/'+id]=p.records[id]
       delete p.records[id]
     }
     p.rules=3
   }
   if(Number(legacy)>0&&Number.isFinite(+legacy)&&!p.records.legacy)p.records.legacy=Math.max(+legacy,p.records.legacy||0)
   for(const key of Object.keys(p.records))if(!Number.isSafeInteger(p.records[key])||p.records[key]<0)delete p.records[key]
   return p
 }
 function observe(s){
   s.peak=Math.max(s.peak||0,kmh(s))
   for(const e of s.events)if(e.type==='land'&&e.bonus>0){
     if(e.grade==='perfect')s.precision=(s.precision||0)+1
     if(!s.highlight||e.bonus>s.highlight.bonus)s.highlight={tick:s.tick,bonus:e.bonus,name:e.name}
     for(const m of e.moves)(s.learned??=new Set()).add(m)
   }
 }
 const earned=(p,i)=>p.progress[goals[i][0]]>=goals[i][1]
 function outfit(p,preview){
   const rider=free.crew[p.rider]||free.crew.nova
   const kit={...rider.kit,...styles[p.style]?.kit}
   goals.forEach(([, , , ,key,v],i)=>{if(earned(p,i)&&p.gear[key]===i)kit[key]=v})
   if(preview!=null){
     const slot=goals[preview][4]
     if(slot==='skis')delete kit.board
     if(slot==='board')delete kit.skis
     kit[slot]=goals[preview][5]
   }
   if(kit.character){delete kit.crest;if(!earned(p,0)||p.gear.helmet!==0)delete kit.helmet}
   return kit
 }
 function task(date){return [20,25,30][Math.floor(Date.parse(date)/86400000)%3]}
 function finish(p,s,date=day(),key=s.id){
   const before=goals.map((_,i)=>earned(p,i)),notes=[]
   const success=!!s.first.win
   if(success&&s.id==='world'+p.peaks){p.peaks++;notes.push(p.peaks===12?'All peaks cleared':'Peak '+(p.peaks+1)+' unlocked')}
   if(success&&s.first.prize)p.wins[s.id]=true
   for(const m of s.learned||[])p.moves[m]=(p.moves[m]||0)+1
   const stats={coins:s.coins,chain:s.bestChain,secret:s.found.length,passes:s.passes,speed:s.peak,
    escape:+(success&&s.started&&s.course.show!==4||!!s.first.escaped),perfect:s.precision,
    master:Object.keys(p.moves).length,stars:Object.keys(p.wins).length,summits:p.peaks}
   for(const [k,v] of Object.entries(stats))p.progress[k]=Math.max(p.progress[k]||0,v||0)
   if(!p.days[date]&&s.coins>=task(date)){p.days[date]=true;notes.push('Daily medal')}
   goals.forEach((g,i)=>{if(!before[i]&&earned(p,i))notes.push(g[3])})
   if(s.score>(p.records[key]||0)){p.records[key]=s.score;s.record=true;notes.push('Personal best')}
   return notes
 }
 return {styles,load,finish,kmh,observe,earned,goals,outfit,day,task}
})()
if(typeof module!=='undefined')module.exports=Passport
