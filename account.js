// The multiplicatingkid.pl account in Orbita: signing in, playing in rooms as that player, and progress shared between devices.
// Progress travels as one document: PUT names the revision it is based on, and a conflict is merged again.
var syncMeta=(function(){try{return JSON.parse(localStorage.orbitaSync||'{}')||{}}catch(ignore){return {}}})()
var syncState='',syncBusy=false,syncChanged=true,syncLast=0,syncAsk=[],syncStarted=false,accountBack='home'
function storeSync(){try{localStorage.orbitaSync=JSON.stringify(syncMeta)}catch(ignore){}}
function accountData(){
  if(typeof kidSaved!='undefined')return kidSaved
  try{return JSON.parse(localStorage.orbitaKid||'{}')||{}}catch(ignore){return {}}
}
function accountToken(){return accountData().token||''}
function accountNick(){var q=accountData();return q.token&&q.user?q.user.displayName||q.user.username||'':''}

// ---- What is shared: stars, best results and times, achievements, play time and the worlds of the big games. ----
// Settings, the nickname, rounds in progress and rooms stay on the device.
var syncTimeKey=/^t.*s\d+-\d+-\d+$/,syncBestKey=/^(?!t).*s\d+-\d+-\d+$|^best21-/
var syncGames=[87,88,90,91,93,94,95,96,97,98,99]
function syncTaken(k,v){return typeof v=='number'&&isFinite(v)&&(syncTimeKey.test(k)||syncBestKey.test(k))}
function bigText(i){try{return localStorage.getItem('orbitaBig'+i)}catch(ignore){return null}}
// Called by bigSave.
function noteSave(i){(syncMeta.times=syncMeta.times||{})[i]=Date.now();storeSync();syncChanged=true}
function syncTime(i){return syncMeta.times&&syncMeta.times[i]||(bigText(i)&&bigText(i)!='null'?1:0)}
function localCopy(){
  var q={v:1,save:{},goals:save.goals||{},stats:save.stats||{},daily:save.daily||null,big:{}}
  for(var k in save)if(syncTaken(k,save[k]))q.save[k]=save[k]
  syncGames.forEach(function(i){var t=syncTime(i),s=t&&bigText(i);if(t)try{q.big[i]={t:t,v:JSON.parse(s||'null')}}catch(ignore){}})
  return q
}
// Joins two documents. Results: always the better one. Worlds: the one changed since the last time; when both were, the player decides.
function mergeCopies(mine,theirs,seen){
  var out=JSON.parse(JSON.stringify(mine)),ask=[],k,i
  theirs=theirs||{}
  for(k in theirs.save||{}){
    var v=theirs.save[k]
    if(!syncTaken(k,v))continue
    out.save[k]=out.save[k]===undefined?v:syncTimeKey.test(k)?M.min(out.save[k],v):M.max(out.save[k],v)
  }
  for(i in theirs.goals||{}){out.goals[i]=out.goals[i]||{};for(k in theirs.goals[i])if(theirs.goals[i][k])out.goals[i][k]=1}
  for(i in theirs.stats||{}){var a=out.stats[i]||[0,0],b=theirs.stats[i];if(b&&b.length==2)out.stats[i]=[M.max(a[0],+b[0]||0),M.max(a[1],+b[1]||0)]}
  if(theirs.daily&&(!out.daily||theirs.daily.day>out.daily.day))out.daily=theirs.daily
  for(i in theirs.big||{}){
    var far=theirs.big[i],near=out.big[i],known=seen[i]||0
    if(syncGames.indexOf(+i)<0||!far)continue
    if(!near||near.v===null&&near.t<far.t||near.t==known)out.big[i]=far
    else if(far.t!=known&&far.t!=near.t&&JSON.stringify(far.v)!=JSON.stringify(near.v)&&far.v!==null)ask.push({id:+i,near:near,far:far})
  }
  return {data:out,ask:ask}
}
function applyCopy(q){
  for(var k in q.save)if(syncTaken(k,q.save[k]))save[k]=q.save[k]
  save.goals=q.goals;save.stats=q.stats
  if(q.daily)save.daily=q.daily
  persist()
  syncMeta.times=syncMeta.times||{}
  for(var i in q.big){
    if(syncTime(i)==q.big[i].t&&syncMeta.times[i])continue
    try{localStorage.setItem('orbitaBig'+i,JSON.stringify(q.big[i].v))}catch(ignore){continue}
    syncMeta.times[i]=q.big[i].t
  }
  cardCache={}
  dirty=true
}
function sameCopy(a,b){
  // The order of keys may differ, so both are written in one order.
  function flat(v){if(!v||typeof v!='object')return JSON.stringify(v);if(Array.isArray(v))return '['+v.map(flat).join()+']';return '{'+Object.keys(v).sort().map(function(k){return k+':'+flat(v[k])}).join()+'}'}
  return flat(a)==flat(b)
}

// ---- Sending and receiving ----
function syncQuiet(){return mode!='play'&&mode!='pause'&&mode!='loading'&&!orbitaDialog}
function syncNow(byHand,again){
  if(!menuReady||!accountToken()||syncBusy&&!again||syncAsk.length)return
  if(!byHand&&!syncQuiet())return
  syncBusy=true
  syncLast=Date.now()
  var who=accountData().user&&accountData().user.id
  // Another account starts with an empty history, so nothing is replaced without asking.
  if(syncMeta.who!==who){syncMeta={who:who,times:syncMeta.times||{},seen:{}};storeSync()}
  function stop(state){syncBusy=false;syncState=state;dirty=true}
  function failed(e){stop(e.code=='NO_API'||e.code=='NOT_FOUND'?'none':e.code=='OFFLINE'?'offline':e.wait?'later':'error')}
  kidRequest('GET','/me/saves/orbita',null,function(e,a){
    if(e)return failed(e)
    if(!syncQuiet())return stop(syncState)
    var far=a.save&&a.save.data||null,q=mergeCopies(localCopy(),far,syncMeta.seen||{})
    if(q.ask.length){syncAsk=q.ask;stop('ask');if(byHand||mode=='account')return;return say('Zapisy gier się różnią. Otwórz Ustawienia, a potem Konto.')}
    applyCopy(q.data)
    function done(revision){
      syncMeta.seen={}
      for(var i in q.data.big)syncMeta.seen[i]=q.data.big[i].t
      syncMeta.revision=revision;syncMeta.at=Date.now();syncChanged=false
      storeSync()
      stop('ok')
    }
    if(far&&sameCopy(far,q.data))return done(a.save.revision)
    kidRequest('PUT','/me/saves/orbita',{baseRevision:a.save?a.save.revision:0,data:q.data,deviceName:deviceName()||'Orbita Arcade'},function(e,b){
      // Another device was faster: read again and join again.
      if(e&&e.code=='SAVE_CONFLICT'&&(again||0)<3)return syncNow(byHand,(again||0)+1)
      if(e)return failed(e)
      done(b.save?b.save.revision:b.revision)
    })
  })
}
// The answer to "which world stays?".
function syncChoose(far){
  var q=syncAsk.shift(),seen=syncMeta.seen=syncMeta.seen||{}
  if(far){
    try{localStorage.setItem('orbitaBig'+q.id,JSON.stringify(q.far.v))}catch(ignore){}
    syncMeta.times[q.id]=q.far.t
  }else{
    // The world of this device becomes the newest one.
    (syncMeta.times=syncMeta.times||{})[q.id]=Date.now()
  }
  seen[q.id]=q.far.t
  storeSync()
  if(!syncAsk.length)syncNow(true)
}
var goSync=go,persistSync=persist
go=function(m){var out=goSync.apply(this,arguments);if((m=='home'||m=='select')&&syncChanged&&Date.now()-syncLast>20000)setTimeout(function(){syncNow()},700);return out}
persist=function(){syncChanged=true;return persistSync.apply(this,arguments)}
function startSync(){
  syncNow()
  syncStarted=true
  setInterval(function(){if(syncChanged&&syncQuiet()&&Date.now()-syncLast>120000&&syncState!='none')syncNow()},15000)
}

// ---- The screen ----
function openAccount(back){accountBack=back||mode;if(menuReady)kidCheck();go('account')}
function leaveAccount(){if(accountBack=='room')openLive();else go(accountBack=='settings'?'settings':'home')}
function accountLogout(){
  if(live)liveCall('POST','/play/rooms/'+live.code+'/leave',{},function(){})
  closeLive()
  kidRequest('POST','/auth/logout',{},function(){})
  kidForget()
  syncAsk=[];syncState='';liveList=null
  dirty=true
}
function syncWhen(){var q=new Date(syncMeta.at),two=function(n){return (n<10?'0':'')+n};return q.getDate()+'.'+two(q.getMonth()+1)+', '+q.getHours()+':'+two(q.getMinutes())}
function worldSize(i,v){
  // A short description that helps to choose.
  try{
    if(i==90)return both('poziom ','level ')+v.party[0].lv+', '+v.gold+both(' monet',' coins')
    if(i==93)return v.pop+both(' mieszkańców',' people')
    if(i==94)return both('zarobek ','earned ')+R(v.earned)
    if(i==95)return both('tura ','turn ')+v.turn
    if(i==96)return both('zamówienia ','orders ')+v.order
    if(i==88)return v.cash+both(' kredytów',' credits')
    if(i==91)return both('najdalej piętro ','furthest floor ')+v.best
  }catch(ignore){}
  return ''
}
function paintAccount(){
  var W=cv.width,H=cv.height,w=M.min(700,W-48),x=(W-w)/2,y=portrait?120:96,h=portrait?70:58,user=accountNick()
  box(0,0,W,H,grad(0,H,'#182f49','#0d192d'))
  btn(20,20,170,56,both('‹  Wróć','‹  Back'),leaveAccount)
  txt(both('Konto','Account'),W/2+(portrait?70:0),48,38,gold)
  netSign(W-44,48,14,mint)
  if(!menuReady)return txt(both('Łączenie…','Connecting…'),W/2,y+60,24)
  if(!user){
    lineText(both('Zaloguj się kontem z multiplicatingkid.pl. Na każdym urządzeniu będziesz mieć te same gwiazdki, rekordy i światy w dużych grach.','Sign in with your multiplicatingkid.pl account. Every device will have the same stars, records and worlds of the big games.'),W/2,y+40,w,22,white)
    btn(x,y+100,w,h,both('Zaloguj się','Sign in'),function(){accountForm(kidLogin)},gold)
    btn(x,y+100+h+14,w,h,both('Załóż konto','Create an account'),function(){accountForm(kidRegister)},mint)
    lineText(kidNote&&kidState=='off'?tr(kidNote):both('Bez konta gra działa tak samo, a postępy zostają na tym urządzeniu.','Everything works without an account, and progress stays on this device.'),W/2,y+100+2*h+70,w,20,'#afc3dc')
    return
  }
  box(x,y,w,92,'#1f324d',18,gold)
  dot(x+50,y+46,30,mint);txt(user.charAt(0).toUpperCase(),x+50,y+48,30,navy)
  txt(user,x+98,y+32,28,white,'left',w-120);txt('multiplicatingkid.pl',x+98,y+66,18,'#afc3dc','left')
  y+=116
  if(syncAsk.length){
    var q=syncAsk[0]
    txt(names[q.id],W/2,y+18,32,gold,'center',w)
    lineText(both('Ten świat zmienił się tu i na innym urządzeniu. Który zostawić? Drugi zniknie.','This world changed here and on another device. Which one stays? The other will be gone.'),W/2,y+70,w,21,white)
    btn(x,y+124,w,h,both('Z tego urządzenia  ','From this device  ')+(worldSize(q.id,q.near.v)?'('+worldSize(q.id,q.near.v)+')':''),function(){syncChoose(false)},gold)
    btn(x,y+124+h+14,w,h,both('Z konta  ','From the account  ')+(worldSize(q.id,q.far.v)?'('+worldSize(q.id,q.far.v)+')':''),function(){syncChoose(true)},mint)
    return
  }
  var status=syncBusy?both('Synchronizuję…','Syncing…'):{ok:both('Postępy są zsynchronizowane.','Progress is synced.')+(syncMeta.at?'  '+syncWhen():''),none:both('Serwer nie ma jeszcze miejsca na zapisy. Synchronizacja włączy się sama, gdy się pojawi.','The server cannot keep saves yet. Syncing will start by itself when it can.'),offline:both('Brak połączenia z serwerem. Spróbuję później.','No connection to the server. It will try later.'),later:both('Za dużo prób. Spróbuję za chwilę.','Too many attempts. It will try in a moment.'),error:both('Nie udało się zsynchronizować. Spróbuję później.','Syncing failed. It will try later.')}[syncState]||both('Postępy jeszcze nie były synchronizowane.','Progress has not been synced yet.')
  lineText(status,W/2,y+22,w,22,syncState=='ok'||syncBusy?mint:white)
  y+=72
  btn(x,y,w,h,both('Synchronizuj teraz','Sync now'),function(){syncState='';syncNow(true)},gold)
  btn(x,y+h+14,w,h,both('Wyloguj','Sign out'),function(){askOrbita(both('Wylogować? Postępy zostaną na tym urządzeniu.','Sign out? Progress stays on this device.'),'yes',accountLogout)})
  lineText(both('W grach online inni widzą Cię jako „','In online games others see you as "')+user+both('”.','".')+both(' Ustawienia i rozpoczęte krótkie partie zostają na urządzeniu.',' Settings and short rounds in progress stay on the device.'),W/2,y+2*h+66,w,19,'#afc3dc')
}
// After signing in the progress is joined at once.
function accountForm(open){
  open()
  var wait=setInterval(function(){
    if(orbitaDialog)return
    clearInterval(wait)
    if(accountToken()){closeLive();liveList=null;syncState='';syncNow(true)}
  },300)
}
var paintBeforeAccount=paint
paint=function(){
  if(mode=='account'){transform(1,0,0,0);collect=false;side=[];buttons=[];dirty=syncBusy;paintAccount();placeSearch();return}
  paintBeforeAccount()
}
