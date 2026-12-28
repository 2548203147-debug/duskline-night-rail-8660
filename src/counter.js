'use strict';
const $=id=>document.getElementById(id),E=ticketOffice(timetable),s0=()=>({from:0,to:5,adults:1,kids:1,day:0});
let state=E.newDay(),q=s0(),en=false,view='book',swap='',pick=E.suggest(state,q),notice='',alarm=false;
const t=(zh,eg)=>en?eg:zh,stop=i=>timetable.stops[i][+en];
const clockText=m=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const date=d=>t('9月'+(18+d)+'日','Sep '+(18+d)),when=m=>date(Math.floor(m/1440))+' '+clockText(m);
const weekday=i=>t(['周五','周六','周日'][i],['Fri','Sat','Sun'][i]);
const diff=m=>(m>0?'+':m<0?'−':'')+'¥'+Math.abs(m);
const txt=(id,a,b)=>$(id).textContent=t(a,b);
const btn=(act,copy,key='',cls='',dis=false,more='')=>'<button type="button" data-act="'+act+'" data-id="'+key+'" class="'+cls+'" '+(dis?'disabled':'')+' '+more+'>'+copy+'</button>';
const row=(a,b,cls='')=>'<div class="line '+cls+'"><span>'+a+'</span><b>'+b+'</b></div>';
const announce=(a,b,warn=false)=>{notice=t(a,b);alarm=warn};
const label=(p,k)=>p.adults+t(' 成人',' adult'+(p.adults===1?'':'s'))+' · '+p.kids+t(' 儿童',p.kids===1?' child':' children');
const leg=p=>stop(p.from)+' → '+stop(p.to);
const berth=x=>x+' '+(E.lower(x)?t('下铺','lower'):t('上铺','upper'));
const nameEvent=k=>({book:t('出票','Booked'),change:t('改签','Changed'),cancel:t('取消','Cancelled')})[k];
function controls(){
 txt('word','暮岭夜车','Duskline');txt('lang','EN','中文');txt('rules','说明','Guide');
 document.documentElement.lang=t('zh-CN','en');
 $('close').setAttribute('aria-label',t('关闭','Close'));
 const count=state.orders.filter(x=>x.live).length;
 $('nav').innerHTML=btn('book',t('预订车票','Book'),'',view==='book'?'navOn':'',!!state.hold)+btn('trips',t('我的行程','My trips')+'<i>'+count+'</i>','',view==='trips'?'navOn':'',!!state.hold);
 $('head').innerHTML='<div class="tag"><i></i>'+t('卧铺观光列车','NIGHT TRAIN')+'　/　DL17</div><h1>'+t('枫庭 <span>→</span> 澄湖','Maplecourt <span>→</span> Lake Azure')+'</h1><p>'+t('晚间 21:05 始发　 · 　次日 06:04 抵达','Depart 21:05　 · 　Arrive 06:04 next day')+'</p>';
 $('clock').innerHTML='<span class="simulation"><i></i>'+t('演练时钟','Simulation')+' <b>'+when(state.now)+'</b></span><div class="bumps">'+[[5,t('+5 分','+5m')],[30,t('+30 分','+30m')],[60,t('+1 时','+1h')],[720,t('+12 时','+12h')]].map(([k,v])=>btn('time',v,k,'',state.now+k>5500)).join('')+btn('reset',t('重置','Reset'),'','bare')+'</div>';
 $('alert').textContent=notice;$('alert').className=alarm?'warn':'';
 $('foot').textContent=t('模拟预订 · 车站、时刻、票价和库存均属虚构。无真实扣款，刷新会清空演练记录。','Booking simulation · Fictional service, fares and inventory. No payment. Refresh clears demo records.');
}
function draw(){
 controls();
 $('body').innerHTML=state.hold?held():view==='trips'?historyPage():booking()
}
function selectStation(first){
 const k=first?'from':'to',p=first?q.from:q.to;
 const choices=timetable.stops.map((s,i)=>{
   if(i===5&&first||!first&&i<=q.from)return '';
   return '<option value="'+i+'" '+(i===p?'selected':'')+'>'+stop(i)+'</option>'
 }).join('');
 const v=E.at(q,p);
 return '<label class="station"><span>'+(first?t('上车站','Board'):t('下车站','Alight'))+'</span><select id="'+k+'" '+(swap?'disabled':'')+'>'+choices+'</select><small>'+when(v)+'</small></label>'
}
function people(k,caption){
 const n=q[k],adult=k==='adults';
 const off=!!swap;
 return '<div class="party"><span>'+caption+'</span><div>'+btn('minus','−',k,'',off||n<=(adult?Math.max(1,q.kids):0),'aria-label="'+t('减少','Fewer ')+caption+'"')+'<b>'+n+'</b>'+btn('plus','+',k,'',off||q.adults+q.kids===4||(!adult&&q.kids>=q.adults),'aria-label="'+t('增加','More ')+caption+'"')+'</div></div>'
}
function tripOptions(){
 return '<div class="paper select"><div class="rail">'+selectStation(true)+'<span class="arr">→</span>'+selectStation(false)+'</div><div class="depart"><span>'+t('始发日期 · 枫庭','Departure from Maplecourt')+'</span><div class="dates">'+[0,1,2].map(i=>{
   const tmp={...q,day:i},closed=E.close(tmp)<=state.now;
   const free=E.list(state,tmp,swap).length;
   const a=closed?t('已停售','Closed'):!free?t('售罄','Full'):free+t(' 铺',' free');
   return btn('date','<b>'+t('9/','Sep ')+(18+i)+'</b><small>'+weekday(i)+' · '+a+'</small>',i,(i===q.day?'chosen ':'')+(closed||!free?'sold':''),false,'aria-pressed="'+(i===q.day)+'"')
 }).join('')+'</div></div><div class="guests">'+people('adults',t('成人','Adults'))+people('kids',t('儿童','Children'))+'</div></div>'
}
const icon='<svg viewBox="0 0 22 18" width="21" height="18" aria-hidden="true"><path d="M2 2v14m18 0V9a2 2 0 0 0-2-2h-7v6M2 13h18M2 8h6v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function booking(){
 const available=E.list(state,q,swap),closed=E.close(q)<=state.now,advice=E.suggest(state,q,swap);
 const size=q.adults+q.kids,has=E.placements(q,pick);
 const old=swap?state.orders.find(x=>x.id===swap):null;
 const same=!!old&&q.day===old.q.day&&[...pick].sort().join()===old.seats.join();
 const ready=!!has&&!closed&&!same;
 let notes=closed?t('本段已停售，请换日期或上车站。','Sales closed for this segment. Try a later departure.'):
 !available.length?t('本段售罄。试试下一晚，或选更短的区间。','Sold out on this route. Try another date or shorter trip.'):
 !advice.length?t('余铺不能满足同行要求，请换一晚。','No suitable group. Try another departure.'):
 same?t('请换一个日期或铺位。','Choose a different date or berth.'):
 pick.length!==size?t('请再选 '+(size-pick.length)+' 个铺位。','Choose '+(size-pick.length)+' more.'):
 !has?t('儿童须住下铺，每位儿童需一名同厢成人。','Each child needs a lower berth and one adult in that cabin.'):
 t('已满足同行要求','Party fits these berths');
 const b=E.fares(q,pick),timed=E.at(q,q.to)-E.at(q,q.from);
 const seat=(r,i)=>{
   const x=r+i,busy=!available.includes(x),selected=pick.includes(x);
   let word=busy?t('占用','Taken'):selected?t('已选','Selected'):t('可选','Free');
   return btn('seat',icon+'<b>'+x+'</b><small>'+word+'</small>',x,'bunk '+(selected?'picked':busy?'busy':''),busy||closed,'aria-label="'+berth(x)+' · '+word+'" aria-pressed="'+selected+'"')
 };
 const cabin=r=>'<div class="room"><h3>'+t(r+' 包厢','Cabin '+r)+'</h3><div>'+[3,4,1,2].map(i=>seat(r,i)).join('')+'</div></div>';
 let html=swap?'<div class="editNotice"><div><strong>'+t('改签 ','Changing ')+swap+'</strong>　'+t('确认前保留原票。限同区间、同人数。','The original stands until confirmation. Same route and group.')+'</div>'+btn('discard',t('退出改签','Keep original'))+'</div>':'';
 html+=tripOptions()+'<div class="desk"><article class="paper choose"><div class="heading"><h2>'+t('选铺','Choose berths')+' <small>'+t('01 号车','Coach 01')+'</small></h2>'+btn('auto',t('自动选铺','Auto-select'),'','outline',!advice.length||closed)+'</div>';
 html+='<div class="key"><span><i></i>'+t('可选','Free')+'</span><span><i></i>'+t('已选','Selected')+'</span><span><i></i>'+t('占用','Taken')+'</span>'+btn('matrix',t('区间占用图 ↗','Segment chart ↗'),'','bare')+'</div>';
 html+='<div class="map">'+['AB','CD'].map(pair=>'<div class="pair"><aside><span>'+t('上铺','Upper')+'</span><span>'+t('下铺','Lower')+'</span></aside>'+pair.split('').map(cabin).join('')+'</div>').join('')+'</div>';
 html+='<p class="hint">'+t('每名儿童需一位同包厢成人陪同，只可选下铺。先点已选铺位可取消选择。','A child needs a lower berth and one adult in the same cabin. Tap a selected berth to release it.')+'</p></article>';
 html+='<article class="paper ticket"><div class="stub"><div class="micro">DL17　/　'+t('试算车票','PREVIEW')+'</div><div class="times"><div><b>'+clockText(E.at(q,q.from))+'</b><span>'+stop(q.from)+'</span></div><div><span>'+Math.floor(timed/60)+'h '+timed%60+'m</span><i></i></div><div><b>'+clockText(E.at(q,q.to))+'</b><span>'+stop(q.to)+'</span></div></div><div class="tripdate">'+when(E.at(q,q.from))+'　→　'+when(E.at(q,q.to))+'</div></div>';
 html+='<div class="fare"><div class="heading"><h2>'+t('已选铺位','Your berths')+'</h2><b>'+pick.length+' / '+size+'</b></div>';
 html+='<div class="chips">'+pick.slice().sort().map(x=>btn('seat',berth(x)+(has&&has.children.includes(x)?t(' · 儿童',' · Child'):'')+' ×',x,'chip',closed)).join('')+'</div><p class="'+(ready?'good':'bad')+'">'+notes+'</p>';
 html+=row(t('成人','Adults')+' × '+q.adults,'¥'+q.adults*b.adult)+(q.kids?row(t('儿童','Children')+' × '+q.kids,'¥'+q.kids*b.child):'')+row(t('下铺加价','Lower berth')+' × '+b.upgrades,'¥'+b.upgrades*timetable.lower)+row(t('预计合计','Estimated total'),'¥'+b.total,'total');
 if(old)html+=row(t('确认后模拟差额','Change balance'),diff(b.total-old.bill.total));
 html+=btn('hold',swap?t('核对改签 →','Review change →'):t('保留铺位 →','Hold berths →'),'','cta',!ready);
 html+='<p class="limit">'+t('最多保留 10 分钟 · 开车前 5 分钟停售','Up to 10 min · closes 5 min before boarding')+'</p></div></article></div>';
 return html
}
function ticketDetails(tkt){
 const p=tkt.q,b=tkt.bill;
 return '<h2>'+leg(p)+'</h2><p>'+when(E.at(p,p.from))+' → '+when(E.at(p,p.to))+'</p>'+
 row(t('始发日','Service date'),date(p.day)+' · DL17')+
 row(t('成人','Adult'),tkt.roles.adults.map(berth).join(' / '))+
 (p.kids?row(t('儿童','Child'),tkt.roles.children.map(berth).join(' / ')):'')+
 row(t('票价','Base fares'),'¥'+b.adult+' × '+p.adults+(p.kids?' + ¥'+b.child+' × '+p.kids:''))+
 row(t('下铺加价','Lower supplement'),'¥24 × '+b.upgrades)+
 row(tkt.live===false?t('原票金额','Original fare'):t('模拟总额','Simulated fare'),'¥'+b.total,'total')
}
function held(){
 const h=state.hold;
 return '<article class="paper issue"><div class="ribbon"><strong>'+t('限时保留','Hold expires')+'　'+when(h.until)+'</strong><b>'+t('剩余 ','Left ')+(h.until-state.now)+t(' 分钟',' min')+'</b></div>'+ticketDetails(h)+(swap?row(t('改签差额','Change balance'),diff(h.delta)):'')+
 '<p class="hint">'+t('仅演练时钟推进会改变剩余时间，到点自动释放。确认不会产生真实扣款。','Only the demo clock advances this hold. It releases at the exact expiry. No payment will be made.')+'</p><div class="actions">'+btn('release',t('返回选铺','Back to seats'))+btn('buy',swap?t('确认改签','Confirm change'):t('确认模拟出票','Confirm demo ticket'),'','cta')+'</div></article>'
}
function trail(z){
 return '<ol class="log">'+z.log.map(v=>'<li>'+when(v.at)+'　'+nameEvent(v.event)+' · '+date(v.day)+'　'+v.seats.join(' ')+ '　'+diff(v.delta)+'</li>').join('')+'</ol>'
}
function historyPage(){
 const list=state.orders.map(z=>{
   const open=state.now<E.close(z.q);
   return '<article class="paper issued"><div class="ribbon"><strong>'+z.id+'</strong><b>'+(z.live?(open?t('已出票','Booked'):t('已截止改退','Changes closed')):t('已取消','Cancelled'))+'</b></div>'+ticketDetails(z)+trail(z)+'<div class="actions">'+
      btn('download',t('下载记录','Download'),z.id)+(z.live?btn('void',t('取消车票','Cancel ticket'),z.id,'',!open)+btn('change',t('改签','Change'),z.id,'outline',!open):'')+'</div></article>'
 }).join('');
 return '<div class="heading trips"><h2>'+t('我的行程','My trips')+'</h2>'+btn('book',t('预订新行程','New booking'),'','outline')+'</div><div class="orders">'+(list||'<article class="paper issued">'+t('暂无车票，请先选铺并确认模拟出票。','No tickets yet. Choose berths and confirm a simulated ticket.')+'</article>')+'</div>'
}
function modal(title,html){
 $('dialogTitle').textContent=title;$('inner').innerHTML=html;$('detail').showModal();$('inner').scrollTop=0
}
function occupancy(){
 const hd='<div class="stops">'+timetable.stops.map((a,i)=>'<span><b>'+(i+1)+'</b> '+stop(i)+' '+when(E.at(q,i))+'</span>').join('')+'</div>';
 const tiles=E.seats.map(x=>'<b>'+x+'</b>'+timetable.legs.map((_,i)=>{
   const owner=E.blocked(state,q.day,i,x);
   const char=!owner?'·':owner==='fixed'?'×':'●';
   return '<span class="'+(i>=q.from&&i<q.to?'within ':'')+(owner?'occ':'')+'">'+char+'</span>'
 }).join('')).join('');
 modal(t('区间占用图','Segment chart'),hd+'<div class="inventory"><b>DL17</b>'+timetable.legs.map((_,i)=>'<b>'+(i+1)+'–'+(i+2)+'</b>').join('')+tiles+'</div><p>'+t('· 空闲　× 预占　● 本页车票。淡色底为所选区间。改签时原票在此保留，选铺页可复用。','· Free　× Prior sale　● Your ticket. Shaded columns show this trip. Your old ticket is kept here during a change. You can reuse it on the seating plan.')+'</p>')
}
function guide(){
 const blocks=[
 ['选始发日','Service date','三班均按枫庭出发日标记。午夜以后上车请按站名下的完整时间，演练统一使用虚构的线路时间。','Each of three departures is dated at Maplecourt. Check the full boarding date under your station, especially after midnight. All times are local to this fictional line.'],
 ['沿线计价','Fares by segment','成人按沿途相邻区间票价相加。儿童为成人基础票价的 60%，每人四舍五入到元。下铺每位另加 24 元。','Sum the leg fares for one adult. A child pays 60% of that sum, rounded to the nearest yuan. Each lower berth adds ¥24.'],
 ['同行规则','Families','每次 1 至 4 人。每位儿童都需一位同包厢成人，只能住下铺。自动选铺依次考虑包厢最少、总价最低、铺号字典序最前。','1 to 4 passengers. Each child uses a lower berth with a separate adult in the same cabin. Auto-select minimizes cabins, then price, then alphabetic berth order.'],
 ['限时和改退','Holds and changes','同铺在不重叠区间可复用。每次保留 10 分钟，最迟到上车前 5 分钟，改签还受原票截止限制。可改日期和铺位，确认前原票有效，取消后原模拟金额全退。','Disjoint segments may reuse a berth. Holds last ten simulated minutes or until five minutes before boarding. A change also respects the original cut-off. Change the date and berths while keeping the old ticket until confirmation. Cancellation reverses the demo fare.']
 ];
 modal(t('预订说明','Booking guide'),blocks.map((u,i)=>'<h3>'+t(u[0],u[1])+'</h3><p>'+t(u[2],u[3])+'</p>'+(i===1?timetable.legs.map((x,j)=>row(stop(j)+' → '+stop(j+1),'¥'+x)).join(''):'')).join(''))
}
function download(z){
 const p=z.q;
 const lines=[t('暮岭夜车 · 演练记录 · 不可乘车','Duskline · DEMO ONLY · NOT VALID FOR TRAVEL'),z.id+' / DL17 / '+(z.live?t('已出票','Booked'):t('已取消','Cancelled')),leg(p),when(E.at(p,p.from))+' → '+when(E.at(p,p.to)),label(p),t('成人 ','Adults ')+z.roles.adults.map(berth).join(', '),t('儿童 ','Children ')+(z.roles.children.map(berth).join(', ')||'—'),t('原票价 ','Ticket fare ')+'¥'+z.bill.total,...z.log.map(h=>[when(h.at),nameEvent(h.event),date(h.day),h.seats.join('/'),diff(h.delta)].join(' | ')),t('模拟净额 ','Net simulation ')+'¥'+z.log.reduce((a,h)=>a+h.delta,0)];
 const url=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')+'\r\n'],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=z.id+'-demo.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1800)
}
function resetSeats(){pick=E.suggest(state,q,swap)}
function toTrips(){swap='';view='trips';pick=[]}
function execute(act,k){
 notice='';alarm=false;
 const selected=()=>state.orders.find(z=>z.id===k);
 switch(act){
 case 'book':if(view==='trips'){q=s0();resetSeats();view='book'}break;
 case 'trips':case 'discard':toTrips();break;
 case 'time':{
   const expired=E.advance(state,Number(k));
   if(swap&&state.now>=E.close(state.orders.find(z=>z.id===swap).q)){
     toTrips();announce('原票已截止改签，原票保留。','Change window closed. Original ticket retained.',true)
   }else if(expired){
     resetSeats();announce('已到保留期限，预留铺位已释放。原有车票不变。','Hold expired. Berths released. Existing tickets are unchanged.',true)
   }else if(!state.hold&&view==='book'&&state.now>=E.close(q)){pick=[]}
   break
 }
 case 'date':q.day=Number(k);resetSeats();break;
 case 'plus':case 'minus':q[k]+=act==='plus'?1:-1;resetSeats();break;
 case 'auto':resetSeats();break;
 case 'seat':
   if(pick.includes(k))pick=pick.filter(x=>x!==k);
   else if(pick.length<q.adults+q.kids)pick.push(k);
   else announce('请先取消一个已选铺位。','Deselect one berth first.',true);
   break;
 case 'hold':E.hold(state,q,pick,swap);break;
 case 'release':E.release(state);break;
 case 'buy':{
   const updated=!!swap,z=E.purchase(state);
   toTrips();announce(z.id+(updated?' 已改签。':' 已模拟出票。'),z.id+(updated?' changed.':' booked in the simulation.'));break
 }
 case 'change':{
    const z=selected();swap=z.id;q={...z.q};pick=z.seats.slice();view='book';break
 }
 case 'void':{
    const z=selected();modal(t('确认取消车票？','Cancel this ticket?'),'<p>'+k+' · '+leg(z.q)+'<br>'+when(E.at(z.q,z.q.from))+'</p><p>'+t('释放本单所占区间并退回模拟金额。','Release the reserved segments and reverse the simulated fare.')+' ¥'+z.bill.total+'</p><div class="actions">'+btn('no',t('保留原票','Keep ticket'))+btn('cancel',t('确认取消','Confirm cancellation'),k,'danger')+'</div>');return
 }
 case 'cancel':$('detail').close();E.cancel(state,k);announce(k+' 已取消，记录已保留。',k+' cancelled. History retained.');break;
 case 'reset':modal(t('重置演练？','Reset demo?'),'<p>'+t('将清空本次模拟车票、预留与改签记录，并恢复原时钟。','This clears all demo tickets, holds and changes, and resets the clock.')+'</p><div class="actions">'+btn('no',t('返回','Back'))+btn('clear',t('确认重置','Reset demo'),'','danger')+'</div>');return;
 case 'clear':$('detail').close();state=E.newDay();q=s0();view='book';swap='';resetSeats();break;
 case 'no':$('detail').close();return;
 case 'download':download(selected());return;
 case 'matrix':occupancy();return;
 }
 draw();
 const replaced=[...document.querySelectorAll('#body button[data-act],#clock button[data-act]')].find(x=>x.dataset.act===act&&x.dataset.id===k&&!x.disabled);
 if(replaced)replaced.focus({preventScroll:true});
 if(['hold','buy','change','release','trips','discard','book','clear'].includes(act)||act==='time'&&!state.hold&&notice)$('clock').scrollIntoView({block:'start'})
}
$('lang').onclick=()=>{notice='';en=!en;draw()};
$('rules').onclick=guide;$('close').onclick=()=>$('detail').close();
document.addEventListener('change',ev=>{
 if(!['from','to'].includes(ev.target.id)||swap||state.hold)return;
 q[ev.target.id]=Number(ev.target.value);if(q.to<=q.from)q.to=q.from+1;
 notice='';resetSeats();draw();$(ev.target.id).focus({preventScroll:true})
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-act]');if(!b||b.disabled)return;
 execute(b.dataset.act,b.dataset.id)
});
draw();
