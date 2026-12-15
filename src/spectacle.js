// A single optional objective replaces the random encounter in each act's last
// section. Scores are guaranteed once earned. Failure costs the medal, never a life.
const Spectacle=(()=>{
 const mountain=typeof module==='undefined'?Mountain:require('./mountain')
 const roofs=typeof module==='undefined'?Rooftops:require('./rooftops')
 const rides=typeof module==='undefined'?Rides:require('./rides')
 const names=['Avalanche escape','Midnight express','Dragon flight','Eruption','Heli rescue','Frozen wave','Zero gravity','Festival sprint']
 const goals=['Outrun the snow','Jump onto train roofs','Jump through ice rings','Ski over blue vents','Steer to red crosses','Ski over turquoise waves','Jump, tap again, land twice','Hit gate centers']
 const palette=['#165e9d','#27216a','#1b3260','#ae243c','#126582','#0a628c','#3e217a','#50185e']
 function pick(m,i){
   // Earlier forks can alter later acts. Lock each forecast before its own fork.
   let k=m.seed%8
   const used=new Set()
   for(let j=2;j<=i;j+=3){
     if(j>2){
       const recent=m.path?.slice(j-5,j-2)||[]
       k=(k+3+recent.reduce((n,p)=>n+(p.side>0?1:p.rank===4?2:0),0))%8
       while(used.has(k))k=(k+1)%8
     }
     used.add(k)
   }
   return k
 }
 function preview(s,i){
   const m=s.course?.mountain||s
   return i%3===2?names[m.sections?.[i]?.showpiece?.kind??pick(m,i)]:''
 }
 function make(s,m,q,i){
   const kind=pick(m,i)
   const markers=([0,6,7].includes(kind)?[]:[202,490,844]).map((offset,j)=>{
     const d=q.start+offset,g=mountain.sample(q,d)
     const side=(j===1?-1:1)*q.sign
     const shift=[0,0,0,.205,.16,.23][kind]
     const x=mountain.clamp(g.x+shift*side,g.lo+.115,g.hi-.115)
     return {d,x,side,r:[0,.31,.28,.17,.14,.165][kind]}
   })
   return {kind,markers,final:i===8,start:q.start,began:s.time,progress:0,
     // Deep snow and low arches must leave time to react even at the end.
     limit:([7,9,5,12].includes(q.k)?10.4:8.8)-(i===8?.65:0)}
 }
 function update(s,emit,hurt,launch){
   if(!s.legend||s.outcome)return
   const m=s.course.mountain,q=m.current
   if(!q||!q.locked||s.legend.park&&s.d<q.start)return
   const i=m.sections.indexOf(q)
   if(i%3!==2)return
   if(!q.showpiece){
     q.showpiece=make(s,m,q,i)
     if(s.legend.plus&&q.showpiece.kind<2)rides.setup(s,q,q.showpiece)
     if(s.legend.plus&&q.showpiece.kind===7)roofs.setup(s,q,q.showpiece)
     emit('overture',{kind:q.showpiece.kind,name:names[q.showpiece.kind]})
   }
   const a=q.showpiece,k=a.kind,d=s.d-a.start
   if(a.done)return
   // These extend a freely chosen jump, never a mandatory launch before a roof.
   if(k===6&&s.events.some(e=>e.type==='jump')&&(![7,9].includes(q.k)||d>650)){
     s.air=s.flight=Math.min(2.4,s.flight*1.32)
   }
   if(k===0){
     a.left=a.limit-(s.time-a.began)
     a.pressure=mountain.clamp(.48+(s.time-a.began-d/1000*a.limit)*.24)
   }
   if(a.ride)rides.step(s,q,a,emit)
   for(const t of a.markers){
     if(t.done||t.d>s.d)continue
     t.done=true
     const above=s.air>.035&&s.flight-s.air>.035
     t.hit=Math.abs(s.x-t.x)<=t.r&&(k===1||k===2?above:k===4||!s.air)
     if(!t.hit)continue
     a.progress++
     if(k===1)s.rush=Math.max(s.rush,.52)
     if(k===3)s.rush=Math.max(s.rush,.62)
     if(k===5)s.speed=Math.min(212,s.speed+24)
     emit('seal',{kind:k,x:t.x,level:a.progress})
   }
   if(a.village)roofs.step(s,q,a,emit)
   if(k===6||k===7&&!a.village){
     for(const e of s.events)if(k===6?e.type==='land'&&e.trick&&e.bonus>0:e.type==='perfect')a.progress++
   }
   if(d<1000)return
   a.done=true;a.ended=s.time
   a.won=a.ride?rides.finish(s,a,emit):k===0?a.left>=0:a.progress>=2
   const bonus=a.won?(a.final?10000:3500):0
   if(a.won&&k===4&&s.hearts<3){s.hearts++;s.restored++;emit('recoverHeart',{name:'Rescue +1 ♥'})}
   if(a.final){s.legend.medal=a.won;s.legend.finalTick=s.tick}
   const result={name:names[k],won:a.won,bonus,final:a.final}
   if(a.village)Object.assign(result,{rideBonus:a.village.earned,rideLabel:'Roofs '+a.progress+'/3'})
   if(a.ride)Object.assign(result,{rideBonus:a.ride.points,rideLabel:rides.label(a)})
   ;(s.legend.scenes??=[]).push(result)
   s.points+=bonus
   emit('curtain',{...result,name:a.won?(a.final?'Gold medal':'Stage clear')+' +'+bonus:'Challenge missed'})
 }
 function cue(s){
   const a=s.course.mountain?.current?.showpiece
   if(!a||s.crash||s.course.mountain.vault?.lodge)return
   const k=a.kind
   if(a.done){
     if(s.time-a.ended>2.5)return
     return {title:a.won?(a.final?'Gold medal +10,000':'Stage clear +3,500'):'Challenge missed',detail:a.ride?rides.label(a):names[k],tone:a.won?'safe':'guide'}
   }
   if(a.village)return roofs.cue(s,a)
   if(a.ride)return rides.cue(s,a)
   if(!k)return {title:a.left<=0?'Snow caught up':names[k],detail:a.left<=0?'No medal · Ski on':'Sprint · '+Math.ceil((1000+a.start-s.d)/4)+' m in '+a.left.toFixed(1)+'s',tone:'warn'}
   const title=names[k]+' · '+Math.min(2,a.progress)+'/2'
   const next=a.markers.find(t=>!t.done)
   if(a.progress>=2)return {title,detail:'Finish the section',tone:'safe'}
   if(next&&(k===1||k===2)&&!s.air&&(next.d-s.d)<s.speed*.48)return {title:'Jump now!',detail:goals[k],tone:'jump',action:'jump'}
   return {title,detail:goals[k],tone:'guide'}
 }

 // All scenery is drawn in the game's 800-unit viewport. Keep the active
 // corridor clear, even on narrow portrait screens.
 function sky(s,a){
   const k=a.kind,t=reduced||quietFlashes?0:s.time
   rect(0,0,W,295,0,grad(0,295,palette[k],palette[k]+'99',palette[k]+'00'))
   const portrait=W<800
   const base=portrait?Math.max(208,800*145/innerHeight+27):152
   const fit=Math.min(1,W/455)
   const shift=portrait?0:Math.min(.26*W,372)
   if(k===2){
     // Serrated ice scales and two articulated wings.
     for(let j=17;j>=0;j--){
       const u=.4*j+t*2
       at(M+shift+(125-j*16+32*Math.sin(t))*fit,base-21*Math.cos(u),fit*(1-j*.044))
       if(j===7||j===4){
         const h=66+31*Math.sin(t*4+j*.1)
         path([-12,0,-93,-h*.4,-73,-h,-31,-h*.42,24,-12],'#81f2ff',ink,2)
         path([-12,0,-93,-h*.4,-31,-h*.42],'#1887cd')
         path([-73,-h,-31,-h*.42,-12,0],null,white,3)
       }
       path([-16,0,-23,-29,5,-11,18,5,-9,15],'#1d83cd',ink,2)
       path([-23,-29,7,-10,-6,1],'#b4ffff')
       if(!j){
         path([-21,0,-43,-39,7,-13,43,-5,44,9,15,9,32,17,8,20],'#55eafb',ink,3)
         path([-43,-39,7,-13,-14,-10],white)
         path([-13,-11,16,-6,6,3,-2,1],ink);oval(6,-4,3,3,gold)
       }
       end()
     }
   }else if(k===4){
     at(M+shift+W*.12*Math.sin(t),base+6*Math.cos(t*3),fit)
     path([-31,-5,-103,-18,-106,-37,-96,-36,-86,-26,-21,-14],'#ff5732',ink,3)
     path([-46,-13,-13,-26,27,-25,51,-7,56,13,31,23,-26,20],'#ff5732',ink,4)
     path([6,-22,26,-21,46,-7,49,3,6,3],ink)
     rect(-24,-15,20,17,4,ink);rect(-25,5,27,9,2,white);rect(-16,-4,9,27,2,white)
     path([-16,21,-16,31,21,31,21,23,21,31,39,31,50,25],null,ink,4)
     rect(-6,-36,8,12,2,ink);rect(-92,-39,180,5,2,ink)
     end()
   }else if(k===3){
     at(M+shift,base+47,fit)
     path([-148,7,-42,-49,-22,-83,18,-83,55,-42,160,9],'#462548',ink,3)
     path([-40,-45,-15,-83,13,-83,50,-8,4,-51,-28,-25,-12,-53],'#f34425')
     path([-14,-82,10,-82,16,-57,-3,-72,-15,-47],gold)
     for(let j=0;j<18;j++){
       const z=(j*.35+t*.6)%1,x=(j%2?1:-1)*(3+j*3)
       path([x*z,-84-170*z*(1-z),x*z+6,-76-170*z*(1-z),x*z-3,-79-170*z*(1-z)],j%2?gold:'#ff612f')
     }
     end()
   }else if(k===6||k===1){
     at(M+(portrait?.32:.25)*W,base,fit*.82)
     oval(0,0,42,42,grad(-44,44,'#ffef9c','#ff7b73'))
     if(k===6){c.rotate(-.35);oval(0,0,69,11,null,'#8ae5ff',5)}
     end()
     if(k===1){
       const y=base+16
       path([0,y,W,y],null,ink,5)
       for(let j=0;j<=W;j+=83)path([j,y,j+11,y+14,j+18,y+34,j+26,y+14,j+36,y],ink)
       at((t*146)%(W+384)-20,y,fit)
       for(let j=0;j<=3;j++){
         at(-j*99,0)
         const pts=j?[-98,-3,-98,-34,-2,-34,-2,-3]:[-98,-3,-98,-34,-36,-34,-7,-18,0,-3]
         path(pts,'#ed4254',ink,3)
         for(let m=0;m<4;m++)rect(-92+17*m,-28,13,10,2,'#ffeda8')
         if(!j)path([-23,-20,-8,-13,-25,-12],white)
         rect(-97,-10,86,3,1,gold)
         end()
       }
       end()
     }
     for(let j=0;j<22;j++)spark((j*317.2)%W,70+(j*89%133),3+2*Math.cos(t+j))
   }else if(k===7||a.done&&a.won){
     for(let j=0;j<3;j++){
       const r=!t?.5:(t*.78+j*.33)%1
       at(W*(j+.5)/3,base+7,fit)
       for(let i=0;i<12;i++){
         const angle=i*pi/6
         const color=[gold,'#ff796e','#67ffed'][j]
         const x=Math.cos(angle)*r*91,y=Math.sin(angle)*r*69+20*r*r
         path([x*.56,y*.56,x,y],null,color+'ab',3)
         spark(x,y,10-8*r,color)
       }
       end()
     }
   }
 }
 function trail(s,p){
   const a=s.course.mountain.current?.showpiece
   if(!a)return
   const k=a.kind,t=reduced?0:s.time
   c.save()
   c.globalAlpha=mountain.clamp((s.d-a.start)/55)*mountain.clamp((a.start+1160-s.d)/140)
   sky(s,a)
   if(a.ride)rides.draw(s,p,a)
   if(a.village)roofs.draw(s,p,a)
   else if(k===7){
     for(const off of [202,490,844]){
       const d=a.start+off
       if(d-s.d>282||d-s.d< -30)continue
       const [x,y,z]=p(d,mountain.sample(s.course.mountain.current,d).x)
       at(x,y,z)
       const w=U*.119
       path([-w,0,-w,-68,w,-68,w,0],'#ffc925aa',white,3)
       spark(0,-34,18)
       end()
     }
   }
   if(k===5||k===3){
     for(const sign of [-1,1]){
       at(sign<0?0:W,0);c.scale(-sign,1)
       const w=Math.min(W*.16,136),base=k===5?'#008bce':'#eb3728',light=k===5?'#52ede6':gold
       for(let j=0;j<10;j++){
         const y=232+j*63,v=w*(.55+.25*Math.sin(t*4+j))
         path([0,y,v,y+35,v*.85,y+109,0,y+130],base)
         path([0,y+1,v,y+35,v*.36,y+25,v*.85,y+109],light)
         path([0,y,v,y+35,v*.36,y+25],null,k===5?white:gold,4)
       }
       end()
     }
   }
   for(const m of a.markers){
     const gap=m.d-s.d
     if(gap>278||gap< -72)continue
     const [x,y,z]=p(m.d,m.x)
     if(k===1){
       const [l,h]=p(m.d+30,m.x)
       const r=U*z*.37
       path([l-r*.82,h,l+r*.82,h,x+r,y,x-r,y],'#2e5c96',white,3)
       at(x,y,z)
       const w=U*.37
       rect(-w,0,w*2,28,5,'#d23f49',ink,3)
       for(let j=-2;j<=2;j++)rect(j*w*.34-8,6,16,10,2,'#ffea87')
       path([-24,-11,0,-21,24,-11],null,gold,6);path([-24,-26,0,-36,24,-26],null,gold,6);end()
     }else if(k===2){
       at(x,y-74*z,z)
       oval(0,0,U*m.r,61,null,ink,12);oval(0,0,U*m.r,61,null,m.hit?gold:'#57fbff',7)
       path([-14,6,0,-12,14,6],null,white,6)
       end()
     }else{
       at(x,y,z)
       oval(0,0,U*m.r,24,m.hit?gold:k===4?'#f45445':'#14cede',ink,3)
       if(k===4){rect(-6,-18,12,36,2,white);rect(-18,-6,36,12,2,white)}
       else path([-20,5,-8,-5,6,5,20,-5],null,white,6)
       end()
     }
   }
   c.restore()
 }
 function foreground(s){
   const a=s.course.mountain.current?.showpiece
   if(a?.final&&a.won&&a.done){
     const time=s.time-a.ended
     c.save()
     c.globalAlpha=Math.min(1,time*3)
     for(const side of [-1,1]){
       const x=M+W*.32*side
       const y=160+side*36
       const t=reduced||quietFlashes?.7:(time*.72+(side+1)*.22)%1
       for(let j=0;j<18;j++){
         const r=2*pi*j/18
         const dist=(j%2?95:61)*t
         spark(x+dist*Math.cos(r),y+dist*Math.sin(r)+25*t*t,10-7*t,[gold,white,'#ff65b5'][j%3])
       }
     }
     c.restore()
   }
   if(!a||a.kind!==0||a.ride)return
   c.save()
   c.globalAlpha=mountain.clamp((s.d-a.start)/100)*(a.done?mountain.clamp(1-(s.time-a.ended)*2):1)
   avalanche({pressure:a.pressure*.6})
   c.restore()
 }
 return {update,preview,cue,trail,foreground,names}
})()
if(typeof module!=='undefined')module.exports=Spectacle
