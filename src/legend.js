// Legend seeds encode a region and a reproducible route. Each act is three forks.
const Legend=(()=>{
 const node=typeof module!=='undefined'
 const changes=node?require('./aftermath'):Aftermath
 const hero=node?require('./hero'):Hero
 const park=node?require('./park'):Park
 const gear=node?require('./gear'):Gear, show=node?require('./spectacle'):Spectacle
 const forks=node?require('./junctions'):Junctions,rivals=node?require('./challengers'):Challengers
 const regions=[
  ['Pine Valley',3,0,'#136d63'],['Glacier Kingdom',2,4,'#086d94'],['Crimson Peak',6,5,'#b13442'],
  ['Neon Alps',11,3,'#612fa1'],['Thunder Ridge',0,7,'#334275'],['Golden Ridge',9,1,'#a75613'],
  ['Dragon Glacier',14,4,'#105492'],['Volcano Zero',13,2,'#ab302a'],['Cloud City',10,5,'#4356a7'],
  ['Blizzard Basin',12,6,'#056e88'],['Champion Summit',8,0,'#433079'],['Lost Mountain',1,7,'#244963']
 ]
 // A stable integer mixer breaks the short repeating course cycles of ordinary Descent.
 function mix(n){
   n=Math.imul(n^n>>>16,0x7feb352d)
   n=Math.imul(n^n>>>15,0x846ca68b)
   return (n^n>>>16)>>>0
 }
 function init(s){
   const m=s.course.mountain,region=Math.floor((m.seed-30000)/1000)
   const [name,signature,boss]=regions[region]
   s.legend={plus:true,region,name,keys:0,vaults:0,rescues:0,route:[],picks:[],mistakes:[],trail:[],redeemed:0}
   m.band=region<3?0:region<8?1:2
   m.sections.forEach((q,i)=>{
     const n=mix(m.seed*31+i)
     q.index=i;q.showdown=i%3===2
     forks.setup(q,n%30)
     delete q.secret
     if(i%3===0){
       // The first fork in each act offers a vault key or a direct duel.
       const rival=i===6?boss:(boss+1+i+(n%5))%8
       const kind=[0,3,4,2,5,1,3,0][rival]
       q.race={kind,rival,side:1,x:.53,at:q.start+50,marks:0,points:0}
       if(kind===5||kind===1)q.choices[1].k=11
       if(rival===6)q.choices[1].k=12
       if(i===0&&![1,5].includes(kind)&&rival!==6)q.choices[1].k=signature
     }else if(q.showdown){
       // Reserve roomy terrain for the stage mechanics. The key opens a real third branch.
       q.choices=[{k:[12,1,4][n%3],rank:1},{k:[1,4,12][n%3],rank:3}]
     }else if(i===4){
       q.choices[1].k=signature
       if(q.choices[0].k===signature)q.choices[0].k=signature===12?4:12
     }
     q.zoneName=['Approach','High pass','Summit run'][Math.floor(i/3)]
   })
 }
 function restore(s,memory={}){
   const l=s.legend
   l.memory=memory
   if(memory.storm){
     l.storm=true
     l.reserve=12
   }
   for(const q of s.course.mountain.sections){
     const r=q.race
     if(!r)continue
     const level=Math.min(3,memory.wins?.[r.rival]||0)
     r.factor=(r.rival===7?1.04:1)+level*.025
     r.prize=1800+600*level
     if(r.kind===1){r.target=300+50*level;r.label='Land '+r.target}
     if(r.kind===3){r.target=10+level;r.label=r.target+' coins'}
   }
 }
 function directions(q){
   if(q.race)return ['Ancient key',rivals.names[q.race.rival]+' ★']
   if(q.showdown)return ['Refuge · shield','High stakes']
   return ['First aid ♥','Treasure +2k']
 }
 function note(s,emit,name){
   s.legend.notice={title:name,until:s.time+1.65}
   emit('crystal',{name})
 }
 function before(s,emit,...args){
   gear.before(s,emit,...args)
   const l=s.legend,m=s.course.mountain,i=Math.min(8,Math.floor(s.d/1800)),q=m.sections[i]
   if(!q.locked&&q.showdown&&l.keys&&!q.secret)q.secret={k:11,rank:4}
   if(s.tick%8===0)l.trail.push([Math.round(s.d),Math.round(s.x*1000),Math.round(s.lean*100)])
   if(l.trail.length>36)l.trail.shift()
 }
 // Each second of skiing spends a second of lead. Distance and wins earn
 // it back. Draft menus suspend fixed ticks entirely, including the chase.
 function chase(s,emit){
   const l=s.legend
   if(!l.storm||s.outcome)return
   if(s.events.some(e=>e.type==='raceWin'||e.type==='curtain'&&e.won)){
     l.reserve+=2
     note(s,emit,'Storm lead +2s')
   }
   l.lead=l.reserve+s.d/180-s.time
   if(l.lead<=0){
     s.failed=true;s.outcome='Storm caught you'
     emit('alarm',{name:'Snowed in!'})
   }
 }
 function after(s,emit,hurt,launch){
   const l=s.legend,m=s.course.mountain,q=m.current
   if(!q)return
   const t=s.d-q.start
   if(q.locked&&!q.committed){
     q.committed=true
     q.contract=q.rank===4?'Vault':directions(q)[q.side>0?1:0]
     l.route.push(q.contract)
     if(q.race&&q.side<0){
       q.race.done=true
       l.keys++
       m.sections[q.index+2].secret={k:11,rank:4}
       note(s,emit,'Key · Far left in 2 forks')
     }else if(q.showdown){
       if(q.rank===4){
         l.vaults++;s.points+=4000
         note(s,emit,'Vault +4,000 · Ride the walls')
       }else if(q.side<0){
         s.shield=Math.max(2.5,s.shield)
         note(s,emit,'Refuge · Shield 2.5s')
       }
       l.keys=0
     }
   }
   if(q.locked&&!q.showdown&&!q.checked&&t>=854&&!s.outcome){
     q.checked=true
     if(s.gates-q.gates<2){
       q.damage=true;l.penalties=(l.penalties||0)+1
       s.hearts--;s.combo=s.chain=0
       note(s,emit,'Missed 2 gates · −1 ♥')
       if(!s.hearts){s.outcome='Missed two gates';s.failed=true}
     }else if(!q.race&&q.side<0){
       if(s.hearts<3){s.hearts++;s.restored++;l.rescues++;emit('recoverHeart',{name:'First aid +1 ♥'})}
       else{s.shield=Math.max(3,s.shield);note(s,emit,'Full health · Shield 3s')}
     }
   }
   if(q.locked&&!q.race&&!q.showdown&&q.side>0&&!q.paidCache&&t>=970){
     q.paidCache=true
     if(!q.damage){s.points+=2000;note(s,emit,'Clean line +2,000')}
     else note(s,emit,'Cache lost · Hit')
   }
   if(s.events.some(e=>e.type==='crash'||e.type==='land'&&e.grade==='crash')){
     l.mistakes.push({i:q.index,k:q.k,d:Math.round(s.d),trail:l.trail.slice()})
   }
   const ghost=l.memory?.fall
   if(ghost&&q.index===ghost.i&&q.k===ghost.k&&q.locked&&!l.pastGhost&&s.d>=ghost.d+35){
     l.pastGhost=true
     if(!q.damage){s.points+=1250;l.redeemed++;note(s,emit,'Redemption +1,250')}
   }
   gear.after(s,emit,hurt,launch)
   if(l.plus){hero.update(s,emit);changes.update(s,q,emit)}
   show.update(s,emit,hurt,launch)
   if(l.plus&&q.showpiece?.ended===s.time)changes.commit(s,q.showpiece,q)
   chase(s,emit)
   if(l.park)park.finish(s)
 }
 function hint(s,base){
   const l=s.legend,q=s.course.mountain.current
   if(!q||!q.locked||s.outcome||s.crash||s.course.mountain.vault.lodge||s.course.mountain.vault.save)return base
   if(base?.action||base&&base.tone!=='guide')return base
   return show.cue(s)||park.hint(s)||gear.cue(s)||base
 }
 function status(s,text){
   const l=s.legend,q=s.course.mountain.current
   if(!q||s.crash)return text
   if(l.plus&&q.showpiece?.ride){
     const a=q.showpiece
     return a.kind?(node?require('./rides'):Rides).label(a):'Wave +'+a.ride.points+(a.ride.tricks?' · '+a.ride.tricks+' returns':'')
   }
   if(l.plus&&q.showpiece?.village)return 'Rooftops · +'+q.showpiece.village.earned
   if(l.park==='switch')return s.flow.switch?'↶ Switch · +'+s.flow.switchPoints:'Forward · +'+s.flow.switchPoints
   if(q.change&&!q.change.crossed&&!l.bet){
     const z=q.change
     return (z.side<0?'← ':'')+z.name+' +'+(z.won?1250:650)+(z.side>0?' →':'')
   }
   if(!q.locked&&l.bet)return 'All in → Right + 3 gold centers'
   if(!q.locked)return q.secret?'★ Vault · Steer hard left':q.showdown?show.preview(s,q.index):q.race?'Key opens vault in 2 forks':'Right · Stay clean for +2,000'
   if(q.checked&&l.notice?.until>s.time)return l.notice.title
   if(l.receipt?.until>s.time)return l.receipt.title
   if(l.notice?.until>s.time)return l.notice.title
   return l.plus&&!q.crew?.finished?(node?require('./crew'):Crew).status(s)||text:text
 }
 return {regions,init,restore,before,after,hint,status,directions,mix}
})()
if(typeof module!=='undefined')module.exports=Legend
