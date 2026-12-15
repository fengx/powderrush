// One course unit is 25 cm. Rendering and collisions sample the same cross section.
const Mountain=(()=>{
 const encounters=typeof module==='undefined'?Encounters:require('./encounters')
 const journey=typeof module==='undefined'?Journey:require('./journey')
 const rivals=typeof module==='undefined'?Challengers:require('./challengers')
 const stakes=typeof module==='undefined'?Stakes:require('./stakes')
 const forks=typeof module==='undefined'?Junctions:require('./junctions')
 const span=1800
 // Name, half width, amplitude, bends, grade multiplier, shoulder
 const sites=[
  ['Knife ridge',.38,.51,1,1,'cliff'],['North face',.55,.4,1,1.04,'cliff'],
  ['Frozen river',.65,.3,1,1,'ice'],['Timberline',.41,.46,2,1,'pine'],
  ['Free fall',.82,.16,1,1.46,'ice'],['Mogul field',.74,.18,2,.89,'drift'],
  ['Red canyon',.46,.51,1,1.07,'rock'],['Chalet row',.54,.35,2,.96,'house'],
  ['Last bridge',.36,.4,1,1,'cliff'],['Blue grotto',.44,.5,1,.97,'cave'],
  ['Cornice',.46,.29,1,1.14,'cliff'],['Halfpipe',.8,.14,1,1.06,'ice'],
  ['Powder bowl',.8,.15,1,.83,'drift'],['Boulder field',.42,.47,2,.94,'rock'],
  ['Icefalls',.59,.33,1,1.13,'water']
 ]
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
 function build(seed,api){
   const site=seed>=10000&&seed<10015?seed-10000:null
   const layout=seed>=11000&&seed<11030?seed-11000:null
   const hazard=seed>=12000&&seed<12018?seed-12000:null
   const rare=seed>=13000&&seed<13015?seed-13000:null
   const duel=seed>=14000&&seed<14006?seed-14000:null
   const demo=duel!=null||hazard!=null||rare!=null
   const legend=seed>=30000&&seed<42000
   const total=legend?9:demo||site!=null||layout!=null?1:[6,15,30][journey.index(seed)]
   const sections=Array.from({length:total},(_,i)=>({
     start:i*span+360,k:site??(seed+i*7)%15,sign:(i+seed)%2?1:-1
   }))
   if(demo)sections[0].k=4
   if(!demo&&site===null)sections.forEach((q,i)=>forks.setup(q,layout??(seed+7*i)%30))
   const m={duel,hazard,rare,sections,api,site,layout,path:[],total,seed,alt:4800}
   if(duel===4)sections[0].rank=2
   if(!legend)sections.forEach(q=>rivals.plan(m,q))
   stakes.init(m);journey.build(m)
   return m
 }
 function section(m,d){return m.sections[Math.min(m.total-1,Math.max(0,Math.floor(d/span)))]}
 function sample(q,d){
   const t=d-q.start,[,width,amp,bends,grade,wall]=sites[q.k]
   const fade=clamp(Math.min(t/175,(1050-t)/150))
   const bend=q.change?q.change.side*q.change.power*.097*fade*Math.sin(t*.009):0
   const x=bend+amp*Math.sin(2*Math.PI*bends*clamp(t/1050))*q.sign*fade
   let w=1.1+(width-1.1+(q.adjust||0))*fade
   if(q.k===10&&t>540)w-=.16*fade
   if(q.k===1)w+=.16*fade
   if(q.rank!=null)w+=(q.rank===0?.21:q.rank===1?.09:q.rank>=3?-.05:0)*fade
   // Leave room to pass moving traffic even on the narrowest expert ridge.
   if(q.encounter&&t>118&&t<546)w+=Math.max(0,.43-w)*clamp(Math.min((t-118)/125,(546-t)/76))
   let lo=q.k===1?-1.08:x-w,hi=x+w
   if(q.locked&&t>=0&&t<=140){
     const split=-.72*(t/140)
     if(q.side>0)lo=Math.max(lo,split)
     else hi=Math.min(hi,-split)
   }
   return {x,lo,hi,wall,grade:1+(grade-1)*fade,t,fade}
 }
 function populate(m,q){
   const {add,gate,coins,ramp,tile}=m.api,a=q.start
   if(q.change)(typeof module==='undefined'?Aftermath:require('./aftermath')).add(m,q,sample)
   if(!q.showdown)encounters.setup(m,q,sample)
   const clear=!!q.encounter
   for(const t of [202,490,844]){
     const g=sample(q,a+t)
     const test=m.total===9&&!q.showdown
     const w=q.rank==null?.26:[.41,.32,.235,.195,.22][q.rank]+(q.adjust||0)*.5
     const width=test?Math.min(.28,w):w
     // Wide runs need a line too. Bend the coins into the offset gate,
     // keeping the entire opening inside the skiable corridor.
     const room=Math.min(g.x-g.lo,g.hi-g.x)-width-.035
     const offset=test&&t!==490?(t===202?q.side:-q.side)*Math.min(.39,Math.max(0,room)):0
     gate(a+t,g.x+offset,width)
     for(let i=1;i<=5;i++){
       const p=sample(q,a+t-i*23)
       add('coin',a+t-i*23,offset?clamp(p.x+offset*(1-i/6),p.lo+.04,p.hi-.04):p.x)
     }
   }
   if(q.k===7||q.k===9)add('arch',a+645,sample(q,a+645).x,{limit:q.k===7?74:91})
   if(q.k===2)tile('ice',a+50,a+1020)
   if(q.k===9)tile('ice',a+300,a+710)
   if(q.k===12)tile('powder',a+80,a+980)
   if(q.k===5&&!q.showdown)for(let t=clear?455:280;t<900;t+=175)add('mound',a+t,sample(q,a+t).x)
   if(q.k===13||q.k===3)for(const t of m.total>1?[672]:[330,672])add('tree',a+t,sample(q,a+t).x+(t===330?.35:-.35))
   if(q.k===14){ramp(a+550,sample(q,a+550).x,true);add('bonus',a+637,sample(q,a+637).x)}
   if(q.k===11)for(const t of [270,690])add('bonus',a+t,t===270?.66:-.66)
   if(q.k===2||q.k===6||q.k===8||q.k===14){
     add('gap',a+614,q.k===14?0:sample(q,a+614).x+.16,{w:q.k===14?1:.22})
   }
   if(q.rank>=2){
     for(const t of [350,705])add('giant',a+t,sample(q,a+t).x)
     if(q.rank===4&&!clear&&!q.showdown){ramp(a+330,0,true);add('bonus',a+423,0)}
   }
   rivals.populate(m,q,sample)
   q.ready=true
 }
 function impact(s,emit,hurt,name,fall=false){
   if(s.shield||s.immune||s.outcome)return
   if(s.flow?.guard){s.flow.guard=false;s.shield=1.1;emit('blocked');return}
   const v=s.course.mountain.vault
   if(fall&&v&&!v.used&&s.hearts===1&&s.d>1800){
     v.used=true;v.save=96;s.shield=1.4;s.speed=40
     emit('warning',{name:'Last chance!'})
     return
   }
   hurt()
   s.speed*=.54;s.crash=.52
   emit('crash',{name,fall})
 }
 function update(s,emit,hurt,launch){
   const m=s.course.mountain,q=section(m,s.d)
   m.current=q;journey.enter(s,q)
   if(q.choices&&!q.locked){
     if(s.d<q.start){m.grade=1;m.alt-=(s.d-(m.prevD||0))*.1;m.prevD=s.d;return}
     forks.commit(s,q,emit,sites)
   }
   if(!q.ready)populate(m,q)
   const g=sample(q,s.d),t=g.t
   m.current=q;m.grade=g.grade*(q.rate||1)
   m.alt=Math.max(0,m.alt-(s.d-(m.prevD||0))*.25*(g.grade-.55))
   m.prevD=s.d
   s.course.world=[8,8,5,3,9,4,11,6,8,7,8,4,0,11,5][q.k]
   if(t<0||t>1050)return
   if(q.k===8||q.k===10){
     if(t>=130&&!q.collapseAt){
       q.collapseAt=s.time
       emit('warning',{name:q.k===8?'Bridge falling!':'Cracking ledge!'})
     }
     if(q.collapseAt){
       q.broken=(s.time-q.collapseAt)*72-23
       if(q.broken>=t&&!q.fell&&!s.air){
         q.fell=true;impact(s,emit,hurt,'Too slow!',true)
       }
     }
   }
   if(q.locked&&t<140){
     const limit=q.side>0?g.lo:-g.hi
     if(s.x*q.side<limit){s.x=limit*q.side;s.v=0}
   }
   const off=s.x-g.x
   if(q.k===11&&!(s.legend?.plus&&q.showdown)&&!s.air&&Math.abs(off)>.54&&!s.land){
     launch('big',{big:true});s.v=-Math.sign(off)*.74
   }
   if(s.x<g.lo||s.x>g.hi){
     const side=s.x<g.lo?-1:1
     if(g.wall==='drift'){s.speed=Math.max(40,s.speed*.97);s.x=clamp(s.x,g.lo,g.hi);s.v=0}
     else if(!s.air){
       const fall=['water','cliff'].includes(g.wall)
       impact(s,emit,hurt,fall?'Over the edge!':'Hit the wall',fall)
       s.x=fall?g.x:clamp(s.x,g.lo+.08,g.hi-.08)
       s.v=-side*.34
     }
   }
 }
 function contact(s,o,gap,emit,hurt,launch){
   if(o.type==='visitor'||o.type==='encounter')encounters.contact(s,o,gap,emit,
     (name,fall)=>impact(s,emit,hurt,name,fall),launch,()=>stakes.skim(s,emit),why=>stakes.recover(s,emit,why))
   if(o.type==='ring'&&gap<.205&&s.course.mountain.current.race?.start){
     s.course.mountain.current.race.marks++;o.gone=true;emit('crystal',{name:'Trail ring'})
   }
   if(o.type==='arch'){
     if(s.air||s.speed*.9>o.limit)impact(s,emit,hurt,s.air?'Low roof!':'Brake before the bend')
     else {s.points+=240;emit('clear',{name:'Smooth exit +240'})}
   }
   if(o.type==='mound'&&gap<.24&&!s.air){launch('ramp',{kind:'bump'});s.v+=o.x>0?-.55:.55}
   if(o.type==='gap'&&gap<o.w){
     if(s.air>.06&&s.flight-s.air>.06){s.points+=350;emit('clear',{name:'Gap +350'})}
     else impact(s,emit,hurt,'Missed the crossing',true)
   }
 }
 return {journey,span,sites,build,section,sample,update,contact,impact,clamp}
})()
if(typeof module!=='undefined')module.exports=Mountain
