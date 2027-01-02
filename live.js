// Online rooms for games: a code, players, and what each of them does, passed on by the /play part of the API.
// The server does not know the rules. Every device plays the same round and applies the same events in the same order.
var liveBase='https://multiplicatingkid.pl/api/v1',liveSocket='wss://multiplicatingkid.pl/api/v1/play/live'
var liveNames={1:'pong',15:'checkers',16:'ttt',18:'chess',23:'ludo',24:'football',33:'four',55:'ships',56:'reversi',58:'hockey',79:'pool',82:'boxes',83:'domino',87:'rally',89:'maze',92:'island',93:'city',94:'rail',95:'kingdoms',90:'chronicles',91:'deck',88:'pilot',96:'factory',97:'tanks',98:'draw',99:'ship'}
var liveSeats={ludo:[2,4],rally:[2,6],maze:[2,4],island:[2,4],city:[2,4],rail:[2,4],factory:[2,4],tanks:[2,4],draw:[3,8],ship:[2,4],kingdoms:[2,4],chronicles:[2,3],pilot:[2,4]}
// A choice made by the host: name, English name, how many.
var liveChoice={rally:['Tor','Track',8],maze:['Labirynt','Maze',20],island:['Etap','Stage',36],tanks:['Mapa','Map',6]}
var liveGoal={kingdoms:['Ostatnie królestwo albo najwięcej punktów po 60 turach. Można wrócić do gry później.','The last kingdom, or the most points after 60 turns. You can come back to the game later.'],deck:['Wybierz bohatera, dobierz 6 kart i pokonaj rywala w pojedynku.','Choose a hero, add 6 cards and beat the other player in a duel.'],chronicles:['Wspólna wyprawa przez pięć jaskiń. Każdy steruje swoim bohaterem.','A journey together through five caves. Everybody has an own hero.'],pilot:['Razem przeciwko ośmiu falom piratów.','Together against eight waves of pirates.'],rally:['Kto pierwszy na mecie?','Who finishes first?'],maze:['Kto pierwszy znajdzie wyjście?','Who finds the exit first?'],island:['Kto pierwszy dobiegnie do flagi?','Who reaches the flag first?'],city:['Kto pierwszy będzie mieć 120 mieszkańców?','Who reaches 120 people first?'],rail:['Kto pierwszy zarobi 3000 na przewozach?','Who earns 3000 from transport first?'],factory:['Kto pierwszy wykona 4 zamówienia?','Who completes 4 orders first?'],ship:['Gracie razem. Polecenia dla kolegi są na Twoim ekranie, więc mówcie do siebie!','You play together. Orders for your friend are on your screen, so talk to each other!'],draw:['Jedna osoba rysuje, pozostałe zgadują. Potrzeba co najmniej 3 osób.','One person draws, the others guess. At least 3 players.']}
// Everybody wins or loses together.
var liveTeams={ship:['Koniec lotu: sektor ','End of the flight: sector '],chronicles:['Koniec wyprawy, jaskinie: ','End of the journey, caves: '],pilot:['Koniec walki, pokonani piraci: ','The fight is over, pirates defeated: ']}
var liveRaces={rally:1,maze:1,island:1,city:1,rail:1,factory:1}
var live=null,liveList=null,liveBusy=false,liveError='',liveRound=false,liveQuiet=false,livePick={}
var liveMe=(function(){try{return JSON.parse(localStorage.orbitaLive||'{}')||{}}catch(ignore){return {}}})()
// A signed-in player plays under the name of the account, everybody else as a guest.
function liveToken(){return accountToken()||liveMe.token}
function dropToken(t){if(t&&t==accountToken()){if(typeof kidForget=='function')kidForget()}else if(t==liveMe.token){liveMe.token='';storeLive()}}
function both(pl,en){return english()?en:pl}
function storeLive(){try{localStorage.orbitaLive=JSON.stringify(liveMe)}catch(ignore){}}
function liveGame(name){for(var i in liveNames)if(liveNames[i]==name)return +i;return -1}
function liveCan(i){return !!liveNames[i]&&isPublic(i)}

// ---- Requests ----
function liveCall(method,path,data,done){
  var r=new XMLHttpRequest(),over=false,token=liveToken()
  function finish(error,answer){if(over)return;over=true;dirty=true;done(error,answer||{})}
  try{
    r.open(method=='GET'?'GET':'POST',liveBase+path,true)
    r.timeout=data&&data.wait?35000:15000
    r.setRequestHeader('Content-Type','application/json')
    if(english())r.setRequestHeader('Accept-Language','en')
    if(method!='GET'&&method!='POST')r.setRequestHeader('X-HTTP-Method-Override',method)
    if(token)r.setRequestHeader('Authorization','Bearer '+token)
    r.onload=function(){
      var q=null
      try{q=JSON.parse(r.responseText)}catch(ignore){}
      if(q&&q.ok)return finish(null,q)
      var e=q&&q.error||{}
      if(r.status==401)dropToken(token)
      finish({code:e.code||'HTTP_'+r.status,text:e.message||both('Serwer nie odpowiedział poprawnie.','The server did not answer correctly.')})
    }
    r.onerror=r.ontimeout=function(){finish({code:'OFFLINE',text:both('Brak połączenia z serwerem. Sprawdź internet.','No connection to the server. Check the internet.')})}
    r.send(method=='GET'?null:JSON.stringify(data||{}))
  }catch(ignore){finish({code:'OFFLINE',text:both('Brak połączenia z serwerem.','No connection to the server.')})}
}
function liveFail(e){liveBusy=false;liveError=e.text;dirty=true}
function askNick(done){
  askOrbita(both('Podaj swój pseudonim. Zobaczą go inni gracze, więc nie wpisuj nazwiska.','Choose a nickname. Other players will see it, so do not use your real surname.'),'nick',function(nick){
    nick=(nick||'').trim().slice(0,20)
    if(!nick)return
    liveError=''
    liveBusy=true
    dirty=true
    var change=liveMe.token
    liveCall(change?'PATCH':'POST','/play/guest',{nick:nick},function(e,q){
      if(e)return liveFail(e)
      liveBusy=false
      if(q.token){liveMe.token=q.token;liveMe.until=Date.parse(q.expiresAt)||0}
      liveMe.nick=q.player&&q.player.nick||nick
      storeLive()
      if(done)done()
    })
  })
}
function withPlayer(done){
  if(accountToken())return done()
  if(liveMe.token&&(!liveMe.until||liveMe.until-Date.now()>864e5))return done()
  if(!liveMe.nick)return askNick(done)
  liveMe.token=''
  liveCall('POST','/play/guest',{nick:liveMe.nick},function(e,q){
    if(e){if(/^NICK|TEXT/.test(e.code))liveMe.nick='';return liveFail(e)}
    liveMe.token=q.token;liveMe.until=Date.parse(q.expiresAt)||0
    storeLive()
    done()
  })
}

// ---- Entering and leaving ----
function openLive(i){
  liveError=''
  liveBusy=false
  if(i!==undefined){daily=0;id=i;rememberGame(i)}
  if(live&&live.room.game!=liveNames[id])closeLive()
  g={}
  go('room')
  liveList=null
  if(liveToken())liveCall('GET','/play/rooms',null,function(e,q){if(!e)liveList=(q.rooms||[]).filter(function(r){return liveCan(liveGame(r.game))&&r.status!='finished'})})
}
function liveOptions(name,round){
  var q={first:(round||0)%2}
  if(liveSeats[name]&&name!='ludo'&&name!='kingdoms'||name=='pong'||name=='hockey')q={}
  if(name=='chess'&&save.clockTime)q.clock={seconds:save.clockTime,increment:save.clockAdd||0}
  if(name=='checkers')q.rules=save.draughts||0
  if(liveChoice[name])q.level=livePick[name]||0
  return q
}
function createLive(){
  if(liveBusy)return
  liveError=''
  withPlayer(function(){
    var name=liveNames[id],s=liveSeats[name]||[2,2]
    liveBusy=true
    liveCall('POST','/play/rooms',{game:name,protocol:1,seats:limit(livePick[name+'n']||s[1],s[0],s[1]),options:liveOptions(name)},function(e,q){
      if(e)return liveFail(e)
      liveBusy=false
      enterLive(q.room)
    })
  })
}
function joinLive(code){
  if(liveBusy)return
  liveError=''
  code=(''+code).toUpperCase().replace(/[^A-Z0-9]/g,'')
  // Rooms of the old server have codes of eight signs.
  if(code.length==8&&inkGameNames[id])return openInkGame(inkGameNames[id],'join',code)
  withPlayer(function(){
    liveBusy=true
    liveCall('POST','/play/rooms/'+code+'/join',{protocol:1},function(e,q){
      // Somebody who already plays there may always come back.
      if(e&&(e.code=='ROOM_STARTED'||e.code=='ROOM_FULL'||e.code=='ROOM_FINISHED'))return liveCall('POST','/play/rooms/'+code+'/sync',{after:0,revision:0,wait:0},function(e2,a){
        if(e2||!a.room)return liveFail(e)
        entered(a)
      })
      if(e)return liveFail(e)
      entered(q)
    })
    function entered(q){
      liveBusy=false
      var i=liveGame(q.room.game)
      if(!liveCan(i))return liveFail({text:both('Tej gry nie ma w Twojej wersji aplikacji.','Your version of the app does not have this game.')})
      if(mode=='room')enterLive(q.room)
    }
  })
}
function askRoom(){askOrbita(both('Wpisz kod pokoju','Enter the room code'),'room',joinLive)}
function enterLive(room){
  closeLive()
  id=liveGame(room.game)
  live={code:room.code,room:room,after:room.roundSeq||0,queue:[],history:[],pending:[],sent:{},others:{},count:0,round:0,started:0,startAt:0,tries:0,heard:Date.now(),tag:(Date.now()%1e7).toString(36)+rand(999)}
  gotRoom(room)
  liveConnect()
  go('room')
}
function closeLive(){
  if(!live)return
  var q=live
  live=null
  q.closed=true
  if(q.ws)try{q.ws.close()}catch(ignore){}
}
function leaveLive(){
  var q=live
  if(!q)return
  function out(){liveCall('POST','/play/rooms/'+q.code+'/leave',{},function(){});closeLive();g={};openLive(id)}
  if(q.room.status=='playing')askOrbita(both('Wyjść z pokoju? Trwająca gra będzie przegrana.','Leave the room? You will lose the current game.'),'confirm',out);else out()
}
function liveDo(what,data,done){
  var q=live
  if(!q||liveBusy)return
  liveBusy=true
  liveError=''
  liveCall(what=='PATCH'?'PATCH':'POST','/play/rooms/'+q.code+(what=='PATCH'?'':'/'+what),data||{},function(e,a){
    liveBusy=false
    if(live!==q)return
    if(e)return liveFail(e)
    if(a.room)gotRoom(a.room)
    if(done)done()
  })
}

// ---- The connection ----
function liveConnect(){
  var q=live,ws
  if(!q||q.closed||q.ws)return
  if(typeof WebSocket=='undefined'||q.tries>2)return livePoll()
  try{ws=new WebSocket(liveSocket)}catch(ignore){q.tries=9;return livePoll()}
  q.ws=ws
  q.open=false
  q.heard=Date.now()
  ws.onopen=function(){if(q.ws===ws)ws.send(JSON.stringify({auth:q.token=liveToken(),code:q.code,after:q.after,revision:0}))}
  ws.onmessage=function(e){
    if(q.closed||q.ws!==ws)return
    var data=null
    try{data=JSON.parse(e.data)}catch(ignore){}
    if(!data)return
    if(!q.open){q.open=true;q.tries=0;resend(q)}
    liveHear(q,data)
  }
  ws.onclose=function(e){
    if(q.ws!==ws)return
    q.ws=null
    q.open=false
    if(q.closed)return
    if(e.code==4401){dropToken(q.token);return liveLost(both('Zaloguj się ponownie: wejdź do pokoju jeszcze raz.','Please enter the room again.'))}
    if(e.code==4403)return liveLost(both('Nie jesteś już w tym pokoju.','You are no longer in this room.'))
    if(e.code==4404)return liveLost(both('Tego pokoju już nie ma.','This room no longer exists.'))
    if(e.code==4409)return liveLost(both('Ten pokój jest otwarty na innym urządzeniu.','This room is open on another device.'))
    q.tries++
    setTimeout(function(){if(live===q)liveConnect()},e.code==1012?300:M.min(6000,500*q.tries))
  }
}
function liveLost(text){closeLive();g={};if(mode=='play'||mode=='pause'||mode=='room'||mode=='loading')go('room');liveError=text;dirty=true}
// Without a WebSocket the same messages travel in ordinary requests that wait for news.
function livePoll(){
  var q=live
  if(!q||q.polling)return
  q.polling=true
  resend(q)
  ;(function ask(){
    if(live!==q)return
    liveCall('POST','/play/rooms/'+q.code+'/sync',{after:q.after,revision:q.heardRoom?q.room.revision:0,wait:q.more?0:25000},function(e,a){
      if(live!==q)return
      if(e){
        if(e.code=='NOT_IN_ROOM'||e.code=='ROOM_NOT_FOUND'||e.code=='TOKEN_INVALID')return liveLost(e.text)
        return setTimeout(ask,2000)
      }
      q.heardRoom=true
      liveHear(q,a)
      q.more=a.more
      ask()
    })
  })()
}
function resend(q){if(q.pending.length)livePush(q,q.pending.slice(0,20))}
function livePush(q,events){
  var body={after:q.after,revision:q.room.revision,events:events.map(function(e){var out={cid:e.cid,type:e.type,data:e.data};if(e.next!==undefined)out.next=e.next;return out})}
  q.pushed=Date.now()
  if(q.open)return q.ws.send(JSON.stringify(body))
  if(!q.polling)return
  body.wait=0
  liveCall('POST','/play/rooms/'+q.code+'/sync',body,function(e,a){if(!e&&live===q)liveHear(q,a)})
}
function liveHear(q,a){
  q.heard=Date.now()
  if(a.ok===false){if(a.error)liveError=a.error.message||'';dirty=true;return}
  Object.keys(a.accepted||{}).forEach(function(cid){q.pending=q.pending.filter(function(e){return e.cid!=cid})})
  if(a.room)gotRoom(a.room)
  if(a.reset)q.after=M.max(q.after,a.seq||0)
  ;(a.events||[]).forEach(function(e){
    if(e.seq<=q.after)return
    q.after=e.seq
    if(e.hidden||e.seq<=q.room.roundSeq)return
    var wrap=e.type!='roll'&&e.data&&e.data.c,own=e.from==q.room.me
    var item={type:e.type,data:wrap?e.data.d:e.data,from:e.from,own:own}
    // The finish of a race counts at once, also for those who already wait in the room.
    if(e.type=='done'&&liveRaces[q.room.game]){
      q.scores[e.from]=item.data.v
      q.first=q.first||Date.now()
      if(!own)say(nickOf(q.room,e.from)+both(': meta!',' has finished!'))
      else if(g.net&&!g.net.over){g.net.over=true;if(mode=='play'||mode=='pause')go('room')}
      return
    }
    q.history.push(item)
    if(own&&wrap&&q.sent[wrap]){delete q.sent[wrap];return}
    q.queue.push(item)
  })
  if(a.turn!==undefined&&a.turn!==null)q.room.turn=a.turn
  if(a.clock){q.room.clock=a.clock;q.clockAt=Date.now()}
  Object.keys(a.live||{}).forEach(function(p){if(p!=q.room.me)q.others[p]={at:Date.now(),data:a.live[p].data}})
  // Too many messages at once: they stay in the list and go again a moment later.
  var bad=Object.keys(a.rejected||{}).filter(function(k){return a.rejected[k]!='RATE_LIMITED'})
  if(bad.length)q.refused=a.rejected
  if(bad.length){
    q.pending=q.pending.filter(function(e){return bad.indexOf(e.cid)<0})
    // What this device showed did not happen: play the round again from the server's list.
    if(q.room.status=='playing'&&bad.some(function(k){return a.rejected[k]!='ROOM_FINISHED'})){q.sent={};q.started=0;if(mode=='play'||mode=='pause')go('room')}
  }
  if(a.more&&q.open)q.ws.send(JSON.stringify({after:q.after}))
  wake()
  dirty=true
}
function gotRoom(room){
  var q=live
  if(room.revision<q.room.revision)return
  q.room=room
  q.clockAt=Date.now()
  if(room.round!=q.round){
    q.round=room.round
    q.history=q.history.slice(q.history.length);q.queue=[];q.others={};q.sent={};q.pending=[]
    q.started=0;q.scores={};q.first=0;q.ended=0
    q.after=M.max(q.after,room.roundSeq||0)
  }
  if(room.status=='playing'&&!q.startAt)q.startAt=Date.now()+(room.startsInMs||0)
  if(room.status!='playing')q.startAt=0
  if(room.status=='finished'&&!q.ended)q.ended=Date.now()
  dirty=true
}
// A steady pulse: starts rounds, repeats lost messages, notices a dead connection and ends races.
setInterval(function(){
  var q=live,now=Date.now()
  if(!q)return
  if(q.pending.length&&now-(q.pushed||0)>4000)resend(q)
  if(q.open){
    if(now-(q.pinged||0)>12000){q.pinged=now;q.ws.send('{}')}
    if(now-q.heard>30000){var ws=q.ws;q.ws=null;q.open=false;try{ws.close()}catch(ignore){}liveConnect()}
  }else if(q.ws&&now-q.heard>9000){ws=q.ws;q.ws=null;q.tries++;try{ws.close()}catch(ignore){}liveConnect()}
  if(q.room.status=='playing'){
    if(mode=='room')dirty=true
    if(q.started!=q.room.round&&q.scores[q.room.me]===undefined&&now>=q.startAt&&mode=='room'&&!orbitaDialog)startLive()
    // The server keeps a room open when the others leave, so the last player closes the round.
    var left=q.room.players.filter(function(p){return !p.resigned})
    if(liveHost()&&left.length==1&&now>q.startAt+1500)postResults([{playerId:left[0].playerId,place:1,score:null}])
    else if(liveHost()&&liveRaces[q.room.game]&&q.first){
      var all=q.room.players.every(function(p){return q.scores[p.playerId]!==undefined||p.resigned})
      if(all||now-q.first>(q.room.game=='rally'||q.room.game=='maze'||q.room.game=='island'?40000:2500))liveResults()
    }
  }
  if(q.ended&&g.net&&(mode=='play'||mode=='pause')&&(now-q.ended>3500||!q.queue.length&&(!g.netReady||g.netReady()))){sound(livePlace()==1?'win':'lose');go('room')}
},250)
function liveHost(){return !!live&&live.room.host==live.room.me}
function livePlace(){var r=live&&live.room.results||[];for(var i=0;i<r.length;i++)if(r[i].playerId==live.room.me)return r[i].place;return 0}
function postResults(list,tries){
  var q=live
  if(!q||q.posting==q.round)return
  // The last move has to arrive first.
  if(q.pending.length&&(tries||0)<20)return setTimeout(function(){if(live===q&&q.room.status=='playing')postResults(list,(tries||0)+1)},200)
  q.posting=q.round
  // Players who have left are not in the results, and those who stayed are counted from the first place.
  list=list.filter(function(z){return q.room.players.some(function(p){return p.playerId==z.playerId})})
  list=list.map(function(z){return {playerId:z.playerId,place:1+list.filter(function(w){return w.place<z.place}).length,score:z.score}})
  liveCall('POST','/play/rooms/'+q.code+'/finish',{results:list},function(e,a){
    if(live!==q)return
    if(e&&e.code!='ROOM_FINISHED'){q.posting=0;return setTimeout(function(){if(live===q&&q.room.status=='playing')postResults(list)},1500)}
    if(a.room)gotRoom(a.room)
  })
}
function liveResults(){
  var q=live,less=q.room.game=='rally'||q.room.game=='maze'||q.room.game=='island'||q.room.game=='city'||q.room.game=='rail'||q.room.game=='factory'
  var list=q.room.players.map(function(p){return {id:p.playerId,v:q.scores[p.playerId]}})
  list.sort(function(a,b){if(a.v===undefined||b.v===undefined)return (a.v===undefined)-(b.v===undefined);return less?a.v-b.v:b.v-a.v})
  postResults(list.map(function(p,i){return {playerId:p.id,place:i+1,score:p.v===undefined?null:R(p.v)}}))
}

// ---- A round on this device ----
function startLive(){
  var q=live,name=q.room.game,o=q.room.options||{},k=o.level||0
  q.started=q.room.round
  q.queue=q.history.slice()
  q.sent={}
  id=liveGame(name)
  daily=0
  disableHacket()
  D=levelPacks(id).indexOf(1)>=0?1:levelPacks(id)[0]
  L=0
  if(name=='maze'){D=F(k/10);L=k%10}
  if(name=='island'){D=F(k/9);L=k%9}
  // The order of players must not change when somebody leaves.
  var mark=q.code+':'+q.room.round,order
  if(liveMe.mark==mark)order=liveMe.order
  else{
    order=q.room.players.slice().sort(function(a,b){return a.seat-b.seat}).map(function(p){return [p.playerId,p.nick,p.seat]})
    if(o.first!==undefined)while(order[0][2]!=o.first&&order.some(function(p){return p[2]==o.first}))order.push(order.shift())
    liveMe.mark=mark;liveMe.order=order
    storeLive()
  }
  liveRound=true
  q.mine=null
  loadRound(false)
}
// Called by startRound before the game is built.
function liveAttach(o){
  var q=live,order=liveMe.order,me=0
  order.forEach(function(p,i){if(p[0]==q.room.me)me=i})
  seed=q.room.seed%2000000000||77
  o.online=true
  o.local=!liveSeats[q.room.game]&&q.room.game!='ships'&&q.room.game!='deck'||q.room.game=='ludo'
  o.stageText='Online'
  o.footer=both('Grasz online. Przerwa nie zatrzymuje gry u innych.','You are playing online. Pausing does not stop the others.')
  var net=o.net={side:me,count:order.length,names:order.map(function(p){return p[1]}),seed:seed,options:q.room.options||{},busy:false,got:{},
    mine:function(){return !o.netTurn||o.netTurn()===me},
    queued:function(){return live===q&&q.queue.length>0},
    host:function(){return live===q&&liveHost()},
    stays:function(i){return live===q&&q.room.players.some(function(p){return p.playerId==order[i][0]&&!p.resigned})},
    turnNow:function(){for(var i=0;live===q&&i<order.length;i++)if(order[i][2]===q.room.turn)return i;return -1},
    here:function(i){return live===q&&q.room.players.some(function(p){return p.playerId==order[i][0]&&!p.resigned&&(p.online||Date.now()-q.startAt<15000)})},
    // echo: the event counts only when it comes back from the server, in the same place for everyone.
    send:function(type,data,echo,next){
      if(live!==q||q.room.status!='playing')return
      var cid=q.tag+'-'+(++q.count),e={cid:cid,type:type,data:type=='roll'?data:{c:cid,d:data},next:next}
      if(!echo)q.sent[cid]=1
      q.pending.push(e)
      livePush(q,[e])
    },
    // A move made here. The same function runs for moves of others, and then it sends nothing.
    done:function(data,next){if(!net.busy)net.send('move',data,false,order[next][2])},
    live:function(data){
      var now=Date.now()
      if(live!==q||now-(q.lived||0)<(q.open?62:260))return
      q.lived=now
      if(q.open)q.ws.send(JSON.stringify({live:data}))
      else if(q.polling)liveCall('POST','/play/rooms/'+q.code+'/sync',{after:q.after,revision:q.room.revision,wait:0,live:data},function(e,a){if(!e&&live===q)liveHear(q,a)})
    },
    other:function(i){var p=live===q&&q.others[order[i][0]];return p||null},
    // The end of a race for this player.
    finish:function(v){if(!net.over){net.over=true;v=R((Date.now()-q.startAt)/100);net.send('done',{v:v},true);setTimeout(function(){if(live===q&&g===o&&mode=='play')go('room')},1300)}},
    places:function(list){if(net.over)return;net.over=true;if(net.host())postResults(list.map(function(p,i){return {playerId:order[i][0],place:p[0],score:p[1]===undefined?null:p[1]}}))}
  }
  net.over=false
}
// Called after the game is built: events come in before every step, and only the right player may touch the board.
function liveWire(o){
  var q=live,step=o.step,input=o.input,draw=o.draw,net=o.net,order=liveMe.order
  function apply(e){
    var i=-1
    order.forEach(function(p,k){if(p[0]==e.from)i=k})
    if(i<0)return
    net.busy=true
    try{
      if(e.type=='move'){if(o.netMove)o.netMove(e.data,i,e.own)}
      else if(o.netEvent)o.netEvent(e.type,e.data,i,e.own)
    }finally{net.busy=false}
  }
  o.step=function(){
    if(live!==q)return
    // After coming back the whole round runs quickly to the present moment.
    var fast=q.queue.length>3,guard=0
    liveQuiet=fast
    while(q.queue.length&&guard++<6000&&mode=='play'&&g===o){
      if(!o.netReady||o.netReady()){apply(q.queue.shift());dirty=true}
      else if(fast)step.call(o)
      else break
    }
    liveQuiet=false
    if(mode=='play'&&g===o)step.call(o)
    if(q.room.clock&&tick%6==0)dirty=true
  }
  o.input=function(t,x,y,a,k){if(t<2&&!net.mine()&&!(o.netFree&&o.netFree()))return;input.call(o,t,x,y,a,k)}
  o.draw=function(){
    draw.call(o)
    if(o.netTurn&&o.netTurn()!==null&&!(o.netFree&&o.netFree()))o.info=net.mine()?both('Twój ruch','Your move'):both('Gra: ','Playing: ')+(net.names[o.netTurn()]||'')
    var k=q.room.clock
    if(k){
      var gone=k.running===null||q.room.status!='playing'?0:Date.now()-q.clockAt,left=order.map(function(p){return M.max(0,(k.remainingMs[p[2]]-(k.running==p[2]?gone:0))/1000)}),on=-1
      order.forEach(function(p,i){if(p[2]==k.running)on=i})
      drawClocks(left,on,net.side)
    }
  }
  // Somebody proposes a draw.
  o.netTalk=function(){var d=q.room.draw||[];return d.length&&d.indexOf(q.room.me)<0}
}
var endAlone=end,sayAlone=say,soundAlone=sound,goAlone=go
end=function(won){
  if(!g.net)return endAlone.apply(null,arguments)
  if(mode!='play'||g.net.over)return
  if(g.netFail&&!won)return g.netFail()
  if(liveRaces[live&&live.room.game])return g.net.finish(tick)
  // The winner is a place in the order of players, -1 for a draw.
  var w=g.winner===undefined?won?0:1:g.winner
  g.net.places(g.net.names.map(function(n,i){return [w<0||i==w?1:2]}))
  sound(w==g.net.side?'win':w<0?'point':'lose')
  say(w<0?both('Remis!','A draw!'):w==g.net.side?both('Wygrywasz!','You win!'):both('Wygrywa ','The winner is ')+g.net.names[w])
}
say=function(){if(!liveQuiet)sayAlone.apply(null,arguments)}
sound=function(){if(!liveQuiet)soundAlone.apply(null,arguments)}
go=function(m){if(m=='select'&&g&&g.net)m='room';return goAlone.call(this,m)}
// Online rounds never touch the saved worlds of the player.
function liveSaves(){
  if(liveSaves.done||typeof bigLoad!='function')return
  liveSaves.done=true
  var load=bigLoad,store=bigSave
  bigLoad=function(i){return g.net?null:load(i)}
  bigSave=function(i,data){if(!g.net)store(i,data)}
}

// ---- The room screen ----
function liveMode(){return live&&live.room.status}
function liveTitle(w,x,y){
  badge(id,x+52,y+46,90)
  txt(names[id],x+112,y+30,34,gold,'left',w-130)
  txt(both('Gra online','Online game'),x+112,y+70,21,mint,'left',w-130)
  netSign(x+w-22,y+30,12,mint)
}
function paintRoom(){
  var W=cv.width,H=cv.height,w=M.min(700,W-48),x=(W-w)/2,y=portrait?104:84,tall=portrait,q=live,big=tall?66:54
  box(0,0,W,H,grad(0,H,'#182f49','#0d192d'))
  btn(20,20,170,56,both('‹  Wróć','‹  Back'),function(){g={};choose(id)})
  btn(W-270,20,250,56,(accountNick()?'':both('Ja: ','Me: '))+(accountNick()||liveMe.nick||'?'),function(){if(live)return;if(accountNick())openAccount('room');else askNick()})
  liveTitle(w,x,y)
  y+=112
  if(!q)return paintDoor(x,y,w,big,tall,H)
  var r=q.room,me=q.room.me,host=liveHost(),mine=r.players.filter(function(p){return p.playerId==me})[0]||{}
  if(r.status=='lobby'){
    box(x,y,w,tall?136:112,'#0f1d33',20,gold)
    txt(both('Podaj ten kod drugiej osobie','Give this code to the others'),W/2,y+26,21,white,'center',w-30)
    txt(r.code.split('').join(' '),W/2,y+(tall?88:74),tall?58:46,gold,'center',w-30)
    y+=tall?150:122
  }else if(r.status=='finished'){
    var top=livePlace(),draws=r.results&&r.results.every(function(z){return z.place==1}),team=liveTeams[r.game]
    var text=team&&r.results?both(team[0],team[1])+(r.game=='pilot'?r.results.reduce(function(n,z){return n+(z.score||0)},0):(r.results[0]||{}).score||0):!r.results?both('Koniec gry','Game over'):draws?both('Remis!','A draw!'):top==1?both('Wygrywasz!','You win!'):both('Wygrywa ','The winner is ')+nickOf(r,(r.results.filter(function(z){return z.place==1})[0]||{}).playerId)
    txt(text,W/2,y+24,tall?44:36,top==1?gold:white,'center',w)
    txt({time:both('Koniec czasu','Time is up'),resign:both('Poddana partia','Resigned'),draw:both('Uzgodniony remis','Draw agreed')}[r.reason]||'',W/2,y+62,20,mint)
    y+=84
  }else{
    var left=M.ceil((q.startAt-Date.now())/1000)
    txt(left>0?both('Start za ','Starting in ')+left+'…':both('Gra trwa','The game is on'),W/2,y+24,tall?42:34,gold)
    y+=64
  }
  var h=M.min(tall?64:46,(H-y-(tall?250:190))/M.max(2,r.players.length)),results=r.results||[]
  var list=r.players.slice()
  if(results.length)list.sort(function(a,b){return place(a)-place(b)})
  function place(p){for(var i=0;i<results.length;i++)if(results[i].playerId==p.playerId)return results[i].place;return 99}
  list.forEach(function(p){
    box(x,y,w,h-7,p.playerId==me?'#274a63':'#1f324d',12,'rgba(255,255,255,.16)')
    dot(x+24,y+(h-7)/2,7,p.online?mint:'#6f7f95')
    txt(p.nick+(p.playerId==r.host?both('  (gospodarz)','  (host)'):''),x+44,y+(h-7)/2,M.min(24,h*.45),white,'left',w*.6)
    var note=r.status=='lobby'?p.ready?both('gotowe','ready'):both('czeka','waiting'):p.resigned?both('poza grą','out'):''
    if(r.status=='finished'&&place(p)<99)note=team?r.game=='pilot'?both('piraci: ','pirates: ')+((results.filter(function(z){return z.playerId==p.playerId})[0]||{}).score||0):'':place(p)+both('. miejsce','. place')
    if(r.status=='playing'&&liveRaces[r.game]){var z=p.playerId==me?q.mine:q.others[p.playerId]&&q.others[p.playerId].data;note=q.scores[p.playerId]!==undefined?both('meta','finished'):z&&z.p!==undefined?R(z.p)+'%':''}
    txt(note,x+w-(host&&r.status=='lobby'&&p.playerId!=me?66:18),y+(h-7)/2,M.min(20,h*.4),p.ready||r.status!='lobby'?mint:'#afc3dc','right',w*.34)
    if(host&&r.status=='lobby'&&p.playerId!=me)btn(x+w-52,y+4,46,h-15,'✕',function(){liveDo('kick',{playerId:p.playerId})})
    y+=h
  })
  y+=6
  if(r.status=='lobby')for(var n=r.players.length;n<r.seats&&y+h<H-(tall?236:176);n++){box(x,y-6,w,h-7,'rgba(255,255,255,.04)',12,'rgba(255,255,255,.1)');txt(both('wolne miejsce','free seat'),W/2,y-6+(h-7)/2,M.min(19,h*.4),'#7f93ae');y+=h}
  var Y=H-(tall?232:174),goal=liveGoal[r.game],s=liveSeats[r.game]||[2,2]
  var status=liveError||(!q.open&&!q.polling?both('Łączenie…','Connecting…'):'')||(r.status=='lobby'?r.players.length<s[0]?both('Czekam na graczy: potrzeba ','Waiting for players: need ')+s[0]:host?r.players.every(function(p){return p.ready})?both('Wszyscy gotowi!','Everybody is ready!'):both('Czekam, aż wszyscy będą gotowi.','Waiting until everybody is ready.'):mine.ready?both('Czekam na start gospodarza.','Waiting for the host to start.'):both('Dotknij „Gotowe”.','Tap "Ready".'):r.status=='finished'&&!host?both('Rewanż zaczyna gospodarz.','The host starts a rematch.'):r.status=='playing'&&(r.draw||[]).length?r.draw.indexOf(me)<0?both('Rywal proponuje remis.','Your opponent offers a draw.'):both('Remis zaproponowany.','Draw offered.'):'')
  lineText(status||(goal?both(goal[0],goal[1]):''),W/2,Y-26,w,20,liveError?'#ffb3ab':'#c9d6ea')
  if(r.status=='lobby'){
    if(host)btn(x,Y,w,big,'START',function(){if(r.players.length<s[0])return liveError=both('Potrzeba więcej graczy.','More players are needed.');liveDo('start')},r.players.length>=s[0]&&r.players.every(function(p){return p.ready})?gold:null)
    else btn(x,Y,w,big,mine.ready?both('Jeszcze nie','Not yet'):both('Gotowe','Ready'),function(){liveDo('ready',{ready:!mine.ready})},mine.ready?null:gold)
  }else if(r.status=='finished'){
    var data=g.net&&g.review&&save.lab&&lab('online')?g.review():null
    if(host)btn(x,Y,data?w/2-6:w,big,both('Rewanż','Rematch'),function(){
      liveDo('rematch',{},function(){var z=live.room.options||{};if(z.first!==undefined){var o2={};for(var k in z)o2[k]=z[k];o2.first=(live.room.round-1)%2;liveDo('PATCH',{options:o2})}})
    },gold)
    else if(!data)btn(x,Y,w,big,both('Czekam na rewanż','Waiting for a rematch'),function(){})
    if(data)btn(host?x+w/2+6:x,Y,host?w/2-6:w,big,'Analiza partii',function(){openReview(data)},mint)
  }else{
    var duel=!liveSeats[r.game]
    btn(x,Y,duel?w/2-6:w,big,both('Wróć do gry','Back to the game'),function(){if(g.net&&q.started==r.round&&!g.net.over)go('play');else if(q.scores[me]===undefined&&Date.now()>=q.startAt)startLive()},q.scores&&q.scores[me]!==undefined?null:gold)
    if(duel)btn(x+w/2+6,Y,w/2-6,big,(r.draw||[]).length&&r.draw.indexOf(me)<0?both('Przyjmij remis','Accept the draw'):both('Zaproponuj remis','Offer a draw'),function(){liveDo('draw')})
  }
  btn(x,Y+big+12,w,big-6,r.status=='playing'?both('Poddaj się i wyjdź','Resign and leave'):both('Wyjdź z pokoju','Leave the room'),leaveLive)
  if(tall&&r.status!='playing')btn(x,Y+2*big+20,w,big-14,both('Zgłoś gracza','Report a player'),reportLive)
  else if(!tall&&r.status!='playing')btn(16,H-62,134,42,both('Zgłoś','Report'),reportLive)
}
function nickOf(r,p){for(var i=0;i<r.players.length;i++)if(r.players[i].playerId==p)return r.players[i].nick;return '?'}
function lineText(s,x,y,w,size,color){
  c.font='bold '+size+'px "Avenir Next",Arial,"DejaVu Sans",sans-serif'
  if(c.measureText(s).width<=w)return txt(s,x,y,size,color,'center',w)
  var a=s.split(' '),b=''
  while(a.length&&c.measureText(b+a[0]).width<w*.96)b+=a.shift()+' '
  txt(b,x,y-size*.62,size,color,'center',w);txt(a.join(' '),x,y+size*.62,size,color,'center',w)
}
function reportLive(){
  var r=live.room,other=r.players.filter(function(p){return p.playerId!=r.me})[0]
  if(!other)return liveError=both('W pokoju nie ma innych graczy.','There are no other players in the room.')
  askOrbita(both('Zgłosić gracza „','Report the player "')+other.nick+both('” i zablokować go? Nie spotkacie się już w pokojach.','" and block them? You will not meet in rooms again.'),'yes',function(){
    liveCall('POST','/play/rooms/'+r.code+'/report',{playerId:other.playerId,reason:'nick'},function(){})
    liveCall('POST','/play/block',{code:r.code,playerId:other.playerId},function(e){liveError=e?e.text:both('Gracz zgłoszony i zablokowany.','The player has been reported and blocked.')})
  })
}
// The screen before a room: make one, join with a code, or come back.
function paintDoor(x,y,w,big,tall,H){
  var name=liveNames[id],goal=liveGoal[name],s=liveSeats[name],W=cv.width
  if(goal){lineText(both(goal[0],goal[1]),W/2,y+14,w,21,white);y+=tall?62:52}
  function stepper(label,n,low,high,set){
    btn(x,y,72,big-8,'−',function(){set(n>low?n-1:high)});box(x+80,y,w-160,big-8,'#1f324d',14);txt(label,W/2,y+(big-8)/2,24,white,'center',w-180);btn(x+w-72,y,72,big-8,'+',function(){set(n<high?n+1:low)})
    y+=big+4
  }
  if(s){var n=limit(livePick[name+'n']||s[1],s[0],s[1]);stepper(both('Liczba miejsc: ','Seats: ')+n,n,s[0],s[1],function(v){livePick[name+'n']=v})}
  var k=liveChoice[name]
  if(k){var v=livePick[name]||0;stepper(both(k[0],k[1])+' '+(v+1)+' / '+k[2],v,0,k[2]-1,function(z){livePick[name]=z})}
  if(name=='chess'){clockSetup(x,y,w,big-8);y+=big+4}
  if(name=='checkers'){rulesButton(x,y,w,big-8);y+=big+4}
  btn(x,y,w,big+6,both('Utwórz pokój','Create a room'),createLive,gold);y+=big+18
  btn(x,y,w,big+6,both('Dołącz kodem','Join with a code'),askRoom,mint);y+=big+22
  if(!accountNick()){btn(x,y,w,big-8,both('Zaloguj się kontem multiplicatingkid.pl','Sign in to multiplicatingkid.pl'),function(){openAccount('room')});y+=big+4}
  var old=inkGameNames[id]&&readInkRoom(inkGameNames[id])
  if(old){btn(x,y,w,big-8,both('Dokończ partię na starym serwerze','Finish the game on the old server'),function(){openInkGame(inkGameNames[id],'resume')});y+=big+4}
  if(liveBusy||liveError){lineText(liveError||both('Łączenie…','Connecting…'),W/2,y+10,w,21,liveError?'#ffb3ab':mint);y+=52}
  var rooms=liveList||[]
  if(rooms.length&&y<H-90){
    txt(both('Twoje pokoje','Your rooms'),x,y+10,22,gold,'left');y+=34
    rooms.slice(0,F((H-y-12)/60)).forEach(function(r){
      box(x,y,w,52,r.changed?'#2c5a4a':'#1f324d',14,'rgba(255,255,255,.18)')
      badge(liveGame(r.game),x+32,y+26,40)
      txt(names[liveGame(r.game)],x+64,y+26,21,white,'left',w*.36)
      txt(r.players.filter(function(p){return p.playerId!=r.me}).map(function(p){return p.nick}).join(', ')||r.code,x+w*.5,y+26,18,'#c9d6ea','left',w*.26)
      txt(r.status=='playing'?r.turn!==null&&r.players.some(function(p){return p.playerId==r.me&&p.seat==r.turn})?both('Twój ruch','Your move'):both('w grze','playing'):both('poczekalnia','lobby'),x+w-16,y+26,18,mint,'right',w*.22)
      hit(x,y,w,52,function(){joinLive(r.code)})
      y+=60
    })
  }
}
// "Online" on the screen of a game.
function liveButton(){
  if(!liveCan(id)||boardModes[id]||id==18)return
  function open(){openLive(id)}
  if(portrait)btn(520,90,222,59,'Online',open,mint);else btn(goalLists[id]?600:805,23,190,55,'Online',open,mint)
}
var paintLive=paint
paint=function(){
  if(mode=='room'){transform(1,0,0,0);collect=false;side=[];buttons=[];dirty=false;paintRoom();placeSearch();return}
  paintLive()
  if(mode=='select'&&inkModeFor!=id){transform(1,0,0,0);liveButton()}
}
