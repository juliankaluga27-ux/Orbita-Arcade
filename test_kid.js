// MultiplicatingKid online against a small stand-in server that follows the API v1 description. Nothing here touches the real one.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{chromium}=require('./test_setup')
const version=/^version = '([^']+)'/m.exec(fs.readFileSync('package.py','utf8'))[1]
const hex=n=>crypto.randomBytes(n).toString('hex'),users={},tokens={},games={},rooms={},offline={},classes={},log=[];let on=true,drop=0,late=0
const view=u=>({id:u.id,username:u.username,displayName:u.displayName,hasEmail:false,streakCount:u.streak,streakFreezes:2,streakFreezeLimit:2})
const enter=u=>{const token=hex(32);tokens[token]=u;return {ok:true,token,tokenType:'Bearer',expiresAt:new Date(Date.now()+(u.old?3:30)*864e5).toISOString(),user:view(u)}}
const task=(g,n)=>{const a=2+n%5,b=3+n%4;return {number:n,a,b,text:a+' × '+b,answers:[a*b,a*b+1,a*b+3],timeLimitMs:g.limit||10000,at:Date.now()+(n===1?g.delay||0:0)}}
const show=q=>q&&{number:q.number,a:q.a,b:q.b,text:q.text,answers:q.answers,timeLimitMs:q.timeLimitMs,remainingMs:Math.min(q.timeLimitMs,q.timeLimitMs-(Date.now()-q.at)),startsInMs:Math.max(0,q.at-Date.now())}
const make=(user,extra)=>{const g=Object.assign({id:hex(12),user,score:0,level:1,lives:3,mistakes:[],status:'active'},extra);g.q=task(g,1);games[g.id]=g;return g}
const state=g=>({ok:true,gameId:g.id,mode:g.room?'multiplayer':'solo',status:g.status,score:g.score,level:g.level,lives:g.lives,question:g.status==='active'?show(g.q):null,...(g.status==='finished'&&!g.room?{summary:{personalBest:true,mistakes:g.mistakes,streak:{streakCount:1,streakFreezes:2,streakFreezeLimit:2,streakExtendedToday:true}}}:{})})
const roomView=(r,u)=>{const me=r.players.find(p=>p.user===u),g=me.game,alive=r.players.filter(p=>p.game&&p.game.lives>0)
  if(r.status==='playing'&&alive.length<=1){r.status='finished';r.revision++;r.players.slice().sort((a,b)=>b.game.lives-a.game.lives||b.game.score-a.game.score).forEach((p,i)=>p.place=i+1)}
  return {ok:true,room:{code:r.code,type:r.type,status:r.status,revision:r.revision,maxPlayers:20,startsInMs:r.at?Math.max(0,r.at-Date.now()):0,players:r.players.map(p=>({playerId:p.id,nick:p.user.displayName,isHost:p===r.players[0],isMe:p===me,score:p.game?p.game.score:0,level:1,lives:p.game?p.game.lives:3,place:p.place||null}))},playerId:me.id,isHost:me===r.players[0],gameId:g?g.id:null,question:g&&g.lives&&r.status==='playing'?show(g.q):null,lastResult:null}}
const server=http.createServer((req,res)=>{let raw='';req.on('data',d=>raw+=d);req.on('end',()=>{
  const url=new URL(req.url,'http://x'),p=url.pathname.replace('/api/v1',''),head={'Access-Control-Allow-Origin':'null','Content-Type':'application/json'}
  if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'null','Access-Control-Allow-Headers':'Authorization, Content-Type, X-HTTP-Method-Override','Access-Control-Allow-Methods':'GET, POST, PATCH, DELETE'});return res.end()}
  const send=(code,data)=>{res.writeHead(code,head);res.end(code===304?'':JSON.stringify(data))},bad=(code,name,message)=>send(code,{ok:false,error:{code:name,message:message||name}})
  if(!on){res.writeHead(404,{'Access-Control-Allow-Origin':'null'});return res.end('<html>')}
  const method=req.headers['x-http-method-override']||req.method,body=raw?JSON.parse(raw):{},call=method+' '+p;log.push([call,body]);assert(!req.headers.cookie,'No cookies')
  if(call==='GET /health')return send(200,{ok:true})
  if(call==='GET /never'){const n=+url.searchParams.get('offset');return send(200,{ok:true,scores:n?[]:Array.from({length:9},(_,i)=>({nick:'Gracz'+i,score:90-i,level:8}))})}
  if(call==='GET /streaks')return send(200,{ok:true,streaks:[{nick:'Ola',streakCount:12}]})
  if(call==='POST /auth/register'){if(users[body.username])return bad(409,'ACCOUNT_EXISTS','Taki login już istnieje.');if((body.password||'').length<8)return bad(422,'WEAK_PASSWORD','Hasło jest za krótkie.');const u=users[body.username]={id:Object.keys(users).length+1,username:body.username,displayName:body.displayName||body.username,password:body.password,streak:0};return send(201,enter(u))}
  if(call==='POST /auth/login'){const u=users[body.username];return u&&u.password===body.password?send(200,enter(u)):bad(401,'BAD_CREDENTIALS','Zły login lub hasło.')}
  const token=(req.headers.authorization||'').replace('Bearer ',''),u=tokens[token];if(!u)return bad(401,'TOKEN_INVALID','Zaloguj się ponownie.')
  if(call==='GET /leaderboard'){const n=+url.searchParams.get('offset');return send(200,{ok:true,scores:Array.from({length:n?3:9},(_,i)=>({position:n+i+1,nick:'Gracz'+(n+i),score:90-n-i,level:8,isMe:n+i===2,mode:'solo'})),page:{limit:9,offset:n,hasMore:!n}})}
  if(call==='GET /streaks')return send(200,{ok:true,streaks:[{position:1,nick:'Ola',streakCount:12}],page:{limit:9,offset:0,hasMore:false}})
  const card=k=>({id:k.id,name:k.name,code:k.code,teacherNick:k.people[0].displayName,isTeacher:k.people[0]===u,teacherInLeaderboard:k.shown}),mine=Object.values(classes).filter(k=>k.people.includes(u))
  if(call==='GET /classes')return send(200,{ok:true,classes:mine.map(card),classLimit:4})
  if(call==='POST /classes'){if((body.name||'').length<2)return bad(422,'CLASS_NAME_TOO_SHORT','Nazwa jest za krótka.');const k={id:Object.keys(classes).length+7,name:body.name,code:'KLASA1',people:[u],shown:false};classes[k.id]=k;return send(201,{ok:true,class:card(k)})}
  if(call==='POST /classes/join'){const k=Object.values(classes).find(k=>k.code===body.code);if(!k)return bad(404,'CLASS_NOT_FOUND','Nie ma takiej klasy.');k.people.push(u);return send(200,{ok:true,class:card(k)})}
  const cm=/^\/classes\/(\d+)(\/\w+)?(\/\d+)?$/.exec(p);if(cm){const k=classes[cm[1]];if(!k||!k.people.includes(u))return bad(404,'CLASS_NOT_FOUND','Nie ma takiej klasy.');const boss=k.people[0]===u,kind=method+(cm[2]||'')
    if(kind==='GET/leaderboard')return send(200,{ok:true,scores:k.people.filter((q,i)=>i||k.shown).map((q,i)=>({position:i+1,nick:q.displayName,isMe:q===u,score:5,level:2,streakCount:1}))})
    if(kind==='POST/leave'){k.people=k.people.filter(q=>q!==u);return send(200,{ok:true})}if(!boss)return bad(403,'TEACHER_ONLY')
    if(kind==='GET/members')return send(200,{ok:true,members:k.people.map((q,i)=>({memberId:q.id,nick:q.displayName,isTeacher:!i,streakCount:1,recentScores:i?[{score:5,level:2,mode:'solo'}]:[]}))})
    if(kind==='PATCH'){k.shown=body.teacherInLeaderboard;return send(200,{ok:true,class:card(k)})}
    if(kind==='DELETE/members'){k.people=k.people.filter(q=>'/'+q.id!==cm[3]);return send(200,{ok:true})}if(kind==='DELETE'){delete classes[k.id];return send(200,{ok:true})}}
  if(call==='GET /me')return send(200,{ok:true,user:view(u)})
  if(call==='PATCH /me'){u.displayName=body.displayName;return send(200,{ok:true,user:view(u)})}
  if(call==='DELETE /me'){if(body.password!==u.password)return bad(403,'OLD_PASSWORD_INVALID','Złe hasło.');delete users[u.username];delete tokens[token];return send(200,{ok:true})}
  if(call==='POST /auth/refresh'){u.old=false;delete tokens[token];return send(200,enter(u))}
  if(call==='POST /auth/logout'){delete tokens[token];return send(200,{ok:true})}
  if(call==='POST /games')return send(201,state(make(u,u.quick?{limit:700}:{})))
  if(call==='POST /games/offline'){if(!/^[\w-]{8,64}$/.test(body.clientGameId))return bad(422,'INVALID_GAME');offline[body.clientGameId]=body.answers;return send(200,{ok:true})}
  let m=/^\/games\/(\w+)(\/answers)?$/.exec(p);if(m){const g=games[m[1]];if(!g||g.user!==u)return bad(404,'GAME_NOT_FOUND');if(!m[2])return send(200,state(g))
    if(g.done&&g.done.n===body.questionNumber)return send(200,{...g.done.reply,replayed:true});if(g.status==='finished')return bad(409,'GAME_FINISHED');if(g.q.number!==body.questionNumber)return bad(409,'WRONG_QUESTION')
    if(Date.now()<g.q.at)return bad(409,'WRONG_QUESTION','Za wcześnie')
    const right=g.q.a*g.q.b,time=Date.now()-g.q.at>g.q.timeLimitMs+1500||body.answer===null,ok=!time&&body.answer===right,q=g.q
    if(ok)g.score++;else{g.lives--;g.mistakes.push({question:q.text,answer:body.answer,correctAnswer:right,level:1,timeout:time})}const level=Math.floor(g.score/5)+1,up=level>g.level;g.level=level
    if(g.lives)g.q=task(g,q.number+1);else g.status='finished';if(g.room)g.room.revision++
    const reply={...state(g),result:{questionNumber:q.number,outcome:ok?'correct':time?'timeout':'wrong',question:q.text,answer:body.answer,correctAnswer:right,levelUp:up,elapsedMs:5},replayed:false};g.done={n:q.number,reply}
    if(drop){drop--;return req.socket.destroy()}return setTimeout(()=>send(200,reply),late)}
  if(call==='POST /rooms'||call==='POST /rooms/social'){const code=String(100000+Object.keys(rooms).length);const r=rooms[code]={code,type:p.endsWith('social')?'social':'private',status:'lobby',revision:1,players:[{id:hex(8),user:u}]};return send(201,roomView(r,u))}
  m=/^\/rooms\/(\d+)(\/\w+)?$/.exec(p);if(m){const r=rooms[m[1]];if(!r)return bad(404,'ROOM_NOT_FOUND','Nie ma takiego pokoju.');const me=r.players.find(q=>q.user===u)
    if(m[2]==='/join'){if(r.status!=='lobby')return bad(409,'ROOM_STARTED','Gra już trwa.');if(!me){r.players.push({id:hex(8),user:u});r.revision++}return send(200,roomView(r,u))}
    if(!me)return bad(403,'NOT_IN_ROOM');if(m[2]&&m[2]!=='/leave'&&me!==r.players[0])return bad(403,'HOST_ONLY')
    if(m[2]==='/leave'){r.players=r.players.filter(q=>q!==me);r.revision++;return send(200,{ok:true})}
    if(m[2]==='/kick'){r.players=r.players.filter(q=>q.id!==body.playerId);r.revision++;return send(200,roomView(r,u))}
    if(m[2]==='/start'){r.status='playing';r.at=Date.now()+900;r.players.forEach(q=>q.game=make(q.user,{room:r,delay:900}));r.revision++;return send(200,roomView(r,u))}
    const full=roomView(r,u);return +url.searchParams.get('since')===r.revision?send(304):send(200,full)}
  bad(404,'NOT_FOUND')})})
;(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/api/v1',browser=await chromium.launch({args:['--no-sandbox']}),errors=[]
  const open=async()=>{const page=await (await browser.newContext({viewport:{width:1024,height:768}})).newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('file://'+path.resolve('Orbita-'+version+'.html'));await page.waitForFunction(()=>window.loaded===1)
    await page.evaluate(base=>{kidBase=base;save.boardMode71='online';choose(71)},base);return page}
  const menu=async page=>{await page.evaluate(()=>{kidChecked=0;choose(71);kidCheck(true)});await page.waitForFunction(()=>kidState==='on'&&!kidBusy)}
  // Presses a button by its label, wherever it was drawn.
  const press=async(page,label)=>{const hit=await page.evaluate(label=>{let at=null;const old=txt;txt=function(s,x,y){if(String(s).indexOf(label)===0)at=[x,y];return old.apply(this,arguments)};paint();txt=old;if(!at)return false;if(mode==='play')g.input(0,at[0],at[1],[at[0],at[1]],1);else{input(0,at[0]*scale+ox,at[1]*scale+oy,1);input(2,at[0]*scale+ox,at[1]*scale+oy,1)}return true},label);assert(hit,'No button '+label)}
  const fill=async(page,values,wait)=>{for(const k in values)await page.fill('.orbit-dialog input[name='+k+']',values[k]);await page.click('.orbit-dialog button[type=submit]');await page.waitForFunction(wait||(()=>!orbitaDialog))}
  const shot=async(page,name)=>{await page.evaluate(()=>paint());await page.screenshot({path:'kid-'+name+'-review.png'})}
  const answer=(page,right)=>page.evaluate(right=>{const p=g.probe().play,q=p.q;if(!q||p.waiting||p.wait()>0)return false;p.send(right?q.a*q.b:q.a*q.b+1);return true},right)
  const reply=async(page,right)=>{await page.waitForFunction(()=>{const p=g.probe().play;return p.q&&!p.waiting&&p.wait()<=0},null,{timeout:9000});const n=await page.evaluate(()=>g.probe().play.q.number);assert(await answer(page,right));await page.waitForFunction(n=>{const p=g.probe().play;return !p.waiting&&(!p.q||p.q.number>n)},n,{timeout:9000})}

  // The strip above the list opens the game; stages come back only with their code, explained once.
  on=true;{const context=await browser.newContext({viewport:{width:1024,height:768}}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message))
    const load=async()=>{await page.waitForFunction(()=>window.loaded===1);await page.evaluate(base=>{kidBase=base},base)},labelsNow=()=>page.evaluate(()=>{const out=[],old=btn;btn=function(x,y,w,h,s){out.push(String(s));return old.apply(this,arguments)};paint();btn=old;return out})
    await page.goto('file://'+path.resolve('Orbita-'+version+'.html'));await load();await page.evaluate(()=>{save.stages71=true;save.boardMode71='stages';persist()});await page.reload();await load()
    await page.screenshot({path:'kid-home-review.png'});await page.mouse.click(400,205);assert.deepEqual(await page.evaluate(()=>[mode,id,classic(71)]),['select',71,true]);let labels=await labelsNow();assert(labels.includes('Na rekord')&&labels.includes('Online')&&!labels.includes('Etapy'));await page.screenshot({path:'kid-select-review.png'})
    const code=async text=>{await page.evaluate(()=>{go('hacket');hacketTaps=0;for(let i=0;i<4;i++)hitHacket()});await page.fill('.orbit-dialog input',text);await page.click('.orbit-dialog button[type=submit]')}
    await code('etap');assert.equal(await page.evaluate(()=>!!save.kidStages||!!orbitaDialog),false)
    await code(';etap&mul');assert(/Etapy wróciły/.test(await page.textContent('.orbit-dialog')));assert.equal(await page.locator('.orbit-dialog button').count(),1);await page.screenshot({path:'kid-code-review.png'});await page.click('.orbit-dialog button');assert.equal(await page.evaluate(()=>orbitaDialog),null)
    await page.evaluate(()=>choose(71));assert((await labelsNow()).includes('Etapy'));await code(';etap&mul');assert.equal(await page.evaluate(()=>orbitaDialog),null,'Explained once');await page.reload();await load();await page.evaluate(()=>choose(71));assert((await labelsNow()).includes('Etapy'))
    await page.evaluate(()=>go('home'));await page.setViewportSize({width:768,height:1024});await page.waitForTimeout(300);await page.screenshot({path:'kid-home2-review.png'});await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);await page.screenshot({path:'kid-home3-review.png'})
    await page.evaluate(()=>{pan=maxPan;paint()});await page.waitForTimeout(100);await page.screenshot({path:'kid-home4-review.png'});await context.close()}
  on=false;const a=await open(),b=await open();await a.waitForFunction(()=>kidState==='off');await shot(a,'off');assert(/nie ma jeszcze/.test(await a.evaluate(()=>kidNote)))
  on=true;await menu(a);await menu(b);await shot(a,'guest')
  // Accounts: a refused password keeps the form open, then the account is made.
  await press(a,'Załóż konto');await fill(a,{username:'ola',displayName:'Ola',password:'krótkie'},()=>/za krótkie/.test(document.querySelector('.orbit-dialog').textContent));await fill(a,{password:'długie-hasło'})
  await press(b,'Załóż konto');await fill(b,{username:'jan',displayName:'Jan',password:'długie-hasło'});await menu(a);await shot(a,'menu')
  assert.equal(await a.evaluate(()=>JSON.stringify(localStorage).includes('długie')),false)
  // Solo: right answers, a lost connection, a wrong answer, then the end.
  await press(a,'Graj solo');for(let i=0;i<5;i++)await reply(a,true);await shot(a,'solo')
  drop=1;await reply(a,true);assert.equal(await a.evaluate(()=>g.probe().play.score),6,'A repeated answer counts once')
  // Two quick touches send one answer.
  late=250;await a.waitForFunction(()=>g.probe().play.q);const before=log.filter(q=>/answers$/.test(q[0])).length;await a.evaluate(()=>{const p=g.probe().play,k=p.q.answers.indexOf(p.q.a*p.q.b);g.input(0,296+k*216,590);g.input(0,296+k*216,590)});await a.waitForTimeout(500);assert.equal(log.filter(q=>/answers$/.test(q[0])).length,before+1);late=0
  for(let i=0;i<3;i++)await reply(a,false);await a.waitForFunction(()=>g.probe().summary);await shot(a,'summary')
  // The clock sends null by itself.
  users.ola.quick=true;await press(a,'Zagraj ponownie');await a.waitForFunction(()=>g.probe().summary,null,{timeout:9000});assert(log.filter(q=>/answers$/.test(q[0])&&q[1].answer===null).length>=3);users.ola.quick=false
  await press(a,'Wróć')
  // A room for two.
  await menu(a);await press(a,'Utwórz pokój');await a.waitForFunction(()=>g.probe&&g.probe().room);const code=await a.evaluate(()=>g.probe().room.code)
  await menu(b);await press(b,'Dołącz kodem');await fill(b,{code});await b.waitForFunction(()=>g.probe&&g.probe().room);await a.waitForFunction(()=>g.probe().room.players.length===2);await shot(a,'lobby')
  assert.deepEqual([await a.evaluate(()=>g.probe().host),await b.evaluate(()=>g.probe().host)],[true,false])
  await press(a,'Zacznij grę');await b.waitForFunction(()=>g.probe().room.status==='playing',null,{timeout:5000});await reply(a,true);await reply(a,true);await a.waitForTimeout(1700);await shot(a,'room')
  for(let i=0;i<3;i++)await reply(b,false);await Promise.all([a,b].map(p=>p.waitForFunction(()=>g.probe().room.status==='finished',null,{timeout:6000})));await shot(b,'podium');assert.equal(await a.evaluate(()=>g.probe().room.players.find(p=>p.isMe).place),1)
  // Kicked out, and coming back to a room from the menu.
  await press(a,'Nowy pokój');await a.waitForFunction(()=>g.probe&&g.probe().room&&g.probe().room.status==='lobby');const next=await a.evaluate(()=>g.probe().room.code);await press(b,'Wróć');await menu(b);await press(b,'Dołącz kodem');await fill(b,{code:next});await b.waitForFunction(()=>g.probe&&g.probe().room)
  await a.evaluate(()=>go('home'));await menu(a);await shot(a,'return');await press(a,'Wróć do pokoju');await a.waitForFunction(()=>g.probe&&g.probe().room&&g.probe().room.players.length===2);await press(a,'×');await b.waitForFunction(()=>/Nie jesteś/.test(g.probe().problem),null,{timeout:5000});await press(a,'Opuść');await a.waitForFunction(()=>mode==='select')
  assert.equal(await a.evaluate(()=>kidSaved.room),undefined)
  // Tables.
  await press(a,'Rekordy');await a.waitForFunction(()=>g.probe().list);await shot(a,'table');await press(a,'Dalej');await a.waitForFunction(()=>g.probe().list&&g.probe().list.length===3);await press(a,'Wróć');await press(a,'Serie dni');await a.waitForFunction(()=>g.probe().list);await press(a,'Wróć')
  // Classes: made by one person, joined by another, who is then removed.
  await press(a,'Klasy');await a.waitForFunction(()=>g.probe().list);await press(a,'Nowa klasa');await fill(a,{name:'Klasa 3b'},()=>!orbitaDialog&&g.probe().room);await menu(b);await press(b,'Klasy');await b.waitForFunction(()=>g.probe().list);await press(b,'Dołącz kodem')
  await fill(b,{code:'ZLY'},()=>/Nie ma takiej/.test(document.querySelector('.orbit-dialog').textContent));await fill(b,{code:'KLASA1'},()=>!orbitaDialog&&g.probe().room);await b.waitForFunction(()=>g.probe().list&&g.probe().list.length===1);await shot(b,'class')
  await press(a,'Ja w tabeli');await a.waitForFunction(()=>g.probe().list&&g.probe().list.length===2);await press(a,'Uczniowie');await a.waitForFunction(()=>g.probe().list&&g.probe().list.length===2&&g.probe().list[0].isTeacher);await shot(a,'members');await press(a,'×');await fill(a,{});await a.waitForFunction(()=>g.probe().list&&g.probe().list.length===1)
  await press(b,'Wróć');await b.waitForFunction(()=>g.probe().list&&!g.probe().list.length);await press(b,'Wróć');await press(a,'Usuń klasę');await fill(a,{});await a.waitForFunction(()=>g.probe().list&&!g.probe().list.length);assert.deepEqual(classes,{});await press(a,'Wróć')
  // A game without the internet waits and goes to the account later; one with help stays here.
  on=false;await a.evaluate(()=>new Promise(r=>loadGame(71,r)));const lose=hint=>a.evaluate(hint=>{save.boardMode71='bot';save.stages71=false;id=71;D=1;startRound();if(hint)hints=1;for(let n=0;n<9;n++){const p=g.probe();g.answer((p.answers.indexOf(p.task[0]*p.task[1])+(n<6?0:1))%3);for(let i=0;i<10;i++)g.step()}},hint);await lose(false);await lose(true)
  await a.waitForTimeout(300);assert.equal(await a.evaluate(()=>kidSaved.queue.length),1);on=true;await a.evaluate(()=>{save.boardMode71='online'});await menu(a);await a.waitForFunction(()=>!kidSaved.queue.length)
  const game=Object.values(offline);assert.equal(game.length,1);assert.equal(game[0].length,9);assert(game[0].every(q=>q.a>1&&q.b>1&&q.timeMs>=0&&q.timeMs<=10000));assert.equal(game[0].filter(q=>q.answer===q.a*q.b).length,6)
  // Token renewal, the account page, a lost token.
  users.ola.old=true;await a.evaluate(()=>{kidSaved.expires=new Date(Date.now()+3*864e5).toISOString()});await menu(a);await a.waitForFunction(()=>Date.parse(kidSaved.expires)-Date.now()>20*864e5);await press(a,'Konto');await shot(a,'account')
  await press(a,'Zmień nick');await fill(a,{displayName:'Oliwia'});assert.equal(users.ola.displayName,'Oliwia')
  await a.setViewportSize({width:768,height:1024});await a.waitForTimeout(300);await menu(a);await shot(a,'menu-portrait');await press(a,'Graj solo');await a.waitForFunction(()=>g.probe().play.q);await shot(a,'solo-portrait')
  Object.keys(tokens).forEach(t=>delete tokens[t]);await answer(a,true);await a.waitForFunction(()=>g.probe().problem);assert.equal(await a.evaluate(()=>kidLogged()),false)
  await menu(b);assert.equal(await b.evaluate(()=>kidLogged()),false);await press(b,'Zaloguj się');await fill(b,{username:'jan',password:'zle-haslo'},()=>/Zły login/.test(document.querySelector('.orbit-dialog').textContent));await fill(b,{password:'długie-hasło'});await press(b,'Konto');await press(b,'Usuń konto');await fill(b,{password:'długie-hasło'});assert.equal(users.jan,undefined)
  assert.deepEqual(errors,[]);await browser.close();server.close();console.log('MultiplicatingKid online: account, solo, rooms, tables and saved games OK')
})().catch(e=>{console.error(e);process.exit(1)})
