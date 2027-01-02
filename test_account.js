// Signing in and progress shared by two devices. The server is a small copy in memory; nothing here touches the real one.
const assert=require('node:assert/strict'),path=require('path'),{chromium}=require('./test_setup')
const file='file://'+path.resolve(require('fs').readdirSync('.').find(n=>/^Orbita-.*\.html$/.test(n)))
const token='a'.repeat(64);let saves=true,stored=null,puts=0,conflicts=0,down=false
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*'}
async function device(browser,options={}){
  const context=await browser.newContext({viewport:{width:1024,height:768},...options}),page=await context.newPage()
  page.on('pageerror',e=>{console.log('ERROR',e.stack.split('\n').slice(0,4).join(' | '));process.exitCode=1})
  await context.route(/multiplicatingkid\.pl\/api\/v1\//,async route=>{
    const q=route.request(),h=q.headers(),p=q.url().split('/api/v1')[1],m=h['x-http-method-override']||q.method(),send=(status,data)=>route.fulfill({status,headers:cors,contentType:'application/json',body:JSON.stringify(data)}),bad=(s,code,extra)=>send(s,{ok:false,error:{code,message:code},...extra})
    if(q.method()==='OPTIONS')return route.fulfill({status:204,headers:cors})
    if(down)return route.abort()
    const user={id:7,username:'ola',displayName:'Ola'},body=q.postDataJSON()||{}
    if(p==='/health')return send(200,{ok:true})
    if(p==='/auth/login')return body.password==='Haslo123'?send(200,{ok:true,token,expiresAt:new Date(Date.now()+30*864e5).toISOString(),user}):bad(401,'BAD_CREDENTIALS')
    if(p==='/play/rooms'&&m==='POST'){assert.equal(h.authorization,'Bearer '+token,'the room belongs to the account');return bad(422,'GAME_UNKNOWN')}
    if(h.authorization!=='Bearer '+token)return bad(401,'AUTH_REQUIRED')
    if(p==='/me')return send(200,{ok:true,user})
    if(p==='/auth/logout')return send(200,{ok:true})
    if(p==='/play/rooms')return send(200,{ok:true,rooms:[]})
    if(p==='/me/saves/orbita'){
      if(!saves)return bad(404,'NOT_FOUND')
      if(m==='GET')return send(200,{ok:true,save:stored})
      assert.equal(m,'PUT');puts++
      if(conflicts){conflicts--;stored={...stored,revision:stored.revision+1};return bad(409,'SAVE_CONFLICT')}
      if(body.baseRevision!==(stored?stored.revision:0))return bad(409,'SAVE_CONFLICT')
      stored={revision:body.baseRevision+1,updatedAt:new Date().toISOString(),data:body.data};return send(200,{ok:true,save:{revision:stored.revision,updatedAt:stored.updatedAt}})
    }
    return bad(404,'NOT_FOUND')
  })
  await page.goto(file);await page.waitForFunction(()=>window.loaded===1&&menuReady&&syncStarted);await page.evaluate(()=>{window.onblur=null});return page
}
const tap=(page,label)=>page.evaluate(label=>{paint();const real=btn;let at=null;btn=function(x,y,w,h,s,fn,...q){if(typeof s==='string'&&s.indexOf(label)===0)at=fn;return real(x,y,w,h,s,fn,...q)};paint();btn=real;if(!at)throw Error('No button '+label+' in '+mode);at();dirty=true},label)
const login=async(page,word='Haslo123')=>{await page.evaluate(()=>openAccount('settings'));await tap(page,'Zaloguj się');await page.fill('.orbit-dialog input[name=username]','ola');await page.fill('.orbit-dialog input[name=password]',word);await page.click('.orbit-dialog button[type=submit]')}
const settled=(page,state)=>page.waitForFunction(s=>!syncBusy&&syncState===s,state,{timeout:9000})
const world=(page,i,v,t)=>page.evaluate(([i,v,t])=>new Promise(ok=>loadGame(90,()=>{bigSave(i,v);if(t)syncMeta.times[i]=t;ok()})),[i,v,t])
;(async()=>{
  const browser=await chromium.launch({args:['--no-sandbox']})
  const a=await device(browser),b=await device(browser,{viewport:{width:393,height:852},isMobile:true,hasTouch:true})
  await a.evaluate(()=>{save['s10-1-0']=3;save['ts10-1-0']=40;save['best21-19-1']=500;save.goals={90:{0:1}};save.stats={90:[3,600]};persist()});await world(a,90,{party:[{lv:4}],gold:10})
  await b.evaluate(()=>{save['s10-1-0']=2;save['s10-1-1']=1;save['ts10-1-0']=25;save['best21-19-1']=300;save.mute=true;save.goals={90:{1:1}};persist()});await world(b,93,{pop:55})
  // A wrong password keeps the form open.
  await login(a,'zle');await a.waitForFunction(()=>/BAD_CREDENTIALS/.test(document.querySelector('.orbit-dialog').textContent));await a.fill('.orbit-dialog input[name=password]','Haslo123');await a.click('.orbit-dialog button[type=submit]')
  // The server without saves says so, and nothing breaks.
  saves=false;await settled(a,'none');await a.evaluate(()=>paint());await a.screenshot({path:'account-none-review.png'});saves=true
  await tap(a,'Synchronizuj teraz');await settled(a,'ok');assert.equal(stored.revision,1);assert(!('mute' in stored.data.save));assert(!JSON.stringify(stored).includes(token))
  await login(b);await settled(b,'ok')
  const all=p=>p.evaluate(()=>[save['s10-1-0'],save['s10-1-1'],save['ts10-1-0'],save['best21-19-1'],save.goals[90],save.stats[90],savedBig(90).gold,savedBig(93).pop])
  assert.deepEqual(await all(b),[3,1,25,500,{0:1,1:1},[3,600],10,55]);assert.equal(await b.evaluate(()=>save.mute),true)
  await tap(a,'Synchronizuj teraz');await settled(a,'ok');assert.deepEqual(await all(a),await all(b));assert.equal(await a.evaluate(()=>save.mute),undefined)
  // Nothing new means nothing to send.
  const before=puts;await tap(a,'Synchronizuj teraz');await settled(a,'ok');assert.equal(puts,before)
  // One side played: the newer world goes to the other one without questions.
  await world(a,90,{party:[{lv:6}],gold:77});await tap(a,'Synchronizuj teraz');await settled(a,'ok');await tap(b,'Synchronizuj teraz');await settled(b,'ok');assert.equal((await all(b))[6],77)
  // Both played: the player decides.
  await world(a,90,{party:[{lv:7}],gold:100});await world(b,90,{party:[{lv:8}],gold:200});await tap(a,'Synchronizuj teraz');await settled(a,'ok');await tap(b,'Synchronizuj teraz');await settled(b,'ask');await b.evaluate(()=>paint());await b.screenshot({path:'account-ask-review.png'})
  assert.equal(stored.data.big[90].v.gold,100);await tap(b,'Z tego urządzenia');await settled(b,'ok');assert.equal(stored.data.big[90].v.gold,200);await tap(a,'Synchronizuj teraz');await settled(a,'ok');assert.equal((await all(a))[6],200)
  await world(a,93,{pop:60});await world(b,93,{pop:70});await tap(a,'Synchronizuj teraz');await settled(a,'ok');await tap(b,'Synchronizuj teraz');await settled(b,'ask');await tap(b,'Z konta');await settled(b,'ok');assert.equal((await all(b))[7],60)
  // A revision that changed on the way is joined again.
  await a.evaluate(()=>{save['s10-1-5']=2;persist()});conflicts=1;await tap(a,'Synchronizuj teraz');await settled(a,'ok');assert.equal(stored.data.save['s10-1-5'],2)
  down=true;await tap(a,'Synchronizuj teraz');await settled(a,'offline');down=false
  // By itself: coming back to the menu sends what has changed, and never during a game.
  await a.evaluate(()=>{save['s10-1-6']=3;persist();syncLast=0;mode='play';syncNow();if(syncBusy)throw Error('Sync during a game');go('home')});await settled(a,'ok');assert.equal(stored.data.save['s10-1-6'],3)
  // Rooms use the account, without asking for a nickname.
  await a.evaluate(()=>{openLive(16)});await a.evaluate(()=>paint());await a.screenshot({path:'account-room-review.png'});await tap(a,'Utwórz pokój');await a.waitForFunction(()=>liveError==='GAME_UNKNOWN');assert.equal(await a.evaluate(()=>accountNick()),'Ola')
  await a.evaluate(()=>openAccount('settings'));await a.evaluate(()=>paint());await a.screenshot({path:'account-ok-review.png'});await tap(a,'Wyloguj');await a.click('.orbit-dialog button[type=submit]');await a.waitForFunction(()=>!accountToken());assert.equal((await all(a))[6],200)
  await browser.close();if(process.exitCode)process.exit(1);console.log('Account and sync OK')
})().catch(e=>{console.log('FAILED',(e.stack||e+'').slice(0,900));process.exit(1)})
