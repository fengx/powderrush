function encounterArt(o,a,b,z){
 const e=o.e||o,k=e.k,t=reduced?0:clock
 at(a,b,z)
 const ice='#5ce6ff',plum='#602278',steel='#387199'
 function shard(x,y,h){
   path([x-19,y,x-6,y-h,x+17,y],ice,ink,3)
   path([x-6,y-h,x,y,x+14,y],steel)
 }
 function rock(x,y){
   path([x-30,y,x-38,y-30,x-4,y-59,x+30,y-42,x+36,y],steel,ink,4)
   path([x-38,y-30,x-4,y-59,x+30,y-42,x+7,y-29,x-7,y-34],white)
 }
 if(o.type==='visitor'){
   if(k===3)animal(2,t)
   if(k===6){path([0,-29,61,-145,34,-32],gold,red,4);rock(0,0)}
   if(k===11)rider(0,0,.73,Math.sin(t)*.45,0,0,false,{kit:{suit:gold,helmet:plum}})
   if(k===13){oval(0,-26,31,30,white,ink,3);oval(0,-65,22,21,white,ink,3);rect(-31,-89,62,8,3,ink);rect(-19,-111,38,26,5,ink);path([-3,-65,26,-60,-4,-55],red);oval(-6,-72,4,4,ink)}
 }else if(e.special){
   if(k===9){
     for(const x of [-1,1]){
       rect(x*U*.42-4,-202,8,202,4,plum)
       for(let j=0;j<3;j++){
         const a=x*(U*.42-j*31),b=-163+Math.sin(j)*14
         rect(a-13,b-21,26,43,12,red,gold,3)
         rect(a-10,b+22,21,5,1,gold)
       }
     }
   }
   if([0,1].includes(k)){
     for(let i=0;i<5;i++){
       const r=U*.44+9*i
       c.beginPath();c.arc(0,0,r,Math.PI,2*Math.PI);draw(null,k===0?gold:[ice,white,gold,red,plum][i],10)
       spark(Math.sin(i*2+t)*132,-r-35-Math.cos(t*3+i)*24,13,i%2?gold:white)
     }
   }
   if([2,12,14].includes(k)){
     eventObject({type:'drop'},0,0,1.4)
     if(k===2)for(let j=-4;j<=4;j++)rect(j*21,-60,15,58+(j%2)*17,6,ice,white,3)
     if(k===12)for(let i=0;i<9;i++){const h=-45-20*Math.sin(i+t*4);oval(i*26-104,h,21,22,ice,ink,3);shard(i*26-104,h-15,26);if(!i)oval(-108,h,6,6,red)}
   }
   if(k===4||k===10){
     if(k===10){
       path([-380,-354,-24,-168,-6,-145,380,-310],null,ink,6)
       oval(0,0,80,13,'#17324a66')
       at(0,-49,1.82,-.12);cabin(0,-58,1);end()
       for(let i=-3;i<=3;i++)path([i*34-14,-12,i*34,-25,i*34+14,-12],null,ink,7)
     }else path([-170,-190,170,-190,0,-190,0,-66],null,ink,5)
     if(k===4){oval(0,-162,58,32,red,ink,4);oval(23,-165,27,22,ice,ink,4);rect(-89,-200,178,6,2,ink)}
     if(k===4)rect(-37,-68,74,61,8,red,ink,5)
     if(k===4){rect(-23,-45,46,14,2,white);rect(-7,-61,14,46,2,white)}
     else path([-49,0,49,0],null,gold,7)
   }
   if(k===5)eventObject({type:'ball'},0,0,1.28)
   if(k===7){rect(-68,-108,136,110,44,ink,'#b27840',12);for(let i=-1;i<2;i++)spark(i*32,-42,18,gold)}
   if(k===8){oval(0,0,85,21,ice,ink,4);for(let i=-3;i<4;i++)oval(i*19,-36-21*Math.sin(t*4+i),13,29,'#fff9')}
 }else{
   if(k===0){at(-U*.34,0,1,e.f*1.5);pine(0,0,U*.6);end()}
   if(k===1)eventObject({type:'ball'},0,0,1)
   if(k===2||k===13){eventObject({type:'drop'},0,0,1);if(k===13)for(let i=-2;i<=2;i++)rect(i*42,-14,38,33,4,'#b27750',ink,3)}
   if(k===3||k===17){
     for(let i=-3;i<=3;i++)oval(i*31,-25+13*Math.sin(t*6+i),39,44,white,steel,4)
     if(k===17){rect(-41,-112,82,87,19,red,ink,5);oval(0,-77,32,32,ink,ice,5)}
   }
   if(k===4)rock(0,-175*(1-e.f))
   if(k===5||k===6)animal(k===5?3:1,t)
   if(k===7||k===8){
     rect(-52,-75,104,65,17,k===7?gold:red,ink,4);rect(-38,-68,76,29,8,ice,ink,4)
     rect(-68,-24,136,24,6,k===7?steel:ink,ink,4)
     if(k===8)for(let i=0;i<3;i++)path([-29,22+i*26,0,7+i*26,29,22+i*26],null,'#098574',8)
   }
   if(k===9)eventObject({type:'train'},0,0,1)
   if(k===10)for(let i=-1;i<=1;i++)spectatorAt(i)
   function spectatorAt(i){at(i*52,-Math.abs(i)*16,.75);spectator(i?red:gold,t);end()}
   if(k===11){at(0,-22,1,.2*Math.sin(t*4));rect(-68,-13,136,26,13,plum,ink,4);for(let i of [-1,1])rect(i*30-7,-18,14,30,6,gold);end()}
   if(k===12)for(let i=0;i<5;i++){const x=-120+((t*140+i*42)%190);path([x,i*-23,x+90,i*-23,x+72,i*-23-10],null,steel,6)}
   if(k===14)for(let i of [-1,1])shard(i*U*.27,0,124)
   if(k===15)for(let i of [-1,0,1]){at(i*29,-125*(1-e.f),1,pi);shard(0,63,63);end()}
   if(k===16){const h=-72-156*(1-e.f);rect(-36,h,72,72,6,'#ad6034',ink,4);path([-31,h+4,31,h+68],null,gold,9);path([-31,h+68,31,h+4],null,gold,9)}
 }
 end()
}
