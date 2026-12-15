// The map shares the actual course seed, branch records and distances with the skier.
const Atlas=(()=>{
 const name=opt=>Mountain.sites[opt.k][0]
 function card(q,side){
   const opt=side<0&&q.rank===4?q.secret:q.choices[side<0?0:1]
   const taken=q.locked&&side===q.side
   const tag=['● Green','■ Blue','◆ Black','◆◆ Black','★ Secret'][opt.rank]
   const badge=q.race?.side===side?'★ ':''
   return '<div class="route '+(taken?'taken':q.locked?'passed':'')+'" style="--line:'+Junctions.inkColors[opt.rank]+'"><b>'+
     (taken?'✓ ':badge)+name(opt)+'</b><small>'+tag+' · ×'+(opt.rank+1)+'</small></div>'
 }
 function view(s,preview=false){
   const m=s.course.mountain
   const i=Math.min(m.total-1,Math.floor(s.d/Mountain.span))
   const index=s.first.win?m.total-1:i
   const title=preview?'Start at the summit':s.first.win?'Village reached':(s.outcome?'Stopped':'You are here')+' · '+m.sections[i].zoneName
   const rows=m.sections.map((q,n)=>{
     const current=n===index
     const x=q.side===1?235:85
     const side=q.locked?(q.side===1?'Right':'Left'):''
     const v=q.zone
     const status=s.first.win||i>n?'✓':current?'●':n+1
     const hint=s.legend?(q.contract|| (q.secret?"★ Far left · Vault +4,000":Legend.directions(q).join("  /  "))):q.choices[0].k===12&&!q.locked?'Powder ×2 · Mint lane speeds up':q.locked?side+' · '+name(q):q.secret?'Hidden line · far left':q.race?'★ '+Challengers.names[q.race.rival]+' on '+(q.race.side>0?'right':'left'):'Steer to choose'
     const trail=(a,chosen)=>'<path d="M160 1 C160 23 '+a+' 8 '+a+' 48 S160 74 160 97" stroke="'+(chosen?'#ffbf00':'#5984a7')+'" stroke-width="'+(chosen?8:4)+'" '+(chosen?'':'stroke-dasharray="5 4"')+' fill="none"/>'
     return '<li class="leg zone'+v+(current?' here':'')+'" aria-label="Section '+(n+1)+' of '+m.total+'">'+
       '<svg viewBox="0 0 320 98" preserveAspectRatio="none" aria-hidden="true">'+
       '<path fill="#ffffff80" d="M0 48L52 5 85 34 120 12 197 76 264 0 320 51V98H0Z"/>'+
       '<path fill="#6395c32e" d="M52 5L26 71 85 34ZM120 12L103 70 197 76ZM264 0L217 76 320 51Z"/>'+
       [6,15,305,314].map((u,j)=>'<path transform="translate('+u+' '+(52+j%2*11)+')" d="M0 0L-5 12H-3L-7 20H7L3 12H5Z" fill="#196577"/>').join('')+
       trail(85,q.locked&&x===85)+trail(235,q.locked&&x===235)+'</svg>'+
       '<div class="waypoint">'+(n+1)+' · '+(q.showdown?Spectacle.preview(s,n):q.change?.name||q.zoneName)+'</div>'+
       card(q,-1)+'<span class="pin">'+status+'</span>'+card(q,1)+
       '<div class="legNote">'+hint+'</div></li>'
   }).join('')
   const percent=Math.min(100,Math.floor(100*s.d/s.course.end))
   return '<section class="atlas"><div class="location">'+title+'<b>'+(i+1)+' / '+m.total+'</b></div>'+
     '<div class="mapLine" style="--pct:'+percent+'%"></div>'+
     '<ol tabindex="0" aria-label="Trail map, scroll from summit to village">'+rows+'<li class="destination">⚑ Village · '+(s.course.end/4000).toFixed(1)+' km</li></ol>'+
     '<div class="legend">← Easier · Coin multiplier · Harder →</div></section>'
 }
 function locate(){
   const box=document.querySelector('.atlas ol')
   if(!box)return
   const here=box.querySelector('.here')
   box.scrollTop=here.offsetTop-Math.max(0,(box.clientHeight-here.offsetHeight)*.35)
 }
 function peaks(count){
   const points=Worlds.names.map((n,i)=>[44+(Math.floor(i/3)%2?2-i%3:i%3)*114,35+Math.floor(i/3)*75])
   const line=points.map(p=>p.join(',')).join(' ')
   const done=points.slice(0,count+1).map(p=>p.join(',')).join(' ')
   return '<div class="peakChart"><svg viewBox="0 0 316 300" preserveAspectRatio="none" aria-hidden="true">'+
     '<path d="M0 70L100 0 180 110 226 40 316 140V300H0Z" fill="#dff9ff"/><path d="M100 0L82 74 180 110 226 40 185 164 300 224 316 300H0V254L112 185Z" fill="#b1d7f0"/>'+
     '<polyline points="'+line+'" fill="none" stroke="#417699" stroke-width="4" stroke-dasharray="5 3"/>'+
     '<polyline points="'+done+'" fill="none" stroke="#02745c" stroke-width="6"/></svg>'+
     points.map(([x,y],i)=>'<button data-peak="'+i+'" class="'+(i<count?'cleared':i===count?'next':'practice')+'" style="left:'+x/3.16+'%;top:'+y/3+'%" aria-label="'+Worlds.names[i]+' · '+(i<count?'Cleared':i===count?'Next':'Practice')+'"><b>'+(i<count?'✓ ':i===count?'▶ ':'')+(i+1)+'</b><span>'+Worlds.names[i]+'</span></button>').join('')+'</div>'
 }
 return {view,locate,peaks}
})()
