// Expedition equipment lives only on the run. Even and odd neighbours form a set.
const Gear=(()=>{
 const mountain=typeof module==='undefined'?Mountain:require('./mountain')
 const cards=[
   ['magnet','◎','Gravity core','Twice the coin reach'],
   ['lightning','ϟ','Lightning jar','+600 every 10 coins'],
   ['spring','↥','Spring skis','15% more airtime'],
   ['wings','✦','Eagle wings','+70% air steering'],
   ['turbo','»','Rocket bindings','12% faster in a tuck'],
   ['fire','♨','Fire skis','+35% charge in a tuck'],
   ['insurance','◈','Vault cover','Keep half a dropped purse'],
   ['shield','⬡','Ice helmet','Block the next hit once'],
   ['edges','✧','Diamond edges','+14% ground turning'],
   ['lens','⊙','Bullseye','+300 per perfect gate'],
   ['risk','◆','Black pass','+45 per hard route coin'],
   ['odds','♠','High roller','+25% on banked purses'],
   ['boots','▥','Snowshoes','Full speed in powder'],
   ['wax','❄','Arctic wax','Triple grip response on ice'],
   ['beacon','✚','Rescue beacon','First time at 1 ♥, heal 1'],
   ['rally','♥','Last stand','2× charge below 3 ♥'],
   ['pilot','⌁','Sky pilot','+500 per perfect launch'],
   ['film','◉','Trick camera','Double landed trick points'],
   ['nimble','✺','Glide fins','+35% turn response'],
   ['thread','↔','Needle eye','+450 per near miss'],
   ['battery','ϟ','Capacitor','+25% style charge'],
   ['pulse','☀','Sunburst','+900 per mode activation'],
   ['silver','✶','Silver lining','+25 per coin'],
   ['chain','∞','Coin chain','10 in a row pull coins for 3s'],
   ['gold','♛','Gold fever','Double relic points'],
   ['compass','✥','Treasure compass','Collect relics from any lane'],
   ['boost','➤','Jet exhaust','+80 per coin in a mode'],
   ['steam','♨','Steam core','Pull all coins in a mode'],
   ['bounty','⚑','Race bounty','+2,500 per duel win'],
   ['flare','★','Star flare','+350 per skill move, 2s rest'],
   ['steady','≋','Steady hand','Three gate streak pulls coins for 4s'],
   ['brake','↓','Skid plates','+25% turning while braking'],
   ['clinic','✚','First aid','Heal 1 now or gain a shield at full ♥'],
   ['charge','◴','Quick reset','Crashes pull coins for 5s'],
   ['vault','▣','Safe deposit','Bank +100 per gate'],
   ['secret','☘','Trail guide','+1,000 entering an easy line']
 ].map(([id,icon,name,detail],i)=>({id,icon,name,detail,i}))
 const sets=['Every 10 coins fire a 4s magnet','Perfect air tricks earn +1,500','Tuck pulls all coins',
   'Full dropped purse cover','Perfect gates pull coins for 3s','+50% bank bonus instead of 25%',
   'All snow builds charge 50% faster','At 1 ♥ block a hit once','Tricks pay triple instead',
   'Near misses grant 2s invulnerability','Each mode grants a shield','Every 10 coins give +900',
   'Relic pickups grant a shield','Mode coins add +180 instead','Duel wins restore 1 ♥',
   'Braking pulls all coins','Crashes grant 4s protection','Every gate adds +200 instead']
 const byId=Object.fromEntries(cards.map(c=>[c.id,c]))
 function describe(c,owned){
   const pair=cards[c.i^1]
   return owned.includes(pair.id)?{...c,fusion:sets[c.i>>1],partner:pair.name}:c
 }
 function inventory(s){return (s.legend.gear||[]).map(id=>describe(byId[id],s.legend.gear))}
 function options(s,index){
   const owned=s.legend.gear||[]
   // Offer a guaranteed matching partner, but leave room to pivot to another set.
   let n=(s.seed+index*1999)>>>0
   const random=count=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n*count/4294967296)}
   const hand=[]
   for(const id of owned.slice().reverse()){
     const partner=cards[byId[id].i^1]
     if(!owned.includes(partner.id)){hand.push(partner);break}
   }
   while(hand.length<3){
     const viable=cards.filter(c=>!owned.includes(c.id)&&!hand.some(h=>(h.i>>1)===(c.i>>1)))
     hand.push(viable[random(viable.length)])
   }
   return hand.map(c=>describe(c,owned))
 }
 function protect(s,seconds=600){s.powers.shield=Math.max(s.powers.shield||0,s.time+seconds)}
 function pick(s,id){
   const l=s.legend,g=l.gear??=[]
   if(!byId[id]||g.includes(id)||g.length>=3)return false
   g.push(id)
   if(id==='clinic'&&s.hearts<3){s.hearts++;s.restored++}
   else if(id==='shield'||id==='clinic')protect(s)
   return true
 }
 function notice(s,emit,type,title,detail){
   s.legend.receipt={title,detail,tone:'safe',until:s.time+1.7}
   emit(type,{name:title})
 }
 function before(s,emit,dir,jump,held,brake,tuck){
   const l=s.legend,g=l.gear??=[]
   const fast=tuck&&!s.air&&!s.crash&&!brake
   l.speed=(fast&&g.includes('turbo')?1.12:1)*(s.ground==='powder'&&g.includes('boots')?1/.76:1)
   l.turn=s.air?(g.includes('wings')?1.7:1):(g.includes('edges')?1.14:1)*(brake&&g.includes('brake')?1.25:1)
   l.grip=(s.ground==='ice'&&g.includes('wax')?3:1)*(g.includes('nimble')?1.35:1)
   l.airtime=g.includes('spring')?1.15:1
   l.radius=g.includes('magnet')?.35:.175
   l.charge=(l.relic?.kind===4?2:1)*(g.includes('battery')?1.25:1)*(s.hearts<3&&g.includes('rally')?2:1)*
     (g.includes('boots')&&g.includes('wax')?1.5:1)*(fast&&g.includes('fire')?1.35:1)
   if(fast&&g.includes('turbo')&&g.includes('fire')||s.aurora&&g.includes('steam')||
     brake&&g.includes('brake')&&g.includes('steady'))s.magnet=true
 }
 const prizes=[
   ['Ruby','◆','#e33459','Pass two gates · +5,000',5000],
   ['Dragon egg','◉','#7a39ba','No crashes to lodge · +3,000',3000],
   ['Sky chest','▣','#b15c10','Land a trick · +6,000',6000],
   ['Frozen heart','♥','#ce247e','Pass two gates · +1 ♥',2000],
   ['Power cell','ϟ','#087798','Charge ×2 until lodge',800],
   ['Prism','★','#137dae','Pull coins until lodge',1200]
 ]
 function spawn(s,q){
   if(!q?.locked||q.cachePlaced)return
   const m=s.course.mountain,i=m.sections.indexOf(q)
   q.cachePlaced=true
   if(i%3===2)return
   const kind=(Math.floor(s.seed/7)+i-Math.floor(i/3))%prizes.length
   if(s.legend.bet)return // The jackpot owns the HUD for this leg.
   const d=q.start+280,slope=mountain.sample(q,d),side=q.sign
   const x=slope.x+side*Math.min(.33,Math.abs((side>0?slope.hi:slope.lo)-slope.x)*.65)
   const item={type:'relic',d,x,kind}
   s.legend.cache=item
   m.api.add('relic',d,x,{kind})
 }
 function draw(o,a,b,z){
   const [,icon,color]=prizes[o.kind]
   at(a,b,z)
   oval(0,0,31,8,'#216e9d66')
   c.translate(0,-49+(reduced?0:Math.sin(clock*4)*4))
   path([-31,-12,-17,-29,17,-29,31,-12,25,15,0,35,-25,15],color,ink,5)
   path([-30,-12,-17,-28,17,-28,30,-12,19,-15,-18,-15],'#fff9')
   path([-24,15,0,26,24,15,0,34],'#0004')
   c.fillStyle=white;c.font='900 33px Arial';c.textAlign='center';c.fillText(icon,0,10)
   spark(22,-20,13,gold);end()
 }
 function treasure(s,q,emit,failed,gate){
   const l=s.legend,o=l.cache
   if(o&&s.d>=o.d){
     delete l.cache
     if(!failed&&!s.crash&&(Math.abs(s.x-o.x)<.17||l.gear.includes('compass'))){
       l.relic={kind:o.kind,gates:0}
       if(l.gear.includes('gold')&&l.gear.includes('compass'))protect(s)
       emit('relic',{name:prizes[o.kind][0]})
     }
   }
   if(!l.relic)return
   const r=l.relic,[name,,,detail,value]=prizes[r.kind],end=s.d>=q.start+1025
   if(gate)r.gates++
   if(r.kind===5)s.powers.magnet=Math.max(s.powers.magnet||0,s.time+.025)
   if(failed||s.events.some(e=>e.type==='miss')&&[0,3].includes(r.kind)){
     delete l.relic;notice(s,emit,'dropped',name+' lost','Dropped on the trail');return
   }
   const won=r.kind===0||r.kind===3?r.gates>=2:r.kind===2?s.events.some(e=>e.type==='land'&&e.bonus):end
   if(!won&&!end)return
   delete l.relic
   if(!won){notice(s,emit,'dropped',name+' lost',detail);return}
   const heal=r.kind===3&&s.hearts<3
   if(heal){s.hearts++;s.restored++}
   const n=value*(l.gear.includes('gold')?2:1)
   s.points+=n;l.delivered=(l.delivered||0)+1
   notice(s,emit,'jackpot',name+' +'+n,heal?'Recovered one heart':'Delivered safely')
 }
 function cue(s){
   const l=s.legend,{cache:o,relic:r,bet,receipt}=l
   if(receipt?.until>s.time)return receipt
   if(bet)return {title:'All in · '+bet.gates+'/3',detail:'Hit gold centers · +'+5*bet.value,tone:'warn'}
   if(r||o){
     const [name,icon,,detail]=prizes[(r||o).kind]
     const arrow=o?(o.x>s.x+.12?' ›':o.x<s.x-.12?' ‹':''):''
     const progress=r&&[0,3].includes(r.kind)?' '+r.gates+'/2':''
     const reward=detail.replace(/\+[\d,]+$/,v=>l.gear.includes('gold')?'+'+2*Number(v.slice(1).replace(',','')):v)
     return {title:icon+' '+name+arrow+progress,detail:reward,tone:r?'safe':'guide'}
   }
   return null
 }
 function after(s,emit){
   const l=s.legend,g=l.gear,m=s.course.mountain,q=m.current
   spawn(s,q)
   const failed=s.events.some(e=>e.type==='crash'||e.type==='land'&&e.grade==='crash')||s.hearts<=0
   const gate=s.events.some(e=>e.type==='gate'||e.type==='perfect'||e.type==='shortcut')
   const bet=l.bet
   if(bet){
     const left=s.events.some(e=>e.type==='branch')&&q.side<0
     const missed=s.events.some(e=>['miss','gate','shortcut'].includes(e.type))
     if(left||failed||s.outcome||missed){
       m.vault.lost+=bet.value;delete l.bet
       notice(s,emit,'dropped','All in −'+bet.value,left?'Took left · Right required':missed?'Missed the gold center':'Crash dropped the purse')
     }else if(gate&&++bet.gates===3){
       const n=bet.value*5;l.jackpot=n;s.points+=n;m.vault.bank+=n;delete l.bet
       notice(s,emit,'jackpot','Jackpot +'+n,'Three gold centers!')
     }
   }
   treasure(s,q,emit,failed,gate)
   if(!s.hearts)return
   if(s.hearts===1&&g.includes('beacon')&&!l.saved){
     l.saved=true;s.hearts++;s.restored++
     notice(s,emit,'gear','Beacon · +1 ♥','Rescue used')
   }else if(s.hearts===1&&g.includes('beacon')&&g.includes('rally')&&!l.guarded){
     l.guarded=true;protect(s)
     notice(s,emit,'fusion','Last stand','Next hit blocked')
   }
   const pull=seconds=>{s.powers.magnet=Math.max(s.powers.magnet||0,s.time+seconds)}
   let n=0
   if(gate&&g.includes('vault'))n+=g.includes('secret')?200:100
   if(gate&&g.includes('steady')&&s.combo%3===0)pull(4)
   for(const e of s.events){
     switch(e.type){
       case 'branch':if(q.rank<2&&g.includes('secret'))n+=1000;break
       case 'perfect':
         if(g.includes('lens')){
           n+=300
           if(g.includes('edges'))pull(3)
         }
         break
       case 'coin':
         l.gearCoins=(l.gearCoins||0)+1
         if(g.includes('silver'))n+=25
         if(q.rank>=2&&g.includes('risk'))n+=45
         if(s.aurora&&g.includes('boost'))n+=g.includes('steam')?180:80
         if(g.includes('chain')&&s.streak%10===0)pull(3)
         if(l.gearCoins%10===0){
           if(g.includes('lightning')){n+=600;if(g.includes('magnet'))pull(4)}
           if(g.includes('silver')&&g.includes('chain'))n+=900
         }
         break
       case 'aurora':
         if(g.includes('pulse')){n+=900;if(g.includes('battery'))protect(s)}
         break
       case 'raceWin':
         if(g.includes('bounty')){
           n+=2500
           if(g.includes('flare')&&s.hearts<3){s.hearts++;s.restored++;notice(s,emit,'fusion','Duel · +1 ♥','Race bounty')}
         }
         break
       case 'skill':
         if(g.includes('flare')&&!(l.skillRest>s.time)){n+=350;l.skillRest=s.time+2}
         break
       case 'skim':
         if(g.includes('thread')){n+=450;if(g.includes('nimble'))s.shield=Math.max(s.shield,2)}
         break
       case 'perfectLaunch':if(g.includes('pilot'))n+=500;break
       case 'land':
         if(e.bonus&&g.includes('film'))n+=e.bonus*(g.includes('pilot')?2:1)
         if(e.bonus&&e.grade==='perfect'&&g.includes('wings')&&g.includes('spring'))n+=1500
         break
       case 'crash':
         if(g.includes('charge')){pull(5);if(g.includes('clinic'))s.shield=Math.max(s.shield,4)}
         break
     }
   }
   if(n){l.gearPoints=(l.gearPoints||0)+n;s.points+=n}
 }
 return {cards,sets,options,pick,inventory,before,after,cue,draw}
})()
if(typeof module!=='undefined')module.exports=Gear
