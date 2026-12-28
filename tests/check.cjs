'use strict';
const check=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const cfg=require('../input/night.json'),mk=require('../src/berths.js'),e=mk(cfg);
const q=(day=0,from=0,to=5,adults=1,kids=1)=>({day,from,to,adults,kids});
const ids=e.seats;
let checks=0,routes=0,noSeats=0,probes=0;
function mask(a,b){return ((1<<b)-1)^((1<<a)-1)}
// Independent enumeration: assign each possible set of children explicitly.
const choices=[];
function count(x){let t=0;while(x){t+=x&1;x>>=1}return t}
for(let bits=1;bits<65536;bits++){
 const size=count(bits);if(size>4)continue;
 const names=ids.filter((v,i)=>bits>>i&1),lower=count(bits&0x3333);
 const rooms=[0,4,8,12].filter(j=>(bits>>j)&15).length;
 let limit=0;
 for(let young=bits;young;young=(young-1)&bits){
   if(young&0xcccc)continue;
   const adult=bits^young;
   if([0,4,8,12].every(j=>count((young>>j)&15)<=count((adult>>j)&15)))limit=Math.max(limit,count(young))
 }
 choices.push({bits,size,names,lower,rooms,limit,key:names.join('')});
 for(let child=0;child<=Math.floor(size/2);child++){
   const roles=e.placements(q(0,0,5,size-child,child),names);
   check.equal(!!roles,child<=limit);probes++;
   if(roles){
     check.equal(roles.children.length,child);
     check.ok(roles.children.every(x=>x[1]==='1'||x[1]==='2'));
     check.deepEqual(roles.children.concat(roles.adults).sort(),names);
     for(const r of cfg.rooms)check.ok(roles.adults.filter(s=>s[0]===r).length>=roles.children.filter(s=>s[0]===r).length)
   }
 }
}
const sortKey=(a,b)=>a.rooms-b.rooms||a.lower-b.lower||(a.key<b.key?-1:a.key>b.key?1:0);
choices.sort(sortKey);
for(let day=0;day<3;day++)for(let i=0;i<5;i++)for(let j=i+1;j<=5;j++){
 const state=e.newDay();routes++;
 let busy=0;
 for(const [f,t,...set] of cfg.sold[day])if(mask(f,t)&mask(i,j))for(const name of set)busy|=1<<ids.indexOf(name);
 const free=ids.filter((x,k)=>!(busy>>k&1));
 check.deepEqual(e.list(state,q(day,i,j)),free);
 for(let size=1;size<=4;size++)for(let k=0;k<=Math.floor(size/2);k++){
   const p=q(day,i,j,size-k,k);
   const cand=choices.find(x=>!(x.bits&busy)&&x.size===size&&x.limit>=k);
   const got=e.suggest(state,p);checks++;
   check.deepEqual(got,cand?cand.names:[]);
   if(!cand){noSeats++;continue}
   let adult=0;for(let l=i;l<j;l++)adult+=cfg.legs[l];
   const total=adult*(size-k)+Math.round(adult*0.6)*k+cand.lower*24;
   const t=e.newDay();
   const quote=e.hold(t,p,got);check.equal(quote.bill.total,total);
   check.deepEqual(e.list(t,p),free.filter(x=>!got.includes(x)));
   const sale=e.purchase(t);check.deepEqual(sale.seats,got);
   check.deepEqual(e.list(t,p),free.filter(x=>!got.includes(x)));
   e.cancel(t,sale.id);check.deepEqual(e.list(t,p),free);
   check.equal(sale.log.reduce((s,x)=>s+x.delta,0),0)
 }
}
check.equal(checks,360);
check.equal(routes,45);
const day=e.newDay();
check.deepEqual(e.list(day,q()),['A3','A4','B2','B3','C3','D1','D2','D3','D4']);
check.deepEqual(e.suggest(day,q()),['B2','B3']);
check.deepEqual(e.suggest(day,q(0,0,5,2,2)),['D1','D2','D3','D4']);
check.deepEqual(e.suggest(day,q(0,0,5,2,0)),['A3','A4']);
check.equal(e.list(day,q(1)).length,0);check.equal(e.list(day,q(1,0,4)).length,14);
check.deepEqual(e.fares(q(),['B2','B3']),{adult:188,child:113,upgrades:1,total:325});
const H=e.hold(day,q(),['B2','B3']);check.equal(H.until,1240);
check.throws(()=>e.hold(day,q(),['D1','D3']),/busy/);
check.equal(e.advance(day,9),false);check.equal(e.advance(day,1),true);
check.throws(()=>e.purchase(day),/expired/);check.equal(day.orders.length,0);
e.hold(day,q(),['B2','B3']);const order=e.purchase(day);
check.equal(order.id,'DL-001');
check.throws(()=>e.hold(day,q(),['B2','B3']),/occupied/);
check.throws(()=>e.hold(day,q(),['B2','B3'],order.id),/unchanged/);
check.throws(()=>e.hold(day,q(1),['D1','D3'],order.id),/occupied/);
check.throws(()=>e.hold(day,q(2,0,4),['A1','A3'],order.id),/sameParty/);
check.equal(e.hold(day,q(2),['A1','A2'],order.id).delta,24);
check.throws(()=>e.cancel(day,order.id),/busy/);
e.release(day);
check.deepEqual(day.orders,[order]);check.equal(day.orders[0].log.length,1);
e.hold(day,q(2),['A1','A2'],order.id);check.ok(e.advance(day,10));
check.throws(()=>e.purchase(day),/expired/);check.equal(day.orders[0].q.day,0);
e.hold(day,q(2),['A1','A2'],order.id);const moved=e.purchase(day);
check.equal(moved.id,'DL-001');check.equal(moved.bill.total,349);check.equal(moved.q.day,2);
check.equal(day.orders.length,1);check.equal(e.list(day,q()).length,9);
check.ok(!e.list(day,q(2)).includes('A1'));
e.cancel(day,order.id);check.deepEqual(moved.log.map(a=>a.delta),[325,24,-349]);
check.throws(()=>e.cancel(day,order.id),/order/);check.equal(e.list(day,q(2)).length,9);
// Original departure can cap a change request sooner than the new departure.
const last=e.newDay();
e.hold(last,q(),['B2','B3']);e.purchase(last);e.advance(last,25);
check.equal(e.hold(last,q(2),['A1','A2'],'DL-001').until,1260);
check.ok(e.advance(last,5));check.equal(last.orders[0].live,true);
check.throws(()=>e.cancel(last,'DL-001'),/oldClosed/);
check.throws(()=>e.hold(last,q(),['D1','D3']),/closed/);
check.throws(()=>e.hold(last,q(2),['A1','A2'],'DL-001'),/oldClosed/);
check.equal(e.suggest(last,q()).length,0);check.ok(e.suggest(last,q(0,1)).length>0);
const through=e.newDay(),single=(a,b)=>q(0,a,b,1,0);
e.hold(through,single(0,2),['D1']);e.purchase(through);
check.ok(e.list(through,single(2,5)).includes('D1'));
e.hold(through,single(2,5),['D1']);check.equal(e.purchase(through).id,'DL-002');
check.throws(()=>e.hold(through,single(1,3),['D1']),/occupied/);
e.cancel(through,'DL-001');check.ok(e.list(through,single(0,2)).includes('D1'));
check.ok(!e.list(through,single(2,3)).includes('D1'));
for(const seats of [['D1','D1'],['A3','A4'],['B2','D1'],['D1','X3'],[]])check.throws(()=>e.hold(e.newDay(),q(),seats),/family/);
for(const bad of [q(3),q(0,2,2),q(0,1,6),q(0,-1,2),q(0,1.5,4)])check.throws(()=>e.list(day,bad),/route/);
for(const bad of [q(0,0,5,4,1),q(2,1,2,0,0),q(0,0,5,1,2)])check.throws(()=>e.list(day,bad),/party/);
const broken=JSON.parse(JSON.stringify(cfg));broken.sold[0].push([1,3,'A1']);check.throws(()=>mk(broken),/duplicate/);
const entry=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
check.doesNotMatch(entry,/<script[^>]*src=|<link[^>]*href=|fetch\(|localStorage|XMLHttpRequest/);
check.ok(entry.includes('id="sky"'));
console.log('PASS DL17 | '+routes+' routes | '+checks+' party searches | '+noSeats+' unavailable | '+probes+' allocation checks');
console.log('PASS B2+B3 325 | exact expiry | change +24 | ledger 325/24/-349 | boundary D1 | cut-off');
