// Match instructions to collision rules. Distances are in quarter metres.
const Guidance=(()=>{
 const events=typeof module==='undefined'?Encounters:require('./encounters')
 const team=typeof module==='undefined'?Team:require('./rivals')
 const duels=typeof module==='undefined'?Challengers:require('./challengers')
 function read(s,touch=false){
   const m=s.course.mountain,q=m?.current
   if(m?.vault?.save||m?.vault?.lodge||s.outcome||s.crash||q?.choices&&!q.locked)return
   const speed=Math.max(1,s.id==='tour'?100:s.speed)
   const cue=(title,detail,tone='guide',action='')=>({title,detail,tone,action})
   const distance=d=>Math.ceil((d-s.d)/4)+' m'
   const jump=(name,d)=>{
     const left=(d-s.d)/speed
     if(s.air&&s.air>left+.065)return cue('In the air',name,'safe')
     if(s.air)return cue('Jump on landing',name+' · '+distance(d),'warn')
     if(left>.48)return cue('Prepare to jump',name+' · '+(touch?'Tap Jump':'Space')+' · '+distance(d),'warn','jump')
     return cue(s.charge?'Release now!':'Jump now!',name+' · '+(touch?'Tap Jump':'Space'),'jump','jump')
   }
   if(s.flow?.rail)return cue('Rail grind','Jump to dismount','safe')
   const e=q?.encounter
   if(e?.seen&&!e.done){
     const [name,action]=(e.special?events.rare:events.hazards)[e.k]
     if(e.special&&e.k===14){
       if(s.air){
         const enough=s.flight>=1.46&&s.air-(e.d-s.d)/speed>=.75
         return enough?cue('Long jump',name,'safe'):cue('Too short','Charge before takeoff','warn')
       }
       const text=events.hint(s)
       return cue(text==='Release!'?'Release now!':text==='Hold Jump!'?(touch?'Hold Jump!':'Hold Space!'):'Long jump ahead',name+' · '+distance(e.d),text==='Release!'?'jump':'warn','jump')
     }
     if(action==='Jump'||!e.special&&e.k===13&&speed<86)return jump(name,e.d)
     if(!e.special&&e.k===3)return cue('Steer left or accelerate',name+' · '+distance(e.d),'warn')
     if(!e.special)return cue(action==='Brake'?'Brake now':action,name+' · '+distance(e.d),action==='Brake'?'brake':'warn')
   }
   let next
   for(const o of s.course.objects){
     const dist=o.d-s.d
     if(o.hit||o.gone||dist<0||dist>Math.min(320,speed*2.05)||next&&next.d<=o.d)continue
     if(o.type==='arch'||o.type==='gap'||(o.hazard&&o.type!=='rescue')||
        (o.type==='tree'&&!s.aurora&&!s.rush&&!s.super&&Math.abs(o.x-s.x)<.2||o.type==='fence'&&Math.abs(o.x-s.x)<.35))next=o
   }
   if(next){
     const o=next
     if(o.type==='arch'){
       const over=speed*.9>o.limit
       const key=touch?'Hold Crouch':'Hold ↓ or S'
       if(s.air)return cue('Land, then crouch',key+' · '+o.limit+' km/h max','brake','crouch')
       if(s.braking&&!over)return cue('Stay crouched','Keep holding until clear','safe','crouch')
       return cue('↓ Crouch now!',key+' · '+o.limit+' km/h max','brake','crouch')
     }
     if(o.type==='gap'&&q?.rail&&!s.air&&o.d-s.d>speed*.52)return cue('Jump or grind','Land on the gold rail','warn','jump')
     if(o.type==='gap'&&q?.k===14&&!s.air&&s.course.objects.some(p=>p.type==='ramp'&&!p.hit&&p.d<o.d))
       return cue('Aim for the ramp','Automatic jump · '+distance(o.d),'warn')
     if(o.type==='gap'&&Math.abs(s.x-o.x)>o.w+.06)return cue('Stay clear of gap',distance(o.d))
     if(o.type==='tree'||o.type==='fence')return jump(o.type==='tree'?'Tree':'Fence',o.d)
     return jump(({train:'Train',drop:'Ledge',crack:'Cracked ice',ball:'Snowball'})[o.type]||'Gap',o.d)
   }
   const r=q?.race
   if(r&&!r.done){
     const name=duels.names[r.rival]
     if(!r.start)return cue('★ '+name+' · Optional','Ski through the star to accept')
     const goals=['Beat them to the bridge','Land 300 trick points','Ski through 3 rings','Collect 10 coins','Finish black without a crash','Front flip off the ramp']
     return cue(name+' · +'+(r.prize||1200).toLocaleString(),r.label||goals[r.kind])
   }
   let other
   for(const p of s.course.racers){
     if(p.passed||p.d<s.d||p.d-s.d>185)continue
     if(!other||p.deadline&&!other.deadline||!!p.deadline===!!other.deadline&&p.d<other.d)other=p
   }
   if(!other)return
   if(other.kind==null)return cue(other.ranked?'Race opponent':'Pass skier · +40',other.ranked?'Overtake to improve rank':'No contact penalty')
   const title=team.kinds[other.kind]
   if(s.rush||s.super||s.ground==='turbo')return cue(title+' · +160','Boost past them')
   if([3,7].includes(other.kind))return cue(title+' · +250','Beat the countdown')
   if(other.kind===0&&other.fallen)return cue('Rescue · +200','Pass beside the fallen skier')
   if(other.kind===4)return cue('Copy · +350','Front flip as you pass')
   if(other.kind===8)return cue('Follow · +500','Stay behind the gold skier')
   return cue(title,other.drafted?'Pass close · Avoid contact':'Follow behind to draft · +60')
 }
 return {read}
})()
if(typeof module!=='undefined')module.exports=Guidance
