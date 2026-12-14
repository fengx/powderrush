// Flat-shaded ring meshes. Each ring is [height, radius, x-offset, twist].
// Project and shade once per model, then reuse the transparent sprite.
const Facets=(()=>{
 const cache=new Map()
 function model(key,sides,layers,box){
   if(cache.has(key))return cache.get(key)
   const [left,top,width,height,scale]=box
   const bitmap=document.createElement('canvas')
   bitmap.width=width*scale;bitmap.height=height*scale
   const ctx=bitmap.getContext('2d')
   ctx.scale(scale,scale);ctx.translate(-left,-top)
   ctx.lineJoin='round';ctx.lineWidth=.42
   function ring([y,r,x=0,twist=0,bough=0]){
     return Array.from({length:sides},(_,j)=>{
       const a=(j+twist)*Math.PI*2/sides
       const radius=r*(j%2?1-bough*.027:1)
       return [x+radius*Math.cos(a),y+(j%2?bough*.75:0)+bough*.19*Math.sin(j*4+y),radius*Math.sin(a)]
     })
   }
   for(const [base,cap,palette] of layers){
     const lower=ring(base),upper=ring(cap),faces=[]
     function face(a,b,d){
       const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
       const vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2]
       const x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
       const length=Math.hypot(x,y,z)
       if(!length||z+.21*y<=0)return
       const light=(-.76*x+.53*y+.37*z)/length
       const tone=palette[Math.min(palette.length-1,Math.max(0,Math.floor((light+.55)*palette.length/1.55)))]
       faces.push({points:[a,b,d],depth:a[2]+b[2]+d[2],tone})
     }
     for(let j=0;j<sides;j++){
       const k=(j+1)%sides
       face(lower[j],upper[j],lower[k]);face(lower[k],upper[j],upper[k])
     }
     for(const f of faces.sort((a,b)=>a.depth-b.depth)){
       ctx.fillStyle=ctx.strokeStyle=f.tone;ctx.beginPath()
       for(const [x,y,z] of f.points)ctx.lineTo(x,-y+z*.21)
       ctx.closePath();ctx.fill();ctx.stroke()
     }
   }
   const sprite=()=>c.drawImage(bitmap,left,top,width,height)
   cache.set(key,sprite)
   return sprite
 }
 const snow=['#537ab9','#77a4d6','#a2cdf1','#d2edff','#f9fcff','#fff']
 const spruce=['#072c4a','#083e55','#095567','#10706e','#198f86','#38b296']
 const ice=['#332782','#544cc6','#418ae0','#67ccff','#a0ffff','#e6ffff']
 const stone=['#28385c','#37496b','#566589','#7586a0','#96acc1','#b8ccd2']
 function fir(dark){
   const key=dark?'fir':'snowFir'
   if(!cache.has(key)){
     const layers=[[[0,4],[48,3],['#38283f','#5f3b40','#af6541']]]
     for(let i=0;i<4;i++){
       const h=10+16*i,r=33-i*5.6,t=i*.35
       layers.push([[h,r,0,t,7],[h+39,0,0,0],spruce])
       const start=dark?11:7
       layers.push([[h+start,r*(dark?.78:.89),0,t+.08,6],[h+42,0,1],snow])
     }
     model(key,14,layers,[-35,-102,70,108,6])
   }
   cache.get(key)()
 }
 function crag(kind){
   if(!cache.has(kind)){
     const p=kind==='amethyst'?ice:stone
     model(kind,7,[
       [[7,54,0,.3],[72,46,-5,.68],p],
       [[72,46,-5,.68],[125,24,7,.24],p],
       [[125,24,7,.24],[147,0,16],p],
       [[106,37,3,.35],[130,25,7,.24],snow],
       [[130,25,7,.24],[149,0,16],snow]
     ],[-60,-154,120,164,3])
   }
   cache.get(kind)()
 }
 function jewel(blue){
   const p=blue?ice:['#8a1258','#c21654','#ed2362','#ff5967','#ff8d92','#ffdebf']
   model(blue?'aqua':'ruby',7,[[[-27,0],[2,24,0,.42],p],[[2,24,0,.42],[18,14,0,.1],p],[[18,14,0,.1],[25,0],p]],[-26,-28,52,58,3])()
 }
 return {fir,crag,jewel}
})()
