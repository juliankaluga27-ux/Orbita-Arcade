// Online rooms: several players in separate browsers play every game through rooms.
// The server is a small copy in memory; LIVE=1 uses the real one.
const assert=require('node:assert/strict'),path=require('path'),{chromium}=require('./test_setup')
const file='file://'+path.resolve(require('fs').readdirSync('.').find(n=>/^Orbita-.*\.html$/.test(n)))
const names=Object.fromEntries(Object.entries({1:'pong',15:'checkers',16:'ttt',18:'chess',23:'ludo',24:'football',33:'four',55:'ships',56:'reversi',58:'hockey',79:'pool',82:'boxes',83:'domino'}).map(q=>[q[1],q[0]]))
const turnGames=['chess','checkers','ttt','four','ships','reversi','boxes','domino','ludo','football','pool','kingdoms','deck']

// ---- The server ----
const rooms={},people={};let counter=0
const fail=code=>{throw {code}}
function view(r,who){
  const q={code:r.code,game:r.game,mode:turnGames.includes(r.game)?'turn':'live',protocol:1,status:r.status,revision:r.revision,round:r.round,roundSeq:r.roundSeq,seed:r.seed,options:r.options,seats:r.seats,me:r.players.find(p=>p.token===who)?.id,host:r.players[0]?.id,startsInMs:r.status==='playing'?Math.max(0,r.startAt-Date.now()):null,
    players:r.players.map(p=>({playerId:p.id,nick:people[p.token],seat:p.seat,ready:p.ready,online:true,resigned:false})),turn:r.turn,clock:clock(r),draw:r.draw,results:r.results,reason:r.reason}
  return JSON.parse(JSON.stringify(q))
}
function clock(r){if(!r.clock)return null;const left=r.clock.left.slice();if(r.clock.on!==null&&r.status==='playing')left[r.clock.on]-=Date.now()-r.clock.at;return {remainingMs:left,running:r.clock.on}}
function change(r){r.revision++;r.players.forEach(p=>push(r,p,{}))}
function finish(r,results,reason){r.status='finished';r.results=results;r.reason=reason;r.clock&&(r.clock={left:clock(r).remainingMs,on:null});r.turn=null;change(r)}
function news(r,p,after,revision){
  return {ok:true,now:Date.now(),seq:r.events.length,room:revision===r.revision?null:view(r,p.token),events:r.events.filter(e=>e.seq>after),accepted:{},rejected:{},live:{},more:false,turn:r.turn,clock:clock(r)}
}
function push(r,p,extra){if(!p.ws)return;const a=news(r,p,p.after,p.revision);p.after=r.events.length;p.revision=r.revision;p.ws.send(JSON.stringify({...a,...extra}))}
function take(r,p,m){
  const accepted={},rejected={}
  for(const e of m.events||[]){
    if(r.cids[e.cid]){accepted[e.cid]=r.cids[e.cid];continue}
    if(r.status!=='playing'){rejected[e.cid]=r.status==='lobby'?'ROOM_NOT_STARTED':'ROOM_FINISHED';continue}
    if(JSON.stringify(e.data).length>8192){rejected[e.cid]='EVENT_TOO_LARGE';continue}
    const seats=r.players.map(q=>q.seat).sort()
    if(e.type==='move'&&r.turn!==null){
      if(r.turn!==p.seat){rejected[e.cid]='NOT_YOUR_TURN';continue}
      const next=e.next===undefined?seats[(seats.indexOf(p.seat)+1)%seats.length]:e.next
      if(!seats.includes(next)){rejected[e.cid]='VALIDATION_ERROR';continue}
      if(r.clock){if(r.clock.on!==null){r.clock.left[p.seat]+=-(Date.now()-r.clock.at)+(next!==p.seat?r.options.clock.increment*1000:0)}r.clock.on=next;r.clock.at=Date.now()}
      r.turn=next;if(r.draw.length&&!r.draw.includes(p.id))r.draw=[]
    }
    const data=JSON.parse(JSON.stringify(e.data))
    if(e.type==='roll')data.result=Array.from({length:data.count},()=>1+Math.floor(Math.random()*data.sides))
    r.events.push({seq:r.events.length+1,from:p.id,type:e.type,data,at:Date.now(),next:r.turn??undefined});r.cids[e.cid]=accepted[e.cid]=r.events.length
  }
  r.players.forEach(q=>{if(q!==p)push(r,q,m.live?{live:{[p.id]:{at:Date.now(),data:m.live}}}:{})})
  return {accepted,rejected}
}
function call(method,url,body,token){
  const u=url.split('/api/v1')[1],part=u.split('/').filter(Boolean)
  if(u==='/play/guest'){if(method==='DELETE')return {};if(method==='POST'){token='guest_'+(++counter);people[token]=body.nick;return {token,expiresAt:new Date(Date.now()+30*864e5).toISOString(),player:{nick:body.nick}}}people[token]=body.nick;return {player:{nick:body.nick}}}
  if(!people[token])fail('TOKEN_INVALID')
  if(u==='/play/rooms'&&method==='GET')return {rooms:Object.values(rooms).filter(r=>r.players.some(p=>p.token===token)).map(r=>({...view(r,token),changed:false}))}
  if(u==='/play/rooms'){const r={code:'ROOM'+String(++counter).padStart(2,'0'),game:body.game,status:'lobby',revision:1,round:1,roundSeq:0,seed:null,options:body.options,seats:body.seats,players:[{id:'p'+(++counter),token,seat:0,ready:true}],events:[],cids:{},turn:null,draw:[],results:null,reason:null};rooms[r.code]=r;return {room:view(r,token)}}
  const r=rooms[part[2]],what=part[3];if(!r)fail('ROOM_NOT_FOUND')
  let p=r.players.find(q=>q.token===token)
  if(what==='join'){if(!p){if(r.players.length>=r.seats)fail('ROOM_FULL');p={id:'p'+(++counter),token,seat:r.players.length,ready:false};r.players.push(p);change(r)}return {room:view(r,token)}}
  if(!p)fail('NOT_IN_ROOM')
  if(!what&&method==='PATCH'){if(r.status!=='lobby')fail('ROOM_STARTED');Object.assign(r.options={},body.options);change(r)}
  if(what==='ready'){p.ready=body.ready;change(r)}
  if(what==='start'){if(r.players.some(q=>!q.ready))fail('NOT_READY');r.status='playing';r.seed=1+Math.floor(Math.random()*2e9);r.startAt=Date.now()+300;r.turn=typeof r.options.first==='number'?r.options.first:null;if(r.options.clock)r.clock={left:[1,1].map(()=>r.options.clock.seconds*1000),on:null,at:0};change(r)}
  if(what==='finish'){if(p!==r.players[0])fail('HOST_ONLY');if(r.status!=='playing')fail('ROOM_FINISHED');assert(body.results.every(q=>r.players.some(z=>z.id===q.playerId)));finish(r,body.results,'finish')}
  if(what==='rematch'){Object.assign(r,{status:'lobby',round:r.round+1,roundSeq:r.events.length,seed:null,results:null,reason:null,draw:[],clock:null});r.players.forEach((q,i)=>q.ready=!i);change(r)}
  if(what==='draw'){if(!r.draw.includes(p.id))r.draw.push(p.id);if(r.draw.length===r.players.length)finish(r,r.players.map(q=>({playerId:q.id,place:1,score:null})),'draw');else change(r)}
  if(what==='leave'){if(r.turn===p.seat){const s=r.players.map(q=>q.seat).sort();r.turn=s[(s.indexOf(p.seat)+1)%s.length]}r.players=r.players.filter(q=>q!==p);if(r.players.length)change(r);return {}}
  if(what==='sync'){const a=take(r,p,body);return {...news(r,p,body.after,body.revision),...a}}
  return {room:view(r,token)}
}
async function serve(context,socket){
  const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
  await context.route(/\/api\/v1\/play\//,async route=>{
    const q=route.request();if(q.method()==='OPTIONS')return route.fulfill({status:204,headers:cors})
    const h=q.headers();let status=200,answer
    try{const body=q.postDataJSON()||{};answer={ok:true,...call(h['x-http-method-override']||q.method(),q.url(),body,(h.authorization||'').slice(7))};if(body.wait&&!answer.events.length&&!answer.room)await new Promise(r=>setTimeout(r,120))}catch(e){if(!e.code||e.code==='ERR_ASSERTION'){console.log('SERVER',(e.stack||e+'').slice(0,160));process.exitCode=1}status=409;answer={ok:false,error:{code:e.code,message:String(e.code)}}}
    await route.fulfill({status,headers:cors,contentType:'application/json',body:JSON.stringify(answer)}).catch(()=>{})
  })
  await context.routeWebSocket(/play\/live/,ws=>{
    if(!socket)return ws.close({code:1011})
    let r,p
    ws.onMessage(text=>{
      const m=JSON.parse(text)
      if(m.auth){r=rooms[m.code];p=r&&r.players.find(q=>q.token===m.auth);if(!p)return ws.close({code:4403});p.ws=ws;p.after=m.after;p.revision=0;return push(r,p,{})}
      if(!p||!r.players.includes(p))return
      const a=take(r,p,m);if(m.events||!m.live)push(r,p,a)
    })
    ws.onClose(()=>{if(p&&p.ws===ws)p.ws=null})
  })
}

// ---- Players ----
let browser
async function player(nick,options={},socket=true){
  const context=await browser.newContext({viewport:{width:1024,height:768},...options}),page=await context.newPage()
  page.nick=nick;page.on('pageerror',e=>{console.log('ERROR',nick,e.stack.split('\n').slice(0,4).join(' | '));process.exitCode=1})
  if(!process.env.LIVE)await serve(context,socket)
  await page.addInitScript(n=>{if(!localStorage.orbitaLive)localStorage.orbitaLive=JSON.stringify({nick:n})},nick)
  await page.goto(file);await page.waitForFunction(()=>window.loaded===1&&menuReady);await page.evaluate(()=>{window.onblur=null;save.calm=true});return page
}
const tap=(page,label)=>page.evaluate(label=>{paint();const real=btn;let at=null;btn=function(x,y,w,h,s,fn,...q){if(typeof s==='string'&&s.indexOf(label)===0)at=fn;return real(x,y,w,h,s,fn,...q)};paint();btn=real;if(!at)throw Error('No button '+label+' in '+mode+' '+liveError);at();dirty=true},label)
async function start(game,list,id,pick){
  const [host,...rest]=list
  await host.evaluate(([id,pick])=>{choose(id);Object.assign(livePick,pick||{});openLive(id)},[id,pick])
  await tap(host,'Utwórz pokój');await host.waitForFunction(()=>live&&live.room.status==='lobby')
  const code=await host.evaluate(()=>live.code)
  for(const p of rest){await p.evaluate(([id,code])=>{openLive(id);joinLive(code)},[id,code]);await p.waitForFunction(()=>live&&live.room.status==='lobby');await tap(p,'Gotowe')}
  await host.waitForFunction(n=>live.room.players.length===n&&live.room.players.every(p=>p.ready),list.length);await host.screenshot({path:'room-review.png'})
  await tap(host,'START')
  for(const p of list)await p.waitForFunction(()=>mode==='play'&&g.net,null,{timeout:20000})
  return code
}
// A random game may be long, so the limit counts from the last move: 25 seconds without one means that it is stuck.
const over=async list=>{for(const p of list)await p.waitForFunction(()=>{if(live&&live.room.status==='finished'&&mode==='room')return true;const n=live?live.history.length:-1,w=window.overWatch;if(!w||w.n!==n)window.overWatch={n,at:Date.now()};else if(Date.now()-w.at>25000)throw Error('No move for 25 seconds');return false},null,{timeout:100000});return Promise.all(list.map(p=>p.evaluate(()=>{paint();return livePlace()})))}
const quit=async list=>{for(const p of list)await p.evaluate(()=>{const r=live;return new Promise(ok=>{if(!r)return ok();liveCall('POST','/play/rooms/'+r.code+'/leave',{},()=>{closeLive();g={};go('home');liveCall('DELETE','/play/guest',{},ok)})})})}

// Each player moves as soon as it is their turn. Runs inside the page.
const bots={
  ttt:()=>{const q=[...Array(9).keys()].map(i=>[212+(i%3+.5)*200,117+(Math.floor(i/3)+.5)*200]);return q[Math.floor(Math.random()*9)]},
}
async function autoplay(list,turn){
  for(const p of list)await p.evaluate(src=>{
    const move=eval('('+src+')');clearInterval(window.bot);window.bot=setInterval(()=>{try{if(mode!=='play'||!g.net||g.net.over||!g.net.mine()||live.queue.length||g.netReady&&!g.netReady())return;move()}catch(e){window.botError=e.stack;clearInterval(window.bot)}},25)
  },turn.toString())
}
const errors=async list=>{for(const p of list){const e=await p.evaluate(()=>window.botError);assert(!e,e)}}
const moves={
  ttt:()=>g.input(0,212+(Math.floor(Math.random()*3)+.5)*200,117+(Math.floor(Math.random()*3)+.5)*200),
  four:()=>g.play(Math.floor(Math.random()*7)),
  reversi:()=>{const q=g.probe().options;g.play(q[Math.floor(Math.random()*q.length)])},
  boxes:()=>{const q=g.probe().lines.map((v,i)=>v?-1:i).filter(i=>i>=0);g.play(q[Math.floor(Math.random()*q.length)])},
  domino:()=>{if(g.probe().busy)return;const m=g.choose(1);if(m)g.play(m);else g.draws()},
  football:()=>{const q=g.probe().opts;g.play(q[Math.floor(Math.random()*q.length)])},
  ships:()=>{const q=g.probe();if(q.phase!=='play'||q.who)return;const free=q.sides[1].shots.map((v,i)=>v?-1:i).filter(i=>i>=0);g.fire(free[Math.floor(Math.random()*free.length)])},
  checkers:()=>{const q=g.probe(),m=q.legal[Math.floor(Math.random()*q.legal.length)];m.p.forEach((f,i)=>{if(mode==='play'&&q.a===g.probe().a||i)g.input(0,0,0)||0;});g.netTap(m)},
  chess:()=>{const q=g.probe();g.play(q.legal[Math.floor(Math.random()*q.legal.length)])},
  pool:()=>{const q=g.probe();if(q.busy||q.phase==='hold')return;if(q.phase==='place'){const c=q.balls.find(b=>!b.n);g.input(0,c.x,c.y);g.input(2,c.x,c.y)}const b=g.choose(2);g.input(0,512,80);g.shoot(b.a,b.p)},
  ludo:()=>{g.turbo&&0;const k=buttons.find(b=>b[0]===842&&b[1]===310);paint();const b=buttons.find(b=>b[0]===842&&b[1]===310);b&&b[4]();g.hint();for(let y=0;y<11;y++)for(let x=0;x<11;x++)if(g.net.mine())g.input(0,198.5+(x+.5)*57,102+(y+.5)*57)},
}
// Draughts moves go field by field through the real touch handler, also on the turned board.
moves.checkers=()=>{const q=g.probe(),m=q.legal[Math.floor(Math.random()*q.legal.length)],b=g.netBoard();for(const f of m.p)g.input(0,b.x(f),b.y(f))}
const state={
  ttt:()=>'',four:()=>g.cells().join(),reversi:()=>g.probe().a.join(),boxes:()=>g.probe().lines.join(),domino:()=>JSON.stringify(g.probe().points),football:()=>g.probe().p,ships:()=>'',checkers:()=>g.probe().a.join(),chess:()=>g.probe().z.a.join(),
  pool:()=>g.probe().balls.map(b=>b.n).sort().join(),ludo:()=>''
}

const parts={}
for(const [name,fn] of Object.entries(moves))parts[name]=async()=>{
  const list=[await player('Ala'),await player('Bartek',name==='chess'||name==='checkers'?{viewport:{width:393,height:852},hasTouch:true,isMobile:true}:{})]
  if(name==='ludo')list.push(await player('Celina'))
  if(name==='chess')await list[0].evaluate(()=>{save.clockTime=300;save.clockAdd=2})
  const places=[]
  await start(name,list,+names[name],name==='ludo'?{ludon:3}:null)
  if(name==='ships')for(const p of list)await p.evaluate(()=>g.begin())
  await autoplay(list,fn)
  for(const p of list)await p.screenshot({path:'live-'+name+'-'+p.nick+'-review.png'})
  if(name==='chess'){
    for(const p of list)await p.evaluate(()=>{clearInterval(window.bot);save.arrows=window.arrowTest=g.net.side===0;window.seenArrow=0;const real=arrow;arrow=function(...q){window.seenArrow++;return real(...q)}})
    const mover=await list[0].evaluate(()=>g.net.mine())?0:1;if(mover){await list[1].evaluate(()=>{const q=g.probe();g.play(q.legal[0])});await list[0].waitForFunction(()=>g.net.mine())}
    await list[0].waitForFunction(()=>window.seenArrow>0,null,{timeout:12000});assert.equal(await list[1].evaluate(()=>window.seenArrow),0);await autoplay(list,fn)
  }
  // Pace: chess with random moves may take long, so the players agree on a draw.
  if(name==='chess'||process.env.LIVE&&name!=='ttt'||name==='ludo'||name==='pool'){await list[0].waitForTimeout(6000);const same=()=>Promise.all(list.map(p=>p.evaluate(state[name])));for(const p of list)await p.evaluate(()=>clearInterval(window.bot));await list[0].waitForTimeout(2500);const a=await same();assert.equal(a[0],a[1],'both boards are the same');await errors(list);if(name==='chess'){const q=await list[1].evaluate(()=>{const k=live.room.clock;return k.remainingMs.every(v=>v>200000&&v<3e6)});assert(q);}
    // One player closes the application and comes back to the same place.
    
    // (The test browser sometimes drops all local storage on a reload, so the test carries it over.)
    const kept=await list[1].evaluate(()=>localStorage.orbitaLive);await list[1].reload();await list[1].waitForFunction(()=>window.loaded===1&&menuReady);await list[1].evaluate(kept=>{localStorage.orbitaLive=kept;liveMe=JSON.parse(kept)},kept);const code=await list[0].evaluate(()=>live.code);await list[1].evaluate(c=>{window.onblur=null;openLive(16);joinLive(c)},code);await list[1].waitForFunction(()=>mode==='play'&&g.net&&!live.queue.length,null,{timeout:15000}).catch(async e=>{console.log(await list[1].evaluate(()=>JSON.stringify([mode,liveError,notice,live&&[live.queue.length,live.history.length,live.after,live.room.status,live.room.seed,live.queue.slice(0,3)],g.netReady&&g.netReady()])));throw e});await list[1].waitForTimeout(900)
    const b=await same();assert.equal(b[0],b[1],'the same board after coming back');if(name==='ludo'){console.log('ludo OK');await quit(list);return}
    for(const p of list){await p.evaluate(()=>{pause();go('select')});await tap(p,await p.evaluate(()=>live.room.draw.length)?'Przyjmij remis':'Zaproponuj remis');await p.waitForTimeout(700)}
    assert.deepEqual(await over(list),[1,1])
    if(name==='chess'||name==='checkers'){
      // The review is there only for those who switched it on with the code.
      await list[1].evaluate(()=>{paint();let n=0;const real=btn;btn=function(x,y,w,h,s,...q){if(s==='Analiza partii')n++;return real(x,y,w,h,s,...q)};paint();btn=real;if(n)throw Error('Review without the setting');save.lab={online:true};paint()})
      await tap(list[1],'Analiza partii');await list[1].waitForTimeout(700);await list[1].screenshot({path:'live-review-'+name+'-review.png'});await tap(list[1],'‹ Wróć');assert.equal(await list[1].evaluate(()=>mode),'room')
    }
  }else{
    const a=await over(list).catch(async e=>{for(const p of list)console.log(name,p.nick,await p.evaluate(()=>[mode,window.botError,live&&live.room.status,live&&live.room.turn,g.netTurn&&g.netTurn(),live&&live.queue.length,live&&live.pending.length,g.net&&g.net.over,liveError,notice]));throw e})
    places.push(a);await errors(list);assert(a.includes(1),a.join())
  }
  // A rematch: the other player starts.
  if(name!=='ludo'){
    await tap(list[0],'Rewanż');await list[1].waitForFunction(()=>live.room.status==='lobby'&&live.room.options.first===1);await tap(list[1],'Gotowe');await list[0].waitForFunction(()=>live.room.players.every(p=>p.ready));await tap(list[0],'START')
    for(const p of list)await p.waitForFunction(()=>mode==='play'&&g.net&&live.round===2,null,{timeout:20000});assert.deepEqual(await Promise.all(list.map(p=>p.evaluate(()=>g.net.side))),[1,0])
    await list[1].evaluate(()=>{pause();go('select')});await quit([list[1]]);await list[0].waitForFunction(()=>mode==='room'&&live.room.status==='finished')
  }
  console.log(name,'OK',JSON.stringify(places));await quit(list)
}
parts.pong=async()=>{
  const list=[await player('Ala'),await player('Bartek',{viewport:{width:393,height:852},hasTouch:true,isMobile:true})];await start('pong',list,1)
  // Both follow the ball; the second one sometimes misses.
  for(const [k,p] of list.entries())await p.evaluate(k=>{window.bot=setInterval(()=>{if(mode==='play'&&g.net&&!g.net.over){const q=g.probe();g.input(1,g.net.side?900:100,q.y+(k&&window.miss?(q.y>410?-230:230):0))}},20)},k)
  await list[0].waitForTimeout(3500);const q=await Promise.all(list.map(p=>p.evaluate(()=>{const q=g.probe();return [q.p,q.b,q.bot]})));assert(Math.abs(q[0][0]-q[1][0])<150,JSON.stringify(q));await list[0].screenshot({path:'live-pong-review.png'})
  await list[1].evaluate(()=>{window.miss=true});for(let i=0;i<12&&await list[0].evaluate(()=>mode==='play');i++){await list[0].waitForTimeout(4000);if(process.env.SHOW)console.log(JSON.stringify(await Promise.all(list.map(p=>p.evaluate(()=>{const q=g.probe?g.probe():{};return [mode,tick,q,live.pending.length,live.queue.length]})))))}const a=await over(list);assert.deepEqual(a,[1,2]);console.log('pong OK',a.join());await quit(list)
}
parts.hockey=async()=>{
  const list=[await player('Ala'),await player('Bartek')];await start('hockey',list,58)
  await list[0].evaluate(()=>{window.bot=setInterval(()=>{if(mode==='play'&&g.net&&!g.net.over){const q=g.probe(),s=q.sides[0];s.tx=Math.min(468,q.puck.x<s.x+5?q.puck.x-110:q.puck.x);s.ty=q.puck.y+8}},20)})
  await list[0].waitForTimeout(5000);const q=await Promise.all(list.map(p=>p.evaluate(()=>{const q=g.probe();return [q.puck.x,q.puck.y,q.sides[0].x]})));assert(Math.abs(q[0][2]-q[1][2])<160,JSON.stringify(q));await list[1].screenshot({path:'live-hockey-review.png'})
  await list[0].evaluate(()=>{window.goals=setInterval(()=>{if(mode==='play'){const p=g.probe().puck;p.x=1000;p.y=420;p.u=20;p.v=0}},700)})
  const a=await over(list);assert.deepEqual(a,[1,2]);console.log('hockey OK');await quit(list)
}
// The players keep moving now and then: two that see each other just past a corner would shoot at the wall for ever.
parts.tanks=async()=>{
  const list=[await player('Ala'),await player('Bartek',{viewport:{width:393,height:852},hasTouch:true,isMobile:true}),await player('Celina')];await start('tanks',list,97,{tanksn:3,tanks:1})
  const same=await Promise.all(list.map(p=>p.evaluate(()=>g.probe().cells.join(''))));assert.equal(new Set(same).size,1)
  for(const p of list)await p.evaluate(()=>{window.bot=setInterval(()=>{if(mode!=='play'||!g.net)return;const q=g.probe(),t=q.tanks[g.net.side],f=q.tanks.filter(z=>z!==t&&z.hp>0).sort((a,b)=>Math.hypot(a.x-t.x,a.y-t.y)-Math.hypot(b.x-t.x,b.y-t.y))[0];q.stick.x=q.stick.y=0;if(!f||t.hp<=0)return
    if(q.sees(t,f)&&Date.now()%4000>1000){t.a=Math.atan2(f.y-t.y,f.x-t.x);q.shoot(t)}else{const d=q.spread(Math.floor(f.x/48),Math.floor(f.y/48),true),at=Math.floor(t.y/48)*q.W+Math.floor(t.x/48),to=[1,-1,q.W,-q.W].map(s=>at+s).filter(z=>d[z]!==undefined).sort((a,b)=>d[a]-d[b])[0];if(to!==undefined){const x=(to%q.W+.5)*48-t.x,y=(Math.floor(to/q.W)+.5)*48-t.y,l=Math.hypot(x,y)||1;q.stick.x=x/l;q.stick.y=y/l;if(q.cells[to]===2){t.a=Math.atan2(y,x);q.shoot(t)}}}},30)})
  await list[0].waitForTimeout(5000);for(const p of list)await p.screenshot({path:'live-tanks-'+p.nick+'-review.png'})
  for(const p of list)await p.waitForFunction(()=>live.room.status==='finished'&&mode==='room',null,{timeout:100000});const a=await over(list);assert.equal(a.filter(v=>v===1).length,1,a.join());console.log('tanks OK',a.join());await quit(list)
}
parts.draw=async()=>{
  const list=[await player('Ala'),await player('Bartek',{viewport:{width:393,height:852},hasTouch:true,isMobile:true}),await player('Celina')];await start('draw',list,98,{drawn:3})
  for(let n=0;n<6;n++){
    const who=n%3;await list[who].waitForFunction(()=>g.probe().view==='pick',null,{timeout:15000});await list[who].waitForTimeout(150);await list[who].evaluate(()=>{const real=slab;let fn=null;slab=function(x,y,w,h,s,f,...q){if(y===340)fn=f;return real(x,y,w,h,s,f,...q)};paint();slab=real;fn()})
    await list[who].waitForFunction(()=>g.probe().view==='draw');await list[who].evaluate(()=>{for(let k=0;k<2;k++){g.input(0,300+k*50,300,null,7);for(let i=0;i<60;i++)g.input(1,300+k*50+i*3,300+Math.sin(i/6)*60,null,7);g.input(2,500,300,null,7)}})
    for(const p of list.filter((p,i)=>i!==who)){await p.waitForFunction(()=>g.probe().view==='guess'&&g.probe().strokes.length===2&&g.probe().strokes[1].p.length>40,null,{timeout:8000});if(n<2)await p.screenshot({path:'live-draw-'+p.nick+'-review.png'});await p.evaluate(()=>{const q=g.probe();for(const s of q.label(q.word).replace(/ /g,'')){const t=q.tiles.findIndex(t=>!t.used&&t.s===s);q.press(t)}})}
    if(n===1)await list[0].screenshot({path:'live-draw-Ala-review.png'})
    for(const p of list)await p.waitForFunction(()=>g.probe().view==='show',null,{timeout:8000})
  }
  const points=await Promise.all(list.map(p=>p.evaluate(()=>g.probe().points.join())));assert.equal(new Set(points).size,1);const a=await over(list);assert(a.includes(1));console.log('draw OK',points[0]);await quit(list)
}
parts.ship=async()=>{
  const list=[await player('Ala'),await player('Bartek',{viewport:{width:393,height:852},hasTouch:true,isMobile:true})];await start('ship',list,99,{shipn:2})
  for(const p of list)await p.evaluate(()=>{window.lazy=false;window.bot=setInterval(()=>{if(mode!=='play'||!g.net||window.lazy)return;const q=g.probe(),t=q.orders.find(z=>z.c.o===g.net.side&&!z.tried);if(t){t.tried=1;q.use(t.c,t.to)}},400)})
  await list[0].waitForTimeout(6000);for(const p of list)await p.screenshot({path:'live-ship-'+p.nick+'-review.png'})
  for(const p of list)await p.waitForFunction(()=>g.probe().sector>=2,null,{timeout:40000});for(const p of list)await p.evaluate(()=>{window.lazy=true});await list[0].evaluate(()=>{window.slips=setInterval(()=>{if(mode==='play'&&g.probe().view==='fly')g.net.send('slip',{s:g.probe().sector},true)},120)})
  await over(list).catch(async e=>{for(const p of list)console.log(await p.evaluate(()=>{const q=g.probe?g.probe():{};return JSON.stringify([mode,q.sector,q.hull,q.view,live&&[live.pending.length,live.queue.length,live.refused,live.posting,live.room.status,live.after,liveHost()],liveError,g.net&&g.net.over])}));throw e});assert(await list[1].evaluate(()=>live.room.results[0].score>=2));console.log('ship OK');await quit(list)
}
// Races: the first player runs with help, the other one stays behind.
for(const [name,id,win] of [['rally',87],['maze',89],['island',92],['city',93],['rail',94],['factory',96]])parts[name]=async()=>{
  const list=[await player('Ala'),await player('Bartek',{viewport:{width:393,height:852},hasTouch:true,isMobile:true})];await start(name,list,id,{[name+'n']:2,[name]:2})
  if(name==='rally')for(const p of list)await p.evaluate(()=>{window.bot=setInterval(()=>{if(mode!=='play'||!g.net)return;const r=g.probe().race,w=r.w.p,t=w[(r.i+6)%r.w.n],a=Math.atan2(t.x-r.x,t.z-r.z)-r.a,d=Math.atan2(Math.sin(a),Math.cos(a));g.steer(Math.abs(d)<.04?0:d>0?1:-1)},15)})
  if(name==='island')await list[0].evaluate(()=>{window.bot=setInterval(()=>{g.move={dir:1,jump:Math.random()<.12,hold:true}},40)})
  await list[0].waitForTimeout(6000);for(const p of list)await p.screenshot({path:'live-'+name+'-'+p.nick+'-review.png'})
  if(name==='rally')await list[1].waitForFunction(()=>Object.keys(live.others).length,null,{timeout:45000})
  const seen=await list[1].evaluate(()=>Object.values(live.others).map(q=>q.data));assert.equal(seen.length,1);assert(seen[0].p!==undefined)
  await list[0].evaluate(name=>{const p=g.probe();if(name==='city')p.me.pop=500;if(name==='rail')p.me.earned=5000;if(name==='factory')p.me.order=4;if(name==='maze'||name==='island'||name==='rally')g.net.finish(1)},name)
  await list[0].waitForFunction(()=>mode==='room');await list[0].evaluate(()=>paint());await list[0].screenshot({path:'live-'+name+'-wait-review.png'})
  if(name==='maze'||name==='island'||name==='rally'){await list[1].waitForTimeout(600);await list[1].evaluate(()=>g.net.finish(1))}
  assert.deepEqual(await over(list),[1,2]);const kept=await list[0].evaluate(i=>localStorage.getItem('orbitaBig'+i),id);assert.equal(kept,null,'the own world stays untouched');console.log(name,'OK');await quit(list)
}
const phone={viewport:{width:393,height:852},hasTouch:true,isMobile:true}
// Kingdoms: bots give orders for three players; one leaves in the middle.
parts.kingdoms=async()=>{
  const list=[await player('Ala'),await player('Bartek',phone),await player('Celina')];await start('kingdoms',list,95,{kingdomsn:3})
  const view=()=>Promise.all(list.map(p=>p.evaluate(()=>{const m=g.probe().me;return JSON.stringify([m.land,m.towns,m.units,m.turn,m.who,m.players])})))
  assert.equal(new Set(await view()).size,1);for(const p of list)await p.screenshot({path:'live-kingdoms-'+p.nick+'-review.png'})
  const turn='()=>{const q=g.probe();q.bot();q.finish();if(!q.me.over)q.end()}'
  await autoplay(list,turn);await list[0].waitForFunction(()=>g.probe().me.turn>=8,null,{timeout:30000});for(const p of list)await p.evaluate(()=>clearInterval(window.bot));await list[0].waitForTimeout(700);assert.equal(new Set(await view()).size,1);await errors(list)
  // Peace between people needs the consent of both.
  const who=await list[0].evaluate(()=>g.probe().me.who),other=(who+1)%3
  await list[who].evaluate(o=>{const p=g.probe();p.me.peace={};p.me.pact={};p.show('talk')},other);await list[who].evaluate(()=>{const real=slab;let fn=null;slab=function(x,y,w,h,s,f,...q){if(!fn&&/^Popro/.test(s))fn=f;return real(x,y,w,h,s,f,...q)};paint();slab=real;fn();if(Object.keys(g.probe().me.peace).length)throw Error('Peace without consent')})
  await list[2].evaluate(()=>{const r=live;return new Promise(ok=>liveCall('POST','/play/rooms/'+r.code+'/leave',{},()=>{closeLive();go('home');ok()}))})
  const two=list.slice(0,2);await autoplay(two,turn);await two[0].waitForFunction(()=>g.probe().me&&(g.probe().me.turn>=14||live.room.status!=='playing'),null,{timeout:30000});assert(await two[0].evaluate(()=>g.probe().me.players[2].bot||!g.probe().me.players[2].alive));await errors(two)
  for(const p of two)await p.evaluate(()=>clearInterval(window.bot));await two[0].waitForTimeout(600);const last=await two[0].evaluate(()=>g.probe().me.who);await two[last].evaluate(()=>{const m=g.probe().me;m.turn=61;m.towns.forEach(t=>{t.p=2});g.probe().end()});const a=await over(two);assert.equal(await two[0].evaluate(()=>g.probe().me.over.win),2,'the bot has won');assert(a.includes(1),'the best of those who stayed is first: '+a);console.log('kingdoms OK',a.join());await quit(two)
}
// Deck: both draft and duel; one comes back in the middle.
parts.deck=async()=>{
  const list=[await player('Ala'),await player('Bartek',phone)];await start('deck',list,91)
  for(const [i,p] of list.entries()){await p.evaluate(i=>g.probe().begin(i+1),i);if(i)await p.evaluate(()=>paint());await p.screenshot({path:'live-draft-'+p.nick+'-review.png'});await p.evaluate(()=>{for(let n=0;n<6;n++)g.probe().pickDraft(g.probe().choice.cards[n%3])})}
  const move='()=>{const q=g.probe();if(!q.duel||Date.now()-(window.botAt||0)<120)return;window.botAt=Date.now();const h=q.fight.hand;for(let i=0;i<h.length;i++)if(q.card(h[i])[2]<=q.fight.e&&g.play(i,0))return;q.endTurn()}'
  await autoplay(list,move);await list[0].waitForFunction(()=>g.probe().duel&&g.probe().duel.n>3,null,{timeout:25000});for(const p of list)await p.evaluate(()=>clearInterval(window.bot));await list[0].waitForTimeout(600);for(const p of list)await p.screenshot({path:'live-deck-'+p.nick+'-review.png'})
  const same=()=>Promise.all(list.map(p=>p.evaluate(()=>{const d=g.probe().duel;return JSON.stringify([d.turn,d.n,d.p.map(q=>[q.hp,q.hand,q.draw,q.b,q.p])])})));let a=await same();assert.equal(a[0],a[1])
  await list[1].evaluate(()=>{live.started=0;go('room')});await list[1].waitForFunction(()=>mode==='play'&&g.probe().duel&&!live.queue.length);await list[1].waitForTimeout(300);const b=await same();assert.equal(b[0],a[0]);assert.equal(b[1],a[0])
  await autoplay(list,move);const c=await over(list);await errors(list);assert.equal(c.slice().sort().join(),'1,2');console.log('deck OK',c.join());await quit(list)
}
// Chronicles: each plays an own hero; the same dice everywhere.
parts.chronicles=async()=>{
  const list=[await player('Ala'),await player('Bartek',phone)];if(process.env.THREE)list.push(await player('Celina'));await start('chronicles',list,90,{chroniclesn:list.length})
  for(const p of list)await p.evaluate(()=>{window.bot=setInterval(()=>{try{if(mode!=='play'||!g.net||g.net.over||live.queue.length||!g.netReady()||Date.now()-(window.botAt||0)<90)return;const q=g.probe(),m=q.me,f=q.fight,i=g.net.side;
    const go=(t,d)=>{window.botAt=Date.now();q.order(t,d)}
    if(q.view==='fight'){if(f.over){if(!i)go('end',{n:m.no});return}if(!q.canAct())return;const h=m.party[f.turn.h],foe=f.foes.findIndex(z=>z.hp>0),hurt=m.party.findIndex(z=>z.hp>0&&z.hp<30+m.cleared*8);let k='attack',t=foe
      if(h.i===1&&hurt>=0&&h.mp>=4){k=1;t=hurt}else if(hurt>=0&&m.potion){k='potion';t=hurt}else if(h.i===1&&h.mp>=3)k=0;else if(h.i!==1&&h.mp>=(h.i?5:3))k=h.i?1:0
      go('act',{k,t,n:m.no})}
    else if(!i&&q.view==='cave')go('room',{r:m.cave.room,n:m.cleared,l:m.losses})
    else if(!i&&q.view==='town'){const s=m.party.findIndex(z=>z.wp<Math.min(4,m.town+1)&&m.gold>=[0,90,280,720,1600][z.wp+1]),r=m.party.findIndex(z=>z.ar<Math.min(4,m.town+1)&&m.gold>=[0,90,280,720,1600][z.ar+1]);if(s>=0)go('buy',{k:'wp',i:s});else if(r>=0)go('buy',{k:'ar',i:r});else if(m.potion<8&&m.gold>15+m.town*8)go('buy',{k:'potion'});else go('go',{n:m.cleared})}}catch(e){window.botError=e.stack;clearInterval(window.bot)}},25)
    const real=g.step;g.step=function(){for(let n=0;n<6&&g.net&&!g.net.over;n++)real.call(g)}})
  await list[0].waitForFunction(()=>g.probe().view==='fight');await list[0].waitForTimeout(900);for(const p of list)await p.screenshot({path:'live-chronicles-'+p.nick+'-review.png'})
  await list[0].waitForFunction(()=>g.net&&(g.net.over||g.probe().view==='town'),null,{timeout:50000}).catch(()=>{});await list[0].screenshot({path:'live-chronicles-town-review.png'})
  for(const p of list)await p.waitForFunction(()=>live.room.status==='finished'&&mode==='room',null,{timeout:90000}).catch(async e=>{for(const p of list)console.log(await p.evaluate(()=>JSON.stringify([mode,g.probe().view,g.probe().me.cave,g.probe().me.losses,g.probe().me.no,live.queue.length,g.netReady(),window.botError])));throw e});await errors(list)
  const s=await Promise.all(list.map(p=>p.evaluate(()=>{const m=g.probe().me;return JSON.stringify([m.party,m.gold,m.potion,m.no,m.cleared,m.losses])})));assert.equal(new Set(s).size,1,s.join('\n'));console.log('chronicles OK',s[0]);await quit(list)
}
// Pilot: two ships against the waves, with an automatic aim.
parts.pilot=async()=>{
  const list=[await player('Ala',{viewport:{width:640,height:480}}),await player('Bartek',phone)];await start('pilot',list,88,{pilotn:2});await list[0].waitForFunction(()=>g.probe().foes.length,null,{timeout:30000})
  await list[1].waitForFunction(()=>g.probe().foes.length&&Object.keys(live.others).length);for(const p of list)await p.waitForTimeout(1200)
  const near=await Promise.all(list.map(p=>p.evaluate(()=>{const q=g.probe().foes[0];return [q.id,q.x,q.y,q.z]})));assert.equal(near[0][0],near[1][0]);assert(Math.hypot(near[0][1]-near[1][1],near[0][2]-near[1][2],near[0][3]-near[1][3])<60,JSON.stringify(near));for(const p of list)await p.screenshot({path:'live-pilot-'+p.nick+'-review.png'})
  for(const p of list)await p.evaluate(()=>{window.bot=setInterval(()=>{if(mode!=='play'||!g.net||g.net.over)return;const q=g.probe(),f=q.foes[q.foes.length*g.net.side>>1]||q.foes[0];q.me.hull=100;if(f)g.net.send('hit',{id:f.id,d:30},true)},180)})
  await list[0].waitForFunction(()=>g.net.over||g.probe().team.wave>=3,null,{timeout:60000})
  const down=await list[1].evaluate(()=>{clearInterval(window.bot);const n=g.probe().team.lives;g.net.send('down',{},true);return n});await list[0].waitForFunction(n=>g.probe().team.lives===n-1,down);await list[1].evaluate(()=>{for(let i=0;i<4;i++)g.net.send('down',{},true)})
  await over(list);assert(await list[0].evaluate(()=>live.room.results.reduce((n,z)=>n+z.score,0)>3));console.log('pilot OK');await quit(list)
}
// Without a WebSocket everything goes through ordinary requests.
parts.plain=async()=>{
  const list=[await player('Ala',{},false),await player('Bartek',{},false)];await start('four',list,33);await autoplay(list,moves.four);const a=await over(list);assert(a.includes(1));await errors(list);console.log('plain requests OK',a.join());await quit(list)
}
;(async()=>{
  browser=await chromium.launch({args:['--no-sandbox']});const wanted=process.argv.slice(2),list=Object.keys(parts).filter(n=>!wanted.length||wanted.includes(n)),queue=list.slice();let failed=0
  await Promise.all([0,1,2,3].map(async()=>{while(queue.length){const n=queue.shift();try{await parts[n]()}catch(e){failed=1;console.log('FAILED',n,(e.stack||String(e)).slice(0,900))}}}))
  await browser.close();if(failed||process.exitCode)process.exit(1);console.log('Online rooms OK')
})()
