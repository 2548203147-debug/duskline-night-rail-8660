'use strict';
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f;else root.ticketOffice=f})(globalThis,function office(cfg){
 const check=(v,code)=>{if(!v)throw new Error(code)};
 const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
 const seats=cfg.rooms.flatMap(r=>[1,2,3,4].map(n=>r+n));
 const end=cfg.stops.length-1,last=cfg.days-1;
 const lower=t=>t[1]==='1'||t[1]==='2';
 const overlaps=(a,b,x,y)=>a<y&&x<b;
 check(cfg.days===3&&end===5&&cfg.sold.length===cfg.days&&/^[A-Z]{2}\d+$/.test(cfg.code),'service');
 check(cfg.rooms.join('')==='ABCD'&&cfg.rooms.length===4&&cfg.legs.length===end&&cfg.legs.every(n=>int(n,1,500)),'layout');
 check(cfg.stops.every((s,i)=>int(s[2],0,2879)&&(!i||s[2]>cfg.stops[i-1][2]))&&cfg.keep===10&&cfg.cut===5,'schedule');
 const claims=cfg.sold.map(day=>{
   const perLeg=Array.from({length:end},()=>new Set());
   for(const [a,b,...list] of day){
     check(int(a,0,end-1)&&int(b,a+1,end)&&list.length,'segment');
     for(const seat of list)for(let i=a;i<b;i++){
       check(seats.includes(seat)&&!perLeg[i].has(seat),'duplicate');
       perLeg[i].add(seat)
     }
   }
   return perLeg
 });
 function newDay(){return {now:cfg.startMinute,next:1,orders:[],hold:null}}
 function validate(q){
   check(q&&int(q.day,0,last)&&int(q.from,0,end-1)&&int(q.to,q.from+1,end),'route');
   check(int(q.adults,1,4)&&int(q.kids,0,q.adults)&&q.kids+q.adults<=cfg.capacity,'party')
 }
 const at=(q,i)=>q.day*1440+cfg.stops[i][2];
 const close=q=>at(q,q.from)-cfg.cut;
 function oldOrder(s,id){
   const t=s.orders.find(x=>x.id===id&&x.live);
   check(t,'order');return t
 }
 function changeable(s,id,q){
   const prev=oldOrder(s,id);
   check(s.now<close(prev.q),'oldClosed');
   if(q)check(['from','to','adults','kids'].every(k=>q[k]===prev.q[k]),'sameParty');
   return prev
 }
 function blocked(s,day,leg,seat,skip='',includeHold=true){
   if(claims[day][leg].has(seat))return 'fixed';
   for(const t of s.orders)if(t.live&&t.id!==skip&&t.q.day===day&&t.q.from<=leg&&t.q.to>leg&&t.seats.includes(seat))return t.id;
   const h=s.hold;
   if(includeHold&&h&&s.now<h.until&&h.q.day===day&&h.q.from<=leg&&h.q.to>leg&&h.seats.includes(seat))return 'hold';
   return ''
 }
 function list(s,q,skip='',includeHold=true){
   validate(q);
   return seats.filter(seat=>{
     for(let i=q.from;i<q.to;i++)if(blocked(s,q.day,i,seat,skip,includeHold))return false;
     return true
   })
 }
 function fares(q,pick){
   validate(q);
   const adult=cfg.legs.slice(q.from,q.to).reduce((a,b)=>a+b,0);
   const child=Math.floor((adult*cfg.childPercent+50)/100);
   const upgrades=pick.filter(lower).length;
   return {adult,child,upgrades,total:adult*q.adults+child*q.kids+cfg.lower*upgrades}
 }
 function placements(q,pick){
   if(!Array.isArray(pick)||pick.length!==q.adults+q.kids||new Set(pick).size!==pick.length||!pick.every(x=>seats.includes(x)))return null;
   const group=pick.slice().sort(),young=[];
   for(const room of cfg.rooms){
     const inRoom=group.filter(t=>t[0]===room);
     const cap=Math.min(Math.floor(inRoom.length/2),q.kids-young.length);
     young.push(...inRoom.filter(lower).slice(0,cap))
   }
   if(young.length!==q.kids)return null;
   return {children:young,adults:group.filter(t=>!young.includes(t))}
 }
 function suggest(s,q,skip=''){
   const free=list(s,q,skip),num=q.adults+q.kids;
   if(free.length<num||s.now>=close(q))return [];
   const cur=[];let best=[],min=Infinity;
   function visit(start){
     if(cur.length===num){
       if(!placements(q,cur))return;
       // A cabin always outranks any number of lower-berth supplements.
       const cost=new Set(cur.map(x=>x[0])).size*5+cur.filter(lower).length;
       if(cost<min){min=cost;best=cur.slice()}
       return
     }
     for(let i=start;i<=free.length-(num-cur.length);i++){
       cur.push(free[i]);visit(i+1);cur.pop()
     }
   }
   visit(0);return best
 }
 function quote(s,q,pick,skip=''){
   validate(q);
   const prev=skip?changeable(s,skip,q):null;
   check(s.now<close(q),'closed');
   const roles=placements(q,pick);
   check(roles,'family');
   const free=list(s,q,skip,false);
   check(pick.every(x=>free.includes(x)),'occupied');
   const group=pick.slice().sort();
   check(!prev||q.day!==prev.q.day||group.join()!==prev.seats.join(),'unchanged');
   const bill=fares(q,pick);
   return {q:{day:q.day,from:q.from,to:q.to,adults:q.adults,kids:q.kids},seats:group,roles,bill,skip,delta:bill.total-(prev?prev.bill.total:0)}
 }
 function hold(s,q,pick,skip=''){
   check(!s.hold,'busy');
   const item=quote(s,q,pick,skip);
   const limit=Math.min(s.now+cfg.keep,close(q),skip?close(oldOrder(s,skip).q):Infinity);
   s.hold={...item,until:limit};
   return s.hold
 }
 function advance(s,minutes){
   check(int(minutes,1,4320),'clock');
   s.now+=minutes;
   if(s.hold&&s.now>=s.hold.until){s.hold=null;return true}
   return false
 }
 function release(s){s.hold=null}
 function purchase(s){
   const h=s.hold;check(h&&s.now<h.until,'expired');
   const item=quote(s,h.q,h.seats,h.skip);
   const prior=h.skip?oldOrder(s,h.skip):null;
   const id=prior?prior.id:'DL-'+String(s.next).padStart(3,'0');
   const entry={at:s.now,day:item.q.day,seats:item.seats.slice(),event:prior?'change':'book',delta:item.delta};
   const t={id,live:true,q:item.q,seats:item.seats,bill:item.bill,roles:item.roles,log:(prior?prior.log:[]).concat(entry)};
   if(prior)s.orders[s.orders.indexOf(prior)]=t;else{s.orders.unshift(t);s.next++}
   s.hold=null;return t
 }
 function cancel(s,id){
   check(!s.hold,'busy');
   const t=changeable(s,id);
   t.live=false;t.log.push({event:'cancel',at:s.now,day:t.q.day,seats:t.seats.slice(),delta:-t.bill.total});
   return t
 }
 return {newDay,seats,validate,overlaps,lower,at,close,blocked,list,fares,placements,suggest,hold,release,advance,purchase,cancel}
});
