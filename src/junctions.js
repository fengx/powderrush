// The two alternatives are different pieces of mountain, not mirrored skins.
// Green/blue vs black/double black. Pace, gates and optional jump lines scale independently.
const Junctions=(()=>{
 const names=['Green','Blue','Black','Double black','Secret']
 const inkColors=['#037453','#1560ba','#24314f','#61165f','#b24e05']
 const pairs=[[12,0],[7,3],[4,13],[5,9],[2,14],[11,8],[1,6],[12,10],[7,0],[2,3],
  [5,14],[4,6],[11,9],[12,8],[7,13],[2,10],[1,3],[5,0],[11,14],[4,9],
  [7,6],[12,13],[2,8],[5,3],[4,10],[11,0],[1,13],[7,14],[12,6],[2,9]]
 function setup(q,n){
   q.layout=n
   q.choices=pairs[n].map((k,i)=>({k,rank:(n%3===0?0:1)+2*i}))
   if(n%5===4)q.secret={k:11,rank:4}
 }
 function choose(q,x){
   return q.secret&&x<-.87?q.secret:q.choices[x>0?1:0]
 }
 function commit(s,q,emit,sites){
   const pick=choose(q,s.x)
   q.k=pick.k;q.rank=pick.rank;q.side=s.x>0?1:-1
   q.locked=true
   s.course.mountain.path.push({layout:q.layout,k:q.k,rank:q.rank,side:q.side,tick:s.tick})
   emit('branch',{name:names[q.rank]+' · '+sites[q.k][0]})
 }
 return {setup,choose,commit,names,inkColors,pairs}
})()
if(typeof module!=='undefined')module.exports=Junctions
