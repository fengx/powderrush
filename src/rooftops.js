// The night village. Thin streets divide four chalet roofs. A missed jump
// takes the low line; the following awning lifts the rider back onto snow.
const Rooftops=(()=>{
 const hill=typeof module==='undefined'?Mountain:require('./mountain')
 function setup(s,q,a){
   a.village={lift:0,earned:0,chain:0,streets:[220,485,792].map((t,i)=>{
     const d=a.start+t
     return {d,x:hill.sample(q,d).x+(i===1?-.22:.22)*q.sign}
   })}
   for(const o of s.course.objects)if(o.d>=q.start&&o.d<q.start+1000&&['gate','coin','giant'].includes(o.type))o.hit=o.gone=true
 }
 function step(s,q,a,emit){
   const v=a.village,d=s.d-a.start
   const under=v.streets.find(g=>g.done&&!g.win&&s.d<g.d+115)
   v.lift=42*hill.clamp(Math.min(d/80,(995-d)/80,under?Math.abs(s.d-under.d-55)/55:1))
   for(const g of v.streets){
     if(g.done||s.d<g.d)continue
     g.done=true
     g.win=s.air>.035&&s.flight-s.air>.035&&Math.abs(s.x-g.x)<.4
     if(!g.win){
       v.chain=0;v.low=s.time+1;v.miss=s.air?'Outside arch':'Jump over street'
       s.speed*=.76;emit('bail',{name:'Awning save'})
       continue
     }
     s.flatReady=true
     a.progress++
     const n=350*++v.chain+(s.trick?350:0)
     v.earned+=n;s.points+=n
     emit('roof',{name:'Roof link +'+n})
   }
   const side=q.sign
   if(d>860&&d<969&&!s.air&&Math.abs(s.x-side*.4)<.15){
     v.rail=true;s.speed=Math.max(s.speed,148)
     if(!v.bonus){
       v.bonus=1000;v.earned+=v.bonus;s.points+=v.bonus
       emit('skill',{skill:'rail',name:'Balcony +1,000'})
     }
   }else v.rail=false
 }
 function cue(s,a){
   const v=a.village,g=v.streets.find(t=>!t.done)
   const count=a.progress+'/3'
   if(!g)return {title:'Balcony '+(s.course.mountain.current.sign>0?'→':'←'),detail:v.bonus?'Rail +1,000':'Land on gold · +1,000',tone:'guide'}
   const aim=Math.abs(g.x-s.x)>.30?(g.x<s.x?'← Left':'Right →'):'Through the arch'
   const left=(g.d-s.d)/s.speed
   if(left<.42&&!s.air)return {title:s.charge?'Release now!':'Jump now!',detail:aim,tone:'jump',action:'jump'}
   if(v.low>s.time)return {title:'Awning save',detail:v.miss,tone:'guide'}
   return {title:'Rooftop run · '+count,detail:aim+' · Clear 2 streets',tone:'guide'}
 }
 function draw(s,p,a){
   const q=s.course.mountain.current,v=a.village
   const breaks=[a.start+20,...v.streets.map(t=>t.d),a.start+984]
   for(let i=3;i>=0;i--){
     const front=breaks[i]+13,back=breaks[i+1]-13
     if(front>s.d+283||back<s.d-40)continue
     const color=['#b5315a','#4263ae','#007e79','#bd4b2d'][i]
     const pt=(d,side)=>{
       const [x,y,z]=p(d,hill.sample(q,d).x+side*.83)
       return [x,y-42*z]
     }
     for(let d=Math.min(back,s.d+280);d>Math.max(front,s.d-58);d-=25){
       const n=Math.max(front,d-25)
       for(const side of [-1,1]){
         const b=pt(d,side),e=pt(n,side)
         path([...b,...e,e[0],e[1]+66,b[0],b[1]+52],color)
         path([...pt(d,0),...b,...e,...pt(n,0)],side===1?'#a7dcfc':'#f4fcff')
         path([...b,...e],null,white,5)
       }
     }
     if(front>s.d-30){
       const [x,y,z]=p(front,hill.sample(q,front).x),w=.83*U
       at(x,y,z)
       rect(-w,-42,2*w,67,3,color,ink,3)
       for(let j=-4;j<=4;j++){
         rect(j*w/5-10,-24,20,34,3,'#ffdc7a',ink,3)
         oval((j+.5)*w/5,-40,5,5,j%2?white:gold)
       }
       rect(-w-4,-51,w*2+8,11,5,white)
       end()
     }
   }
   for(const g of v.streets){
     if(g.d-s.d>287||s.d>g.d+12)continue
     const [x,y,z]=p(g.d,g.x)
     at(x,y-42*z,z)
     const w=U*.4
     for(const k of [-1,1]){
       rect(w*k-6,-138,12,140,5,ink)
       rect(w*k-3,-134,6,133,3,gold)
     }
     path([-w,-138,0,-160,w,-138],null,'#ba253f',15)
     for(let i=-3;i<=3;i++)oval(i*w/4,-155+Math.abs(i)*5,7,7,i%2?white:gold)
     path([-27,-27,0,-55,27,-27,27,-12,0,-39,-27,-12],gold,ink,3)
     end()
   }
   if(s.d>a.start+575){
     const pts=[855,960].map(t=>{const [x,y,z]=p(a.start+t,q.sign*.4);return [x,y-44*z]}).flat()
     path(pts,null,ink,11);path(pts,null,gold,6)
   }
 }
 return {setup,step,cue,draw}
})()
if(typeof module!=='undefined')module.exports=Rooftops
