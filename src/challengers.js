const Challengers=(()=>{
 const lineup=[0,4,3,1,2,4]
 const names=['Rex','Mimi','Bruno','Echo','Frost','Blaze','Yuki','Phantom']
 const colors=['#ff453c','#ec3999','#188273','#8050d2','#168bd8','#ee631c','#008478','#533089']
 const goals=['Race to bridge','Land 300','Follow 3 rings','10 coins','Clean diamond','Copy flip']
 const skills={nova:['Air',3],pip:['Dash',3],lux:['Focus',5]}
 function plan(m,q){
   const i=m.sections.indexOf(q)
   if(m.duel==null&&(m.total===1||i%2))return
   const kind=m.duel??(m.seed+Math.floor(i/2))%6
   const rival=lineup[kind]
   const side=kind===4?1:q.sign
   q.race={kind,rival,side,x:side*.58,at:q.start+50,marks:0,points:0}
 }
 function populate(m,q,sample){
   const r=q.race
   if(!r)return
   const a=q.start
   if(r.kind===2)for(const t of [193,495,682,850])m.api.add('ring',a+t,sample(q,a+t).x)
   if(r.kind===0)m.api.add('finishBridge',a+927,0)
   if([1,5].includes(r.kind))m.api.ramp(a+755,sample(q,a+755).x,true)
 }
 function update(s,emit,sample){
   const m=s.course.mountain,q=m.current,r=q?.race
   if(!m.vault&&m.duel==null)return
   const [label,goal]=skills[s.rider]
   for(const e of s.events){
     if(e.type===({nova:'land',pip:'skim',lux:'perfect'})[s.rider]&&(s.rider!=='nova'||e.grade==='perfect'&&e.bonus)){
       m.energy=Math.min(goal,(m.energy||0)+1)
       if(m.energy===goal&&!m.ready){m.ready=true;emit('ability',{name:label+' ready'})}
     }
   }
   if(s.legend?.plus)(typeof module==='undefined'?Crew:require('./crew')).update(s,emit,sample)
   if(!r||r.done)return
   const t=s.d-q.start
   if(t<50)return
   if(!r.start){
     if(Math.abs(s.x-r.x)>.24){r.done=true;return}
     r.start=s.time;r.coins=s.coins;r.hits=0
     emit('challenge',{name:names[r.rival]+' · '+(r.label||goals[r.kind])})
   }
   for(const e of s.events){
     if(e.type==='crash')r.hits++
     if(e.type==='big'&&t>=755&&t<759)r.launched=true
     if(e.type==='land'){
       r.points+=e.bonus
       if(e.grade==='crash')r.hits++
       if(r.launched&&e.moves.includes('flip')&&e.bonus)r.copy=true
       r.launched=false
     }
   }
   const end=[927,1010,910,908,998,1010][r.kind]
   if(t>692)r.demoSide??=s.x>0?-.55:.55
   const g=sample(q,s.d+56)
   r.progress=(s.time-r.start)*Math.min(r.factor?196:Infinity,(r.factor||1)*(r.pace??=Math.max(85,s.speed*.94)*(q.k===12?.66:q.k===5?.84:[7,9].includes(q.k)?.86:1)))
   r.lead=r.kind===0?Math.min(200,Math.max(-62,50+r.progress-t)):56
   const shortcut=Math.cos(t/70)*.26
   r.pos=g.x+[shortcut,0,-.2,Math.sin(t*.01)*.18,.17,Math.sin(t*.03)*.22,-.13,Math.cos(t*.019)*.2][r.rival]
   if(r.rival===1){
     const gate=s.course.objects.find(o=>o.type==='gate'&&o.d>=s.d+30)
     if(gate&&gate.d-s.d<115)r.pos=gate.x
   }
   if(r.rival===2&&t>590&&t<660)r.bash=true
   if(!s.outcome&&(t<end||r.launched&&s.air))return
   r.done=true;r.finished=s.time
   r.win=t>=end&&s.hearts>0&&[r.progress<=end-50,r.points>=(r.target||300),r.marks>=3,s.coins-r.coins>=(r.target||10),!r.hits&&q.rank>=2,!!r.copy][r.kind]
   const n=names[r.rival]
   s.duels.push({rival:n,win:r.win,kind:r.kind})
   if(r.win)s.points+=r.prize||1200
   emit(r.win?'raceWin':'raceLoss',{name:n+(r.win?' beaten +'+(r.prize||1200):' wins')})
 }
 function activate(s,dir,emit){
   const m=s.course.mountain
   if(!m.ready||s.crash)return
   if(s.rider==='nova'&&s.air&&s.flight-s.air<.1){s.flight+=.42;s.air+=.42}
   else if(s.rider==='pip'&&Math.abs(dir)>.65&&!s.air&&s.braking){s.v=Math.sign(dir)*4.8}
   else if(s.rider==='lux'&&s.braking&&!s.air)s.powers.slow=s.time+2.4
   else return
   m.ready=false;m.energy=0;emit('ability',{name:skills[s.rider][0]+'!'})
 }
 function hint(s){
   const r=s.course.mountain.current?.race
   if(!r||r.done)return ''
   if(!r.start)return (r.side<0?'‹ ':'')+'Steer to ★ · '+(r.label||goals[r.kind])+(r.side>0?' ›':'')
   return (r.label||goals[r.kind])+[' · '+Math.round(-r.lead/4)+' m',' · '+r.points,' · '+r.marks,' · '+(s.coins-r.coins),r.hits?' · hit':'',r.copy?' ✓':' · straight'][r.kind]
 }
 return {lineup,plan,populate,update,activate,hint,names,colors,goals,skills}
})()
if(typeof module!=='undefined')module.exports=Challengers
