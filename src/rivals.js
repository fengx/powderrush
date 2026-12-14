const Team=(()=>{
 const kinds=['Rookie','Pro','Boarder','Racer','Acrobat','Tourist','Coach','Rival','Gold','Yeti']
 const colors=['#ea614a','#23ceae','#8959ee','#ed2c78','#11a4ec','#ef8934','#155ba0','#733acf','#ffbf16','#a6e8ff']
 function skier(kind,d,x,speed=32){
   return {kind,d,x,pos:x,speed,hue:kind*33+2,lead:0}
 }
 function course(api,id){
   const {racers,add,coins}=api
   if(id==='tour'){
     racers.length=0
     racers.push(skier(1,1350,.18,49),skier(2,1730,-.36,46),skier(7,4420,.42,49))
     return
   }
   if(id!=='traffic')return
   for(let i=0;i<10;i++){
     const target=220+i*323
     const speed=[36,52,31,61,36,0,28,53,39,30][i]
     const when=Math.log(1+target*.009/82)/.009
     const r=skier(i,target-speed*when,i%2?.4:-.42,speed)
     racers.push(r)
     coins(target-113,r.x,r.x,4,21)
     if(i===4)add('ramp',target-44,r.x,{big:true})
     if(i===6)api.tile('turbo',target-87,target+75,r.x,.23)
     if(i===8){coins(target+45,.4,.79,6);add('giant',target+208,.79)}
     if(i===9)add('gate',target+222,0,{w:.44})
   }
   return 3560
 }
 function update(s,emit,dt){
   const crowd=s.course.racers
   const delta=dt*(s.powers.freeze?0:s.timeScale)
   for(const r of crowd){
     const kind=r.kind,dist=r.d-s.d,t=s.worldTime
     if(kind==null){
       r.d+=r.speed*delta;r.pos=r.x+.16*Math.sin(t*2+r.hue)
     }else{
       const wave=[.16,.03,.41,.12,.17,0,.07,.24,.28,.22][kind]
       r.d+=r.speed*delta
       r.pos=r.x+wave*Math.sin(t*([6,.7,1.4,3,1,0,1,1.6,.75,3][kind])+kind)
       if(kind===0&&!r.passed&&dist<89)r.fallen=true
       if(kind===4&&dist<119&&!r.takeoff){r.takeoff=t;emit('copyCue')}
       if(kind===8){
         const progress=Math.max(0,Math.min(1,(305-dist)/255))
         r.pos=r.x+(0.78-r.x)*progress*progress*(3-2*progress)
         if(dist<175&&!r.passed&&Math.abs(s.x-r.pos)<.27)r.lead+=dt
       }
       if((kind===3||kind===7)&&dist<198&&!r.deadline){r.deadline=s.time+(kind===3?6.4:3.65);emit('challenge')}
       r.pose=r.fallen?'buried':dist<0?'celebrate':kind===5?'goggles':kind===3?'tuck':kind===8?'look':kind===0?'panic':kind===9?'flail':'skate'
       if(dist<165&&dist>24&&Math.abs(r.pos-s.x)<.21&&!r.fallen){
          r.draft=(r.draft||0)+dt
          if(r.draft>.38&&!r.drafted){r.drafted=true;if(s.id==='tour'&&r.deadline)r.deadline+=.6;emit('draft');s.speed=Math.min(176,s.speed+20);s.points+=60}
       }
     }
     if(r.d>s.d||r.passed)continue
     r.passed=true
     const gap=Math.abs(s.x-r.pos)
     let action='pass',gain=40
     if(kind!=null){
       if(s.rush||s.super||s.ground==='turbo'){
         action='reaction';gain=160
         for(const friend of crowd)if(friend.d>=s.d-10&&friend.d<s.d+240)friend.wave=t
       }else if(kind===0&&gap>=.15&&gap<.43){action='rescue';gain=200;r.fallen=false}
       else if(kind===4&&s.air&&s.trick==='flip'){action='copy';gain=350}
       else if(kind===8&&r.lead>.55){action='guide';gain=500;s.sky=s.d+200;s.course.objects.push({type:'bonus',d:s.d+99,x:.78})}
       else if(kind===3||kind===7){
         const win=s.time<=r.deadline
         action=win?'raceWin':'raceLoss';gain=win?250:0
         s.duels.push({rival:kinds[kind],win})
       }else if(gap<.115&&!s.air&&!s.immune&&!s.shield){
         action='jostle';gain=0;s.speed*=.89;s.wobble=.28
       }else if(gap<.24){action='closePass';gain=100}
     }
     s.passes++;emit(action,{x:r.pos});s.points+=gain
   }
 }
 return {course,skier,update,kinds,colors}
})()
if(typeof module!=='undefined')module.exports=Team
