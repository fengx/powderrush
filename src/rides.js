// Surf and rail challenges share the downhill coordinate (four units per metre).
// The HUD, artwork and contact checks use exactly the same profiles.
const Rides=(()=>{
 const hill=typeof module==='undefined'?Mountain:require('./mountain')
 const clamp=hill.clamp,checks=[158,382,603,804]
 function setup(s,q,a){
   a.markers=[]
   a.ride={points:0,n:0,chain:0,car:0,offset:0,travel:0,delta:0,riding:false,
     stamps:[],surface:0,next:0,streak:0,grind:0}
   // Replace the standard coin path with a timed skill line. Touching an
   // invisible gate must never count for the combo, equipment or character.
   for(const o of s.course.objects)if(o.d>=q.start&&o.d<=q.start+1000&&
      ['gate','coin','bonus','giant'].includes(o.type))o.gone=o.hit=true
 }
 function credit(s,r,emit,type,score,name,extra={}){
   s.points+=score;r.points+=score
   emit(type,{...extra,value:score,name:name+(score?' +'+score:'')})
 }
 function lane(q,d){
   const g=hill.sample(q,q.start+d)
   return clamp(g.x,-.605,.605)
 }
 // Serpentine powder wall. Keep a margin for the halfpipe kickers and cliffs.
 function crest(q,d){
   const g=hill.sample(q,q.start+d)
   const sway=Math.sin((d-72-(q.curl||0))*.0124)*.355*q.sign
   const x=clamp(g.x+sway,g.lo+.22,g.hi-.22)
   return clamp(x,-.79,.79)
 }
 function surf(s,q,a,d,r,emit){
   q.curl=d*.11+12*Math.sin((s.time-a.began)*1.7)
   const dx=crest(q,d)-s.x
   const inside=d>=122&&d<900&&Math.abs(dx)<.216&&!s.crash
   const grounded=inside&&!s.air
   if(grounded){
     if(!r.riding){
       r.riding=true
       if(!r.entered){credit(s,r,emit,'surf',300,'Surfing!');r.entered=true}
     }
     // The curl carries the skier forward, with a gentle pull into the flow.
     s.v+=dx*.055
     s.speed=Math.min(212,s.speed+clamp((168-s.speed)*.035,0,.8))
     r.streak+=r.delta
     r.travel+=r.delta
     const rings=Math.floor(r.travel/100)
     if(rings>r.n){
       r.n=rings
       credit(s,r,emit,'seal',Math.min(5,1+Math.floor(r.streak/100))*150,'Crest ×'+rings,{kind:5,level:rings})
     }
   }else if(d<900&&(!s.air||s.crash)){
     r.riding=false;r.streak=0
   }
   if(d<900&&s.air&&r.riding)r.pop=true
   if(r.pop&&!s.air){
     r.pop=false
     if(grounded&&s.events.some(e=>e.type==='land'&&e.grade!=='crash')){
       credit(s,r,emit,'surf',1500,'Back on the curl')
       r.tricks=(r.tricks||0)+1
     }
   }
   if(d>=900)r.riding=false
   a.progress=Math.floor(r.travel/210)
   r.surface=grounded?26+Math.sin(d*.043)*7:0
 }
 function train(s,q,a,d,r,emit){
   // The train advances along the mountain. Clamp travel to keep the engine
   // accessible to beginners who stop to read a cue, even at brake speed.
   r.offset=Math.min(d*.135,r.offset+14/120)
   const u=r.u=d-r.offset
   const gap=Math.abs(s.x-lane(q,d)),aligned=gap<=.35&&!s.crash
   const over=s.air>.017&&s.flight-s.air>.014
   const next=r.next
   if(next<checks.length&&u>=checks[next]){
     const clear=aligned&&(next===2?s.braking&&!s.air:over)
     r.stamps.push(!!clear)
     if(clear){
       r.chain++;r.n++;a.progress=r.n
       credit(s,r,emit,['roof','coupling','duck','roof'][next],450*r.chain,
         ['All aboard','Gap cleared','Under the tunnel','Launch!'][next])
       if(next===3){
         // Give the final leap enough room for a trick.
         const extra=Math.max(0,1.08-s.air)
         s.flight+=extra;s.air+=extra
         s.rush=Math.max(.88,s.rush)
       }
     }else{
       credit(s,r,emit,'bail',0,next===2?'Missed the tunnel':'Missed the jump')
       r.chain=0
     }
     r.car=clear&&next<3?next+1:0
     r.next++
   }
   // Hold the gold centre rail with the skis on a carriage. Leaving the
   // roof breaks the grind. A later jump lets the skier board again.
   if(r.car&&gap>.4)r.car=0
   r.riding=r.car>0&&aligned
   r.surface=r.riding?34:0
   if(r.riding&&gap<.126&&!s.air){
     r.grind+=r.delta
     s.v+=(lane(q,d)-s.x)*.16
     if(r.grind>=90&&!r.polished){
       r.polished=true
       credit(s,r,emit,'coupling',1200,'Gold rail')
     }
   }
 }
 function step(s,q,a,emit){
   const r=a.ride,d=s.d-a.start
   r.delta=Math.max(0,d-(r.d??d));r.d=d
   if(a.kind===0)surf(s,q,a,d,r,emit)
   else train(s,q,a,d,r,emit)
   r.height=(r.height||0)+((r.surface||0)-(r.height||0))*.17
 }
 function finish(s,a,emit){
   const r=a.ride
   if(a.kind===0){
     const winner=r.travel>=420
     if(winner)credit(s,r,emit,'surfFinish',r.travel>670?4500:2000,r.travel>670?'Perfect wave':'Surf escape')
     return winner||s.legend.park!=='surf'&&a.left>=0
   }
   if(r.n===4)credit(s,r,emit,'trainFinish',4500,'Express sweep')
   return r.n>=3
 }
 function label(a){
   const r=a.ride
   return a.kind?r.n+'/4 moves'+(r.polished?' · Gold rail':''):Math.floor(r.travel/4)+' m surfed'
 }
 function cue(s,a){
   const r=a.ride,q=s.course.mountain.current
   const card=(title,detail,tone='guide',action='')=>({title,detail,tone,action})
   const arrow=dx=>Math.abs(dx)<.11?'':dx<0?'← ':'→ '
   if(!a.kind){
     const aim=arrow(crest(q,r.d+32)-s.x)
     const distance=Math.floor(r.travel/4)+' m'
     if(r.travel>=420)return card(aim+'Wave clear · '+distance,'Stay on blue for bonus points','safe')
     if(s.legend.park==='surf'){
       if(r.d>=900)return card('Wave ended',distance+' / 105 m','warn')
       return card(aim+'Surf '+distance+' / 105','Ride the turquoise curl',r.riding?'safe':'guide')
     }
     if(r.d>=900)return card('Sprint to safety',a.left>0?a.left.toFixed(1)+'s left':'Snow caught up','warn')
     if(r.riding)return card(aim+'Surf '+distance+' / 105','Follow the turquoise curl','safe')
     return card(aim+'Surf the blue curl',a.left>0?'Or sprint · '+a.left.toFixed(1)+'s left':'Ride 105 m to recover','guide')
   }
   const j=r.next,x=lane(q,r.d+36)
   if(j>=4)return card(r.n>=3?'Express cleared':'Ride over',label(a),r.n>=3?'safe':'guide')
   const dist=checks[j]-r.u
   const eta=dist/Math.max(25,s.speed-14)
   const task=['Board the train','Jump the gap','Duck the tunnel','Leap off'][j]
   const hint=arrow(x-s.x)+task+' · '+Math.ceil(dist/4)+' m'
   const need=Math.abs(x-s.x)>.3
   if(j===2&&eta<.93)return card(s.braking?'Stay low':'↓ Crouch now!',hint,'brake','crouch')
   if(j!==2&&eta<.50&&!s.air)return card(s.charge?'Release now!':'Jump now!',hint,'jump','jump')
   if(s.air&&j!==2&&eta<s.air-.02)return card(arrow(x-s.x)+'Aim at the roof',r.n+'/3 moves · Follow gold','safe')
   return card(hint,need?'Steer onto gold':r.n+'/3 moves · '+(j===2?'Hold crouch soon':'Tap jump on yellow'),'guide')
 }
 function active(s){return s.legend?.plus&&s.course.mountain.current?.showpiece?.ride}
 function lift(s){return active(s)?.height||0}

 // Draw a deck from connected cross sections so cornering and camera zoom
 // never separate the centre line from the actual collision surface.
 function strip(a,b,lo,hi,paint){
   path([a.x+lo*a.w,a.y,b.x+lo*b.w,b.y,b.x+hi*b.w,b.y,a.x+hi*a.w,a.y],paint)
 }
 function project(p,d,x,width,h){
   const [a,b,z]=p(d,x)
   return {x:a,y:b-h*z,w:U*width*z,z}
 }
 function surfArt(s,p,q,r){
   const ahead=Math.min(900,Math.floor(r.d/16)*16+288)
   const near=Math.max(122,r.d-90)
   const pos=d=>project(p,q.start+d,crest(q,d),.216,26+7*Math.sin(d*.043))
   let a=pos(ahead)
   for(let u=ahead;u>near;u-=16){
     const b=pos(Math.max(near,u-16))
     strip(a,b,-1.64,1.64,'#0772bbee')
     strip(a,b,-1.41,1.41,'#46bcff')
     strip(a,b,-1.06,1.06,'#e7ffff')
     strip(a,b,-.92,.92,r.riding?'#00a2ab':'#077ca1')
     strip(a,b,-.7,.7,r.riding?'#11e2c7':'#0bc9df')
     const z=a.z
     for(const side of [-1,1]){
       const x=a.x+a.w*side*1.24
       const t=reduced?0:s.time
       const burst=.5+.5*Math.cos(u*.062+t*4+side)
       const dy=41*z*burst
       const lip=x+side*z*(25+burst*18)
       const frost=a.y-dy
       path([x,a.y,lip,frost,lip+side*14*z,frost+17*z,x+23*side*z,a.y+55*z],'#80c7ed')
       path([x,a.y,lip,frost,lip+side*2*z,frost+8*z,x,a.y+24*z],'#c5ecff')
       oval(lip,frost,z*18,z*16,'#ebfaff')
       oval(lip-side*z*8,frost-z*8,z*14,z*11,white)
       if(!reduced&&detail){
         oval(lip+side*z*18,frost-21*z,z*3,z*4,white)
         oval(lip+side*z*22,frost-39*z*burst,z*4,z*6,'#e0fdff')
       }
       oval(x,a.y,15*z,(10+Math.cos(u)*4)*z,'#d0f3ff')
       oval(x+side*10*z,a.y+10*z,11*z,8*z,white)
       if(!reduced&&detail>0)oval(x+side*27*z,a.y-15*z,4*z,5*z,white)
     }
     if(Math.floor(u/16)%4===0){
       at(a.x,a.y,z)
       path([-22,3,0,-13,22,3,0,-4],white)
       end()
     }
     a=b
   }
   if(r.riding&&!s.air&&!reduced){
     const x=M+s.x*U*.76
     for(let j=0;j<20;j++){
       const t=(s.time*2.7+j*.125)%1
       oval(x+(j%2?-1:1)*(19+(44+j)*t),619+95*t-106*t*(1-t),7*(1-t),5*(1-t),j%2?white:'#6adbff')
     }
   }
 }
 function tunnel(s,p,q,r,front){
   const delta=checks[2]-r.u
   if(delta< -50||delta>250||front!==(delta<=0))return
   const d=s.d+delta
   const [x,y,z]=p(d,lane(q,d-q.start))
   at(x,y,z)
   const w=U*.43
   for(const side of [-1,1]){
     rect(side*w-10,-159,20,159,3,ink)
     rect(side*w-6,-132,12,125,2,'#536c94')
     for(let i=0;i<4;i++)rect(side*w-6,-42-i*25,12,11,1,gold)
   }
   rect(-w-18,-165,2*w+36,58,6,'#9c1f46',ink,5)
   rect(-w-15,-162,2*w+30,8,4,white)
   for(const side of [-1,1])path([side*w-17,-142,side*w,-129,side*w+17,-142],null,white,6)
   c.font='900 25px Arial';c.textAlign='center';c.fillStyle=white;c.fillText('DUCK',0,-126,w*1.3)
   end()
 }
 function trainArt(s,p,q,r){
   const pose=(u,w=.35,h=34)=>{
     const d=u+r.offset
     return project(p,q.start+d,lane(q,d),w,h)
   }
   const far=r.u+298,near=r.u-72
   let a=pose(far,.40,0)
   for(let u=far;u>near;u-=15){
     const b=pose(u-15,.40,0)
     strip(a,b,-.83,.83,'#334466')
     strip(a,b,-.75,-.66,white);strip(a,b,.66,.75,white)
     a=b
   }
   // The top of the carriage is always 34 world pixels above the sleepers.
   for(let j=2;j>=0;j--){
     const start=checks[j],stop=checks[j+1]-(j===0?27:0)
     if(stop<near||start>far)continue
     const last=Math.min(far,stop),first=Math.max(start,near)
     a=pose(last)
     for(let u=last;u>first;){
       const v=Math.max(first,u-18),b=pose(v)
       const baseA={...a,y:a.y+44*a.z,w:a.w*1.1},baseB={...b,y:b.y+44*b.z,w:b.w*1.1}
       for(const side of [-1,1]){
         path([a.x+side*a.w,a.y,b.x+side*b.w,b.y,baseB.x+side*baseB.w,baseB.y,baseA.x+side*baseA.w,baseA.y],'#ce2442',ink,1.5)
       }
       strip(a,b,-1,1,'#da2e50')
       strip(a,b,-.9,.9,white)
       strip(a,b,-.82,.82,r.car===j+1?'#007388':'#3d577f')
       if(v%54<18)strip(a,b,-.65,.65,'#1a335233')
       for(const sign of [-1,1]){
         strip(a,b,sign*.65,sign*.73,'#a4c8de')
         const v1=a.x+sign*a.w*.44,v2=a.y
         if(v%54<18){
           at(v1,v2,a.z)
           const w=.09*U
           rect(-w,-10,w*2,24,3,'#183159','#87a9ca',2)
           for(let f=-6;f<13;f+=6)rect(-w+3,f,w*2-6,2,1,'#506e91')
           end()
         }
       }
       strip(a,b,-.11,.11,ink)
       strip(a,b,-.068,.068,gold)
       if(!reduced&&r.riding&&r.polished&&u%54<18)spark(a.x,a.y,9*a.z,gold)
       a=b;u=v
     }
     if(j===2&&stop<far&&stop>=near){
       const nose=pose(stop)
       at(nose.x,nose.y,nose.z)
       const w=U*.35
       path([-w,0,-w*.72,-44,-w*.47,-56,w*.47,-56,w*.72,-44,w,0],'#da2e50',ink,4)
       path([-w*.68,-15,-w*.55,-39,w*.55,-39,w*.68,-15],'#144675',white,3)
       path([-w*.43,-36,-w*.18,-36,-w*.4,-18,-w*.64,-18],'#7bd7fb')
       for(const side of [-1,1])oval(side*w*.73,-8,7,5,gold)
       end()
     }
     if(start>=near){
       const w=U*.35
       at(a.x,a.y,a.z)
       rect(-w,-3,w*2,48,7,'#ea3d4f',ink,4)
       rect(-w+8,3,2*w-16,22,4,ink)
       for(let k=-2;k<=2;k++)rect(k*w*.34-w*.13,7,w*.26,13,2,'#ffda67')
       rect(-w+5,29,2*w-10,4,2,gold)
       for(const side of [-1,1])oval(side*w*.72,40,7,6,white,ink,2)
       rect(-18,36,36,12,2,ink)
       end()
     }
   }
   for(const i of [0,1,3]){
     const gap=checks[i]-r.u
     if(gap<0||gap>272)continue
     const a=pose(checks[i])
     at(a.x,a.y,a.z)
     for(let j=0;j<2;j++){
       const y=-14-j*20
       path([-26,y,0,y-17,26,y],null,ink,12)
       path([-26,y,0,y-17,26,y],null,gold,7)
     }
     end()
   }
   tunnel(s,p,q,r,false)
 }
 function draw(s,p,a){
   const q=s.course.mountain.current,r=a.ride
   if(a.kind===0)surfArt(s,p,q,r)
   else trainArt(s,p,q,r)
 }
 function over(s,p){
   const r=active(s)
   if(!r)return
   const q=s.course.mountain.current,a=q.showpiece
   if(a.kind){tunnel(s,p,q,r,true);return}
   if(a.done)return
   c.save()
   c.globalAlpha=clamp(r.d/120)*clamp((1000-r.d)/100)
   avalanche({pressure:r.riding?.44:clamp(a.pressure*.8,.15,.86)})
   c.restore()
 }
 return {setup,step,finish,label,cue,draw,over,lift,crest,lane,checks}
})()
if(typeof module!=='undefined')module.exports=Rides
