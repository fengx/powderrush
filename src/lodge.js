// Browser layer for Legend. Save only the memory used at the start of a tape.
const suits=[
 ['Nova','nova'],['Pip','pip'],['Lux','lux'],
 ['Sol','nova','#ffad08','#812842','#ffd863'],['Kite','pip','#204ca9','#fa532e','#54e5ff'],
 ['Vega','lux','#ec3877','#572770','#93ffe0'],['Aspen','pip','#8ebf25','#173957','#ffec77'],
 ['Rune','nova','#212038','#00b8c0','#f45cce']
]
function legendData(){
 try{
   const data=JSON.parse(read('legend4'))
   if(data?.peaks&&typeof data.peaks==='object'&&[data.wins,data.losses].every(v=>Array.isArray(v)&&v.length===8&&v.every(Number.isSafeInteger))&&
      Object.values(data.peaks).every(p=>Array.isArray(p?.stars)&&p.stars.length===3)&&(!data.fall||Array.isArray(data.fall.trail)&&data.fall.trail.length)&&
      (!data.last||Number.isInteger(data.last)&&data.last>=30000&&data.last<42000))return data
 }catch{}
 return {peaks:{},wins:Array(8).fill(0),losses:Array(8).fill(0)}
}
function prepareLegend(s,tape,storm){
 const data=legendData(),l=s.legend
 l.plus=!tape||!!tape.legend?.plus
 const skin=tape?tape.legend?.skin:Number(read('legendSkin'))
 l.skin=suits[skin]?skin:0
 if(l.skin>=3){
   const [,id,suit,helmet,scarf]=suits[l.skin]
   s.rider=id;s.outfit={...Freestyle.crew[id].kit,suit,helmet,scarf,pack:helmet,accent:scarf}
 }
 if(l.plus)s.outfit=Hero.equip(s.outfit,l.skin)
 Legend.restore(s,tape?tape.legend?.memory:{storm,crew:data.crew,wins:data.wins,fall:data.last===s.seed?data.fall:null})
}
function badgesFor(s){
 return [s.legend.vaults>0,s.duels.some(r=>r.win)||!!s.legend.crewResults?.some(r=>r.place===1),!!(s.first.win&&s.legend.medal)]
}
function saveLegend(s){
 const data=legendData(),l=s.legend
 if(l.plus)data.crew=Crew.archive(s)
 data.last=s.seed
 data.fall=l.mistakes.at(-1)
 const p=data.peaks[l.region]??={stars:[false,false,false],best:0}
 p.best=Math.max(p.best,s.score)
 if(l.storm&&s.first.win)p.storm=Math.max(p.storm||0,s.score)
 badgesFor(s).forEach((won,i)=>{if(won)p.stars[i]=true})
 for(const r of s.duels){
   const id=Challengers.names.indexOf(r.rival)
   if(id>=0)data[r.win?'wins':'losses'][id]++
 }
 save('legend4',JSON.stringify(data))
}
function drawMemory(s,project,size){
 const ghost=s.legend.memory?.fall,q=s.course.mountain.current
 if(!Array.isArray(ghost?.trail)||!ghost.trail.length||!q?.locked||q.index!==ghost.i||q.k!==ghost.k||ghost.d-s.d>260||ghost.d-s.d< -30)return
 const [a,b,z]=project(ghost.d,ghost.trail.at(-1)[1]/1000)
 c.save()
 c.globalAlpha=Math.max(0,Math.min(1,(ghost.d-s.d+30)/60,(260-ghost.d+s.d)/60))
 for(const sign of [-1,1]){
   c.save();c.translate(a,b);c.rotate(sign*.46)
   rect(-5*z,-75*z,10*z,75*z,4*z,'#e64a36',white,2*z)
   c.restore()
 }
 const pt=ghost.trail.find(p=>p[0]>s.d+25)
 if(pt&&!reduced){
   const [x,y,k]=project(pt[0],pt[1]/1000)
   c.globalAlpha*=.45
   rider(x,y,size*k,pt[2]/100,0,0,false,{kit:{suit:'#e9a5ff',helmet:'#7245b7'}})
 }
 c.restore()
}
function takeGear(s,act,id){
 const options=Gear.options(s,act*3)
 const item=options.find(o=>o.id===id)||options[0]
 Gear.pick(s,item.id)
 s.legend.picks.push(item.id)
}
function draft(s,act){
 const l=s.legend,options=Gear.options(s,act*3)
 const cards=options.map((o,i)=>[
   '<span class="sigil">'+o.icon+'</span><span><b>'+o.name+'</b><small>'+o.detail+'</small>'+
   (o.fusion?'<em>Pair with '+o.partner+' · '+o.fusion+'</em>':'')+'</span>',()=>{
     if(mode!=='draft'||l.picks.length!==act)return
     takeGear(s,act,o.id);resume();acc=0
     AudioEngine.play({type:o.fusion?'fusion':'gear'})
   }])
 dialog('draft',act?'Upgrade your kit':'Pick your first upgrade',
  '<div class="draftHead">ACT '+(act+1)+' / 3 &nbsp; · &nbsp; '+l.name+'<br><strong>'+Spectacle.preview(s,act*3+2)+'</strong></div>'+
  (act&&s.course.mountain.sections[act*3-1].showpiece?.consequence?'<p>'+s.course.mountain.sections[act*3-1].showpiece.consequence+' · Follow the stars for bonuses</p>':'')+
  '<p>'+(l.storm?'Storm · '+(l.lead??12).toFixed(1)+'s lead. Hold ↑. ':'')+(act?'Pass 2 gates per regular section or lose 1 ♥.':'Pass 2 of 3 gates on each approach and high pass or lose 1 ♥.')+'</p>',
  [...cards,[act?'End run':'Back',()=>act?home():legendMenu(s.seed)]])
}
function legendSummary(s){
 const l=s.legend
 if(!l)return ''
 const kit=Gear.inventory(s)
 const stars=badgesFor(s)
 return '<div class="runLog"><b>'+l.name+' · '+s.seed+'</b><br>'+
  ['Vault','Rival','Finale'].map((n,i)=>(stars[i]?'★ ':'☆ ')+n).join(' · ')+
  (l.storm?'<div>Storm chase · '+(s.first.win?'Escaped':Math.max(0,l.lead??12).toFixed(1)+'s lead')+'</div>':'')+
  (l.penalties?'<div>Gate penalties · −'+l.penalties+' ♥</div>':'')+
  (l.wagered?'<div>All in · '+(l.bet?'In play':l.jackpot?'Banked +'+l.jackpot:'Lost')+'</div>':'')+
  (l.moves?'<div>'+Hero.moves[l.skin][0]+' ×'+l.moves+'</div>':'')+
  (l.plus?Crew.summary(s):'')+
  (s.flow.switchPoints?'<div>Switch +'+s.flow.switchPoints+' · Best chain '+s.flow.switchBest+'</div>':'')+
  (l.keys?' · Key ready':'')+
  (l.redeemed?' · Redemption +1,250':'')+
  (l.scenes||[]).map(r=>'<div>'+(r.won?'✓ ':'× ')+r.name+' '+(r.bonus?'+'+r.bonus:'')+(r.rideLabel?' · '+r.rideLabel+(r.rideBonus?' +'+r.rideBonus:''):'')+'</div>').join('')+
  '<details><summary>Equipment & skills</summary>'+kit.map(o=>'<p>'+o.icon+' '+o.name+' · '+o.detail+'</p>').join('')+
  (l.gearPoints?'<p>Gear points +'+l.gearPoints.toLocaleString()+'</p>':'')+
  (l.delivered?'<p>Relics delivered · '+l.delivered+'</p>':'')+
  '<p>'+['Inferno','Phantom','Tempest'].map((name,i)=>((s.flow.mastered>>i)&1?'✓ ':'○ ')+name).join(' · ')+(s.flow.nova?' · ★ Supernova':'')+'</p>'+
  (l.fuse?'<p>Fusion · '+l.fuse+'</p>':'')+
  '<p>Inferno · Hold ↑ or drag up. Phantom · Center gates and skim edges. Tempest · Land tricks. Earn all three for Supernova.</p>'+
  '<p>X or Brake + Jump · Turn 180°. Pass gates backwards, then turn forward to bank your chain.</p>'+
  '<p>Hold brake through a turn to slide, or on the halfpipe wall to ride it. Brake in the air to shorten a jump. Land on a gold rail to grind.</p></details></div>'
}
function legendMenu(seed){
 const data=legendData()
 const shared=Number(query.get('legend'))
 seed=seed||(Number.isInteger(shared)&&shared>=30000&&shared<42000?shared:data.last||30000)
 const s=Ski.create('descent',seed),l=s.legend
 const [name,,boss,color]=Legend.regions[l.region],p=data.peaks[l.region]
 const total=Object.values(data.peaks).reduce((n,v)=>n+v.stars.filter(Boolean).length,0)
 const old=data.last===seed&&data.fall
 const banner='<div class="legendPoster" style="--peak:'+color+'"><svg viewBox="0 0 360 126" preserveAspectRatio="none" aria-hidden="true">'+
 '<circle cx="276" cy="41" r="27" fill="#ffdc69"/><path fill="#ffffff45" d="M0 90L55 35L89 79L165 22L213 80L307 52L360 93V126H0Z"/>'+
 '<path fill="#b7e6ff" d="M85 126L209 47L241 68L286 20L360 99V126Z"/><path fill="#fff" d="M131 101L209 47L226 59L207 57L174 95ZM186 126L286 20L270 72L275 66L256 98L246 88Z"/>'+
 '<path fill="#132a5377" d="M286 20L348 96L325 82L336 114L277 69L290 71Z"/><path fill="#0a2045" d="M0 79L69 92L139 78L210 116L308 83L360 94V126H0Z"/>'+
 Array.from({length:18},(_,i)=>'<path fill="#0a2045" transform="translate('+(i*22)+' '+(108-i%5*5)+')" d="M-12 4L0 -29L12 4Z"/>').join('')+
 '</svg><span>LEGEND &nbsp; / &nbsp; '+(l.region+1)+' OF 12</span><strong>'+name+'</strong><small>'+Challengers.names[boss]+' · '+data.wins[boss]+'W '+data.losses[boss]+'L</small></div>'
 dialog('legend','The mountain fights back',banner+
 '<div class="peakNav"><button aria-label="Previous region">‹</button><span>'+['Vault','Rival','Finale'].map((k,i)=>(p?.stars[i]?'★ ':'☆ ')+k).join(' &nbsp; ')+'</span><button aria-label="Next region">›</button></div>'+
 '<div class="forecasts">'+[2,5,8].map((i,j)=>'<span><b>ACT '+(j+1)+'</b>'+Spectacle.preview(s,i)+'</span>').join('')+'</div>'+
 '<p>9 forks · 3 upgrades · '+total+'/36 stars<br>'+(p?.best?'Best '+p.best.toLocaleString()+' · Trail '+seed:'Later events change with your route.')+'</p>'+
 (old?'<p>Crossed skis mark your last crash. Pass cleanly for +1,250.</p>':''),
 [['Ski Legend',()=>openDescent(0,seed)],['Shuffle trail',()=>legendMenu(seed-seed%1000+(seed+137)%1000)],
 ['Map & rules',()=>legendRules(s)],['Race suits',()=>legendSkins(seed)],['Storm chase'+(p?.storm?' ★':''),()=>openDescent(0,seed,true)],['Stunt park',()=>stuntMenu()],['Back',home]])
 document.querySelectorAll('.peakNav button').forEach((b,i)=>b.onclick=()=>legendMenu(30000+(l.region+(i?1:11))%12*1000+seed%1000))
}
function challengeTrail(weekly=false){
 const day=Math.floor(Date.parse(Passport.day())/86400000)
 return 30000+Legend.mix(weekly?Math.floor((day+3)/7):day)%12000
}
function legendRules(s){
 const link=new URL(location.href);link.search='?legend='+s.seed
 dialog('legendRules','Trail '+s.seed,Atlas.view(s,true)+
 '<p>Pass 2 gates in each regular section or lose a heart. Take a key left, then steer far left two forks later for a vault. Race on the right by touching the star. At the second fork, earn first aid with 2 gates or try a clean line. Win the last event and finish for a medal.</p>'+
 '<p>Press X or hold Brake and tap Jump to ski backwards. Pass gates, then do another 180° to bank. In high passes, draft behind other racers, clear two gates and beat them to the third. No contact damage.</p>'+
 '<p>Hold ↑ for Inferno, center gates for Phantom, land tricks for Tempest. Earn all three for Supernova.</p>'+
 '<p>Bank left at a lodge. Carry right to double. Once per run, go all in at the far right and take the right fork and hit three gold centers for ×5.</p>'+
 '<p>Storm chase · Start 12 seconds ahead of moving snow. Hold ↑. Win a duel or event for 2 extra seconds. Zero ends the run.</p><p>Send a friend this same mountain</p><a id="mountainLink">Challenge link · '+s.seed+'</a>',
 [['Ski Legend',()=>openDescent(0,s.seed)],['Today’s trail',()=>legendMenu(challengeTrail())],['Weekly trail',()=>legendMenu(challengeTrail(true))],['Back',()=>legendMenu(s.seed)]])
 $('#mountainLink').href=link.href
 $('#mountainLink').textContent=(link.host||'Challenge')+link.search
}
function legendSkins(seed){
 const chosen=Number(read('legendSkin'))||0
 dialog('legendSkins','Race suits','<p>Choose a rider for Legend. Each has a special move.</p><div id="wardrobe"></div>',[['Use regular rider',()=>{save('legendSkin','0');legendMenu(seed)}],['Back',()=>legendMenu(seed)]])
 for(let i=3;i<suits.length;i++){
   const [name,id,suit,helmet,scarf]=suits[i]
   const b=document.createElement('button')
   b.innerHTML='<canvas width="140" height="160"></canvas>'+name+'<small>'+Hero.moves[i][0]+'</small><span>'+Hero.moves[i][1]+'</span>'
   b.setAttribute('aria-pressed',chosen===i)
   $('#wardrobe').append(b)
   const prev=c
   c=b.firstChild.getContext('2d')
   try{rider(77,141,.71,.1,0,0,true,{kit:Hero.equip({...Freestyle.crew[id].kit,suit,helmet,scarf,accent:scarf},i)})}finally{c=prev}
   b.onclick=()=>{save('legendSkin',String(i));legendMenu(seed)}
 }
}
