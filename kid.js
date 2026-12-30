// MultiplicatingKid over the internet: account, games counted by the server, rooms and tables (API v1 of multiplicatingkid.pl).
// The application sends answers only, never a score.
var kidBase='https://multiplicatingkid.pl/api/v1'
var kidState='unknown',kidChecked=0,kidBusy=false,kidNote='',kidSending=false
var kidSaved=(function(){try{return JSON.parse(localStorage.orbitaKid||'{}')||{}}catch(ignore){return {}}})()
function kidStore(){try{localStorage.orbitaKid=JSON.stringify(kidSaved)}catch(ignore){}}
function kidLogged(){return !!kidSaved.token}
function kidForget(){delete kidSaved.token;delete kidSaved.user;delete kidSaved.expires;delete kidSaved.room;kidStore()}

// done(error,data,status); error is {code,message,wait}. Status 0 means that there was no answer.
function kidRequest(method,path,body,done){
  var request=new XMLHttpRequest(),finished=false,token=kidSaved.token
  function finish(error,data,status){
    if(finished)return
    finished=true
    dirty=true
    if(status==401&&token&&token==kidSaved.token&&error.code!='BAD_CREDENTIALS')kidForget()
    done(error,data,status)
  }
  try{
    request.open(method=='GET'?'GET':'POST',kidBase+path,true)
    request.timeout=12000
    if(token)request.setRequestHeader('Authorization','Bearer '+token)
    if(method!='GET'&&method!='POST')request.setRequestHeader('X-HTTP-Method-Override',method)
    if(method!='GET')request.setRequestHeader('Content-Type','application/json')
    request.onload=function(){
      var data=null,s=request.status
      if(s==304)return finish(null,null,304)
      try{data=JSON.parse(request.responseText)}catch(ignore){}
      if(s>=200&&s<300&&(s==204||data&&data.ok))return finish(null,data||{},s)
      var e=data&&data.error||{}
      finish({code:e.code||(s==404?'NO_API':'SERVER_ERROR'),message:e.message||(s==404?'Serwer gry nie ma jeszcze włączonej gry online.':'Serwer gry nie odpowiedział poprawnie.'),wait:+e.retryAfter||0},null,s)
    }
    request.onerror=request.ontimeout=function(){finish({code:'OFFLINE',message:'Brak połączenia z serwerem gry.',wait:0},null,0)}
    request.send(method=='GET'?null:JSON.stringify(body||{}))
  }catch(ignore){finish({code:'OFFLINE',message:'Brak połączenia z serwerem gry.',wait:0},null,0)}
}
function kidTake(data){
  if(data.token&&/^[0-9a-f]{64}$/.test(data.token)){kidSaved.token=data.token;kidSaved.expires=data.expiresAt}
  if(data.user)kidSaved.user=data.user
  kidStore()
}
// Runs when the Online page opens: is the server there, is the account still valid, are there games to send?
function kidCheck(force){
  if(kidBusy||!force&&Date.now()-kidChecked<30000)return
  kidBusy=true
  kidChecked=Date.now()
  kidRequest('GET','/health',null,function(error){
    if(error){kidBusy=false;kidState='off';kidNote=error.message;return}
    kidState='on'
    kidNote=''
    if(!kidLogged()){kidBusy=false;return}
    kidRequest('GET','/me',null,function(error,data,status){
      kidBusy=false
      if(status==401)kidNote='Zaloguj się ponownie.'
      if(error)return
      kidTake(data)
      var left=Date.parse(kidSaved.expires)-Date.now()
      if(left<7*864e5)kidRequest('POST','/auth/refresh',{},function(error,data){if(!error)kidTake(data)})
      kidSend()
    })
  })
}
// Games played without the internet wait here; the same id is used again until the server confirms it.
function kidKeep(answers){
  if(!kidLogged()||!answers.length)return
  var name='orbita-'
  while(name.length<30)name+=M.floor(M.random()*36).toString(36)
  kidSaved.queue=(kidSaved.queue||[]).concat({who:kidSaved.user&&kidSaved.user.id,clientGameId:name,answers:answers}).slice(-20)
  kidStore()
  kidSend()
}
function kidSend(){
  var mine=(kidSaved.queue||[]).filter(function(q){return kidSaved.user&&q.who==kidSaved.user.id})
  if(kidSending||!kidLogged()||!mine.length)return
  kidSending=true
  kidRequest('POST','/games/offline',{clientGameId:mine[0].clientGameId,answers:mine[0].answers},function(error,data,status){
    kidSending=false
    // A refused game would be refused again; any other trouble leaves it for the next time.
    if(error&&status!=422&&status!=409&&status!=413&&status!=400)return
    kidSaved.queue=(kidSaved.queue||[]).filter(function(q){return q.clientGameId!=mine[0].clientGameId})
    kidStore()
    if(!error)kidNote='Wyniki z gry bez internetu są na koncie.'
    kidSend()
  })
}

// A form over the canvas. send(values,fail,close) runs on OK and the form stays open until close.
function kidForm(title,fields,okText,send){
  if(orbitaDialog)return
  var cover=document.createElement('div'),form=document.createElement('form'),label=document.createElement('label'),inputs=[],problem=document.createElement('label')
  cover.className='orbit-dialog'
  label.textContent=tr(title)
  form.appendChild(label)
  fields.forEach(function(q){
    var field=document.createElement('input')
    field.type=q.secret?'password':'text'
    field.name=q.name
    field.placeholder=tr(q.text)
    field.setAttribute('aria-label',tr(q.text))
    field.setAttribute('autocapitalize','none')
    field.setAttribute('autocorrect','off')
    field.setAttribute('autocomplete',q.fill||'off')
    field.spellcheck=false
    field.maxLength=q.max||60
    if(q.digits){field.pattern='[0-9]{'+q.digits+'}';field.maxLength=q.digits;field.setAttribute('inputmode','numeric')}
    field.required=!q.optional
    form.appendChild(field)
    inputs.push(field)
  })
  problem.style.color='#ffb0ad'
  form.appendChild(problem)
  var cancel=document.createElement('button'),ok=document.createElement('button')
  cancel.type='button'
  cancel.textContent=tr('Anuluj')
  ok.type='submit'
  ok.textContent=tr(okText)
  form.appendChild(cancel)
  form.appendChild(ok)
  function close(){
    if(orbitaDialog!=cover)return
    document.body.removeChild(cover)
    orbitaDialog=null
    dirty=true
  }
  cancel.onclick=close
  form.onsubmit=function(event){
    event.preventDefault()
    if(ok.disabled)return
    var values={}
    inputs.forEach(function(field,i){if(field.value)values[fields[i].name]=field.value})
    ok.disabled=true
    problem.textContent=tr('Łączenie…')
    send(values,function(message){ok.disabled=false;problem.textContent=tr(message)},close)
  }
  cover.appendChild(form)
  document.body.appendChild(cover)
  orbitaDialog=cover
  if(inputs[0])inputs[0].focus()
}
function kidLogin(){
  kidForm('Zaloguj się kontem z multiplicatingkid.pl',[{name:'username',text:'Login',fill:'username'},{name:'password',text:'Hasło',secret:true,fill:'current-password',max:200}],'Zaloguj',kidEnter('/auth/login'))
}
function kidRegister(){
  kidForm('Nowe konto MultiplicatingKid. Nick zobaczą inni gracze, więc nie wpisuj nazwiska. Hasło: co najmniej 8 znaków, duża litera i cyfra.',[{name:'username',text:'Login',fill:'username'},{name:'displayName',text:'Nick (bez spacji)',optional:true,max:30},{name:'password',text:'Hasło',secret:true,fill:'new-password',max:200}],'Załóż konto',kidEnter('/auth/register'))
}
function kidEnter(path){
  return function(values,fail,close){
    values.deviceName='Orbita Arcade'
    kidRequest('POST',path,values,function(error,data){
      if(error)return fail(error.message)
      kidTake(data)
      if(!kidLogged())return fail('Serwer nie podał klucza logowania.')
      kidNote=''
      close()
      kidSend()
    })
  }
}

// The Online page of the game menu.
function kidSelect(vertical){
  kidCheck()
  var x=vertical?34:88,w=vertical?700:848,y=vertical?640:408,mid=vertical?384:512,h=vertical?70:56
  function row(list,k){
    var width=w/list.length
    list.forEach(function(q,i){btn(x+i*width,y+42+k*(h+14),width-10,h,q[0],q[1],q[2])})
  }
  if(kidState!='on'){
    txt(kidBusy||kidState=='unknown'?'Łączenie z multiplicatingkid.pl…':kidNote,mid,y,24,white,'center',w)
    if(!kidBusy&&kidState=='off'){
      row([['Sprawdź ponownie',function(){kidCheck(true)},mint]],0)
      txt('Bez internetu zagrasz w trybach Na rekord i Etapy.',mid,y+42+h+40,21,'#afc3dc','center',w)
    }
    return
  }
  if(!kidLogged()){
    txt(kidNote||'Zaloguj się, żeby grać z innymi i zapisywać rekordy.',mid,y,24,white,'center',w)
    row([['Zaloguj się',kidLogin,gold],['Załóż konto',kidRegister,mint]],0)
    return
  }
  var user=kidSaved.user||{},days=user.streakCount||0
  txt(kidNote||'Grasz jako '+(user.displayName||'Gracz')+'     Seria: '+days+(days==1?' dzień':' dni'),mid,y,24,white,'center',w)
  if(kidSaved.room)row([['Wróć do pokoju '+kidSaved.room,function(){openKidRoom('/rooms/'+kidSaved.room)},gold],['Opuść pokój',function(){
    kidRequest('POST','/rooms/'+kidSaved.room+'/leave',{},function(error,data,status){if(!error||status>=400&&status<500){delete kidSaved.room;kidStore()}else kidNote=error.message})
  }]],0)
  else row([['Graj solo',openKidSolo,gold],['Utwórz pokój',function(){openKidRoom('/rooms',{})},mint],['Dołącz kodem',kidJoin],['Losowi gracze',function(){openKidRoom('/rooms/social',{})}]],0)
  row([['Rekordy',function(){openKidTable('leaderboard')}],['Serie dni',function(){openKidTable('streaks')}],['Klasy',openKidClasses],['Konto',openKidAccount]],1)
}
function kidJoin(){
  kidForm('Wpisz kod pokoju',[{name:'code',text:'6 cyfr',digits:6}],'Dołącz',function(values,fail,close){
    close()
    openKidRoom('/rooms/'+values.code+'/join',{})
  })
}

// One picture for the offline game and the online one.
function kidPicture(q){
  box(172,90,680,652,'rgba(18,30,66,.94)',26,'rgba(255,255,255,.35)')
  for(var k=0;k<3;k++)txt('♥',232+k*44,134,40,k<q.lives?red:'rgba(255,255,255,.2)')
  txt(q.left.toFixed(1).replace('.',',')+' s',820,134,28,white,'right')
  var ratio=limit(q.left/q.whole,0,1)
  box(212,176,600,18,'rgba(255,255,255,.14)',9)
  if(ratio>.02)box(212,176,600*ratio,18,ratio>.5?'#4fd08a':ratio>.25?gold:red,9)
  txt('Ile to jest?',512,250,27,'#afc3dc')
  txt(q.task[0]+' × '+q.task[1],512,356,112)
  if(q.flash)txt(q.flash,512,464,30,q.good?mint:'#ff9b98','center',640)
  else if(q.note)txt(q.note,512,464,22,'#afc3dc')
  q.answers.forEach(function(v,k){
    var x=kidAnswerX(k)
    if(k==q.hidden)return box(x-98,520,196,140,'rgba(255,255,255,.06)',24)
    box(x-98,526,196,140,'#071323',24)
    box(x-98,520,196,140,q.dull?'#46536f':['#4f6bff','#b05cff','#ff7a59'][k],24,'rgba(255,255,255,.4)')
    txt(v,x,592,60)
  })
}
function kidAnswerX(k){return 296+k*216}
function kidAnswerAt(x,y){
  for(var k=0;k<3;k++)if(A(x-kidAnswerX(k))<100&&A(y-590)<72)return k
  return -1
}
// Up to three mistakes: [task, given or null, right answer].
function kidMistakes(list,y){
  list.slice(-3).forEach(function(q,k){
    box(212,y+k*84,600,70,'rgba(255,255,255,.09)',14)
    txt(q[0]+' = '+q[2],232,y+35+k*84,30,mint,'left',270)
    txt(q[1]===null?'czas minął':'Twoja: '+q[1],792,y+35+k*84,22,red,'right',270)
  })
}

// Every online page draws its own buttons inside the picture, so they look the same in both orientations.
function kidScreen(title){
  disableHacket()
  go('play')
  var spots=[],o={online:true,stageText:title,info:'',hint:function(){},step:function(){},summary:''}
  o.alive=function(){return g===o&&(mode=='play'||mode=='pause')}
  o.button=function(x,y,w,h,s,fn,color){
    box(x,y+4,w,h,'#071323',15)
    box(x,y,w,h,color||'#304568',15,'rgba(255,255,255,.32)')
    txt(s,x+w/2,y+h/2+1,24,color==gold||color==mint?navy:white,'center',w-14)
    spots.push([x,y,w,h,fn])
  }
  o.draw=function(){spots=[];o.page()}
  o.card=function(){box(172,90,680,652,'rgba(18,30,66,.94)',26,'rgba(255,255,255,.35)')}
  o.input=function(t,x,y){
    if(t)return
    for(var i=spots.length-1;i>=0;i--){
      var q=spots[i]
      if(x>=q[0]&&y>=q[1]&&x<q[0]+q[2]&&y<q[1]+q[3]){sound('tap');q[4]();dirty=true;return}
    }
    if(o.touch)o.touch(x,y)
  }
  g=o
  dirty=true
  return o
}
function kidBack(){go('select')}
function kidMessage(o,text,again){
  o.card()
  txt(text,512,330,26,white,'center',620)
  if(again)o.button(332,430,360,72,'Spróbuj ponownie',again,gold)
  o.button(332,526,360,66,'Wróć',kidBack)
}

// The part shared by a solo game and a room: question, clock and answers sent one at a time.
function kidPlay(o,onState){
  var p={id:null,q:null,since:0,lives:3,score:0,level:1,waiting:null,retry:0,flash:'',good:true,flashTime:0}
  p.take=function(q){
    if(p.q&&q&&q.number<=p.q.number)return
    p.q=q||null
    p.since=Date.now()
  }
  // Seconds left, and seconds before the first question opens.
  p.left=function(){return p.q?limit((p.q.remainingMs-M.max(0,Date.now()-p.since-(p.q.startsInMs||0)))/1000,0,p.q.timeLimitMs/1000):0}
  p.wait=function(){return p.q?M.max(0,((p.q.startsInMs||0)-(Date.now()-p.since))/1000):0}
  p.send=function(answer){
    if(!p.q||p.waiting||p.wait()>0)return
    p.waiting={questionNumber:p.q.number,answer:answer}
    push()
  }
  function push(){
    p.retry=0
    kidRequest('POST','/games/'+p.id+'/answers',p.waiting,function(error,data,status){
      if(!o.alive())return
      if(error&&(status==0||status>=500||status==429)){
        // The same answer goes again; the server never counts it twice.
        p.retry=Date.now()+M.max(1500,error.wait*1000)
        p.flash='Ponawiam połączenie…';p.good=false;p.flashTime=60
        return
      }
      p.waiting=null
      if(error)return status==401?o.fail(error.message):p.reload()
      var r=data.result
      if(r){
        p.good=r.outcome=='correct'
        p.flash=p.good?r.levelUp?'Nowy poziom!':'Dobrze!':(r.outcome=='timeout'?'Czas minął! ':'Nie! ')+r.question+' = '+r.correctAnswer
        p.flashTime=55
        sound(p.good?'point':'lose')
      }
      p.apply(data)
    })
  }
  p.reload=function(){
    kidRequest('GET','/games/'+p.id,null,function(error,data){
      if(!o.alive())return
      if(error)return o.fail(error.message)
      p.q=null
      p.apply(data)
    })
  }
  p.apply=function(data){
    ;['score','level','lives'].forEach(function(k){if(typeof data[k]=='number')p[k]=data[k]})
    if(data.question)p.take(data.question)
    else{p.q=null}
    onState(data)
  }
  p.step=function(){
    if(p.flashTime)p.flashTime--
    dirty=true
    if(p.waiting&&p.retry&&Date.now()>p.retry)push()
    if(p.q&&!p.waiting&&!p.wait()&&p.left()<=0)p.send(null)
  }
  p.touch=function(x,y){
    var k=p.q?kidAnswerAt(x,y):-1
    if(k>=0)p.send(p.q.answers[k])
  }
  p.picture=function(){
    var wait=p.wait()
    if(wait>0){
      o.card()
      txt('Start za',512,310,34,'#afc3dc')
      return txt(M.ceil(wait),512,420,130,gold)
    }
    kidPicture({lives:p.lives,left:p.left(),whole:p.q.timeLimitMs/1000,task:[p.q.a,p.q.b],answers:p.q.answers,hidden:-1,flash:p.flashTime?p.flash:'',good:p.good,dull:!!p.waiting})
  }
  return p
}
function kidStreak(summary){
  if(summary&&summary.streak&&kidSaved.user){
    for(var k in summary.streak)kidSaved.user[k]=summary.streak[k]
    kidStore()
  }
}

function openKidSolo(){
  var o=kidScreen('Online'),problem='',summary=null,p=kidPlay(o,function(data){
    if(data.status=='finished'){summary=data.summary||{};kidStreak(summary);sound('win')}
  })
  o.fail=function(text){problem=text}
  o.probe=function(){return {play:p,summary:summary,problem:problem}}
  o.step=function(){if(!summary&&!problem)p.step()}
  o.touch=p.touch
  o.page=function(){
    o.info='Wynik  '+p.score+'    Poziom  '+p.level
    if(problem)return kidMessage(o,problem,openKidSolo)
    if(summary){
      o.card()
      txt(summary.personalBest?'Nowy rekord!':'Koniec gry',512,136,38,gold)
      txt('Wynik  '+p.score+'     Poziom  '+p.level,512,184,28)
      if(summary.streak)txt('Seria dni: '+(summary.streak.streakCount||0),512,222,21,mint)
      kidMistakes((summary.mistakes||[]).map(function(q){return [q.question,q.timeout?null:q.answer,q.correctAnswer]}),252)
      o.button(212,560,600,72,'Zagraj ponownie',openKidSolo,gold)
      return o.button(212,650,600,62,'Wróć',kidBack)
    }
    if(p.q)p.picture()
    else{o.card();txt('Łączenie…',512,400,30)}
  }
  kidRequest('POST','/games',{},function(error,data){
    if(!o.alive())return
    if(error)return o.fail(error.message)
    p.id=data.gameId
    p.apply(data)
  })
}

function openKidRoom(path,body){
  var o=kidScreen('Pokój'),room=null,host=false,problem='',busy=true,last=Date.now(),sent=false,seen=0,p=kidPlay(o,function(){})
  function accept(data){
    if(!data)return
    if(!room||data.room.revision>=room.revision){room=data.room;seen=Date.now()}
    host=!!data.isHost
    p.id=data.gameId||p.id
    kidSaved.room=room.status=='finished'?undefined:room.code
    kidStore()
    var me=room.players.filter(function(q){return q.isMe})[0]
    // While an answer is on its way, the question in this reply may already be the previous one.
    if(!p.waiting){
      if(me){p.lives=me.lives;p.score=me.score;p.level=me.level}
      if(data.question)p.take(data.question)
      else if(room.status!='playing'||me&&!me.lives)p.q=null
    }
    if(room.status=='finished'&&!sent){sent=true;sound('win')}
  }
  function call(method,path,body,after){
    if(busy)return
    busy=true
    kidRequest(method,path,body,function(error,data,status){
      busy=false
      last=Date.now()
      if(!o.alive())return
      if(!error){
        if(after)after(data)
        else if(data&&data.room)accept(data)
        return
      }
      if(status==0||status>=500||status==429){last+=error.wait*1000;if(!room)problem=error.message;else say(error.message);return}
      if(!room||error.code=='NOT_IN_ROOM'||error.code=='ROOM_NOT_FOUND'||status==401){
        delete kidSaved.room
        kidStore()
        problem=error.code=='NOT_IN_ROOM'&&room?'Nie jesteś już w tym pokoju.':error.message
      }else say(error.message)
    })
  }
  function send(action,body,after){call('POST','/rooms/'+room.code+action,body||{},after)}
  function leave(){send('/leave',{},function(){delete kidSaved.room;kidStore();kidBack()})}
  o.fail=function(text){problem=text}
  o.probe=function(){return {room:room,host:host,play:p,problem:problem}}
  o.touch=function(x,y){if(room&&room.status=='playing')p.touch(x,y)}
  o.step=function(){
    if(problem||!room||room.status=='finished')return
    if(room.status=='playing')p.step()
    if(!busy&&Date.now()-last>(room.status=='lobby'?1000:1500))call('GET','/rooms/'+room.code+'?since='+room.revision)
  }
  function name(q){return (q.isHost?'★ ':'')+q.nick+(q.isMe?' (Ty)':'')}
  o.page=function(){
    if(problem)return kidMessage(o,problem)
    if(!room){o.card();return txt('Łączenie…',512,400,30)}
    o.info=room.status=='lobby'?'Gracze  '+room.players.length+' / '+room.maxPlayers:'Wynik  '+p.score+'    Poziom  '+p.level
    var ranked=room.players.slice().sort(function(a,b){return (a.place||99)-(b.place||99)||b.lives-a.lives||b.score-a.score})
    if(room.status=='playing'){
      var opening=(room.startsInMs||0)-(Date.now()-seen)
      if(p.q)p.picture()
      else{
        o.card()
        txt(p.lives?opening>0?'Start za '+M.ceil(opening/1000):'Zaraz zaczynamy…':'Koniec Twojej gry',512,300,38,gold)
        if(!p.lives)txt('Czekamy na pozostałych graczy.',512,356,24)
      }
      return ranked.slice(0,4).forEach(function(q,i){
        txt(name(q)+'   '+q.score+' pkt   '+(q.lives?new Array(q.lives+1).join('♥'):'odpadł(a)'),i%2?532:192,690+F(i/2)*32,18,q.isMe?gold:white,'left',310)
      })
    }
    o.card()
    if(room.status=='finished'){
      txt('Podium',512,140,40,gold)
      ranked.slice(0,7).forEach(function(q,i){
        box(212,186+i*54,600,46,q.isMe?'rgba(255,207,80,.25)':'rgba(255,255,255,.08)',12)
        txt((q.place||i+1)+'.  '+name(q),232,210+i*54,24,i<3?gold:white,'left',380)
        txt(q.score+' pkt',792,210+i*54,24,mint,'right',180)
      })
      o.button(212,586,600,66,'Nowy pokój',function(){openKidRoom(room.type=='social'?'/rooms/social':'/rooms',{})},gold)
      return o.button(212,668,600,58,'Wróć',kidBack)
    }
    var social=room.type=='social'
    txt(social?'Losowi gracze':'Kod pokoju',512,126,24,'#afc3dc')
    txt(social?room.players.length+' / 4':room.code.split('').join(' '),512,184,66,gold)
    txt(social?'Gra ruszy sama, gdy zbiorą się 4 osoby.':host?'Podaj kod znajomym i zacznij, gdy wszyscy dołączą.':'Czekamy, aż gospodarz zacznie grę.',512,240,21)
    room.players.slice(0,12).forEach(function(q,i){
      var x=i%2?522:202,y=272+F(i/2)*50
      box(x,y,300,42,q.isMe?'rgba(255,207,80,.25)':'rgba(255,255,255,.08)',10)
      txt(name(q),x+14,y+22,20,white,'left',224)
      if(host&&!social&&!q.isMe)o.button(x+252,y,48,38,'×',function(){send('/kick',{playerId:q.playerId})})
    })
    if(room.players.length>12)txt('i jeszcze '+(room.players.length-12),512,582,20)
    if(host&&!social)o.button(212,600,380,72,'Zacznij grę',function(){send('/start')},gold)
    o.button(host&&!social?608:332,600,host&&!social?204:360,72,'Opuść',leave)
  }
  kidRequest(body?'POST':'GET',path,body,function(error,data,status){
    busy=false
    last=Date.now()
    if(!o.alive()){
      // Left the page before the answer: the room can still be opened again from the menu.
      if(!error&&data&&data.room){kidSaved.room=data.room.code;kidStore()}
      return
    }
    if(error){
      if(status==403||status==404){delete kidSaved.room;kidStore()}
      problem=error.message
      return
    }
    accept(data)
  })
}

function openKidTable(kind){
  var streaks=kind=='streaks',o=kidScreen(streaks?'Serie dni':'Rekordy'),list=null,problem='',offset=0,size=9,more=false,shown=0,filter='all'
  function load(){
    var ticket=++shown
    list=null
    problem=''
    kidRequest('GET','/'+kind+'?'+(streaks?'':'mode='+filter+'&')+'limit='+size+'&offset='+offset,null,function(error,data){
      if(!o.alive()||ticket!=shown)return
      if(error){problem=error.message;return}
      for(var k in data)if(Array.isArray(data[k])){list=data[k];break}
      list=list||[]
      more=data.page?!!data.page.hasMore:list.length>=size
    })
  }
  o.probe=function(){return {list:list,problem:problem}}
  o.page=function(){
    if(problem)return kidMessage(o,problem,load)
    o.card()
    if(!streaks)[['all','Wszystkie'],['solo','Solo'],['multiplayer','Pokoje'],['offline','Bez sieci']].forEach(function(q,i){
      o.button(192+i*162,104,150,48,q[1],function(){filter=q[0];offset=0;load()},filter==q[0]?mint:null)
    })
    else txt('Dni gry z rzędu',512,128,28,gold)
    if(!list)txt('Wczytuję…',512,380,28)
    else if(!list.length)txt(offset?'To już koniec listy.':'Nikogo tu jeszcze nie ma.',512,380,26)
    else list.slice(0,size).forEach(function(q,i){
      var y=170+i*52
      box(202,y,620,45,q.isMe?'rgba(255,207,80,.25)':'rgba(255,255,255,.08)',11)
      txt((q.position||offset+i+1)+'.  '+(q.nick||q.displayName||'Gracz'),220,y+24,22,offset+i<3?gold:white,'left',350)
      txt(streaks?(q.streakCount||0)+' dni':(q.score||0)+' pkt'+(q.level?'   poziom '+q.level:''),804,y+24,21,mint,'right',230)
    })
    if(offset)o.button(202,664,190,60,'‹ Wcześniej',function(){offset-=size;load()})
    o.button(417,664,190,60,'Wróć',kidBack)
    if(list&&more)o.button(632,664,190,60,'Dalej ›',function(){offset+=size;load()})
  }
  load()
}

// A form that sends its values to the server and closes when the server agrees. Without fields it is a question.
function kidChange(title,fields,ok,method,path,after){
  return function(){
    kidForm(title,fields,ok,function(values,fail,close){
      kidRequest(method,path,values,function(error,data){
        if(error)return fail(error.message)
        close()
        after(data)
      })
    })
  }
}

function openKidClasses(){
  var o=kidScreen('Klasy'),list=null,most=0,problem=''
  function load(){
    problem=''
    kidRequest('GET','/classes',null,function(error,data){
      if(!o.alive())return
      if(error){problem=error.message;return}
      list=data.classes||[]
      most=data.classLimit||0
    })
  }
  function enter(data){if(data.class)openKidClass(data.class)}
  o.probe=function(){return {list:list,problem:problem}}
  o.page=function(){
    if(problem)return kidMessage(o,problem,load)
    o.card()
    txt('Moje klasy',512,136,38,gold)
    if(!list)txt('Wczytuję…',512,360,28)
    else if(!list.length)txt('Nie jesteś jeszcze w żadnej klasie.',512,330,25)
    else list.slice(0,6).forEach(function(q,i){
      o.button(212,176+i*62,600,54,q.name+(q.isTeacher?'   (prowadzisz)':'   •   '+(q.teacherNick||'')),function(){openKidClass(q)})
    })
    if(most)o.info='Klasy  '+(list||[]).length+' / '+most
    o.button(212,580,292,66,'Dołącz kodem',kidChange('Wpisz kod klasy od nauczyciela.',[{name:'code',text:'Kod klasy',max:20}],'Dołącz','POST','/classes/join',enter),gold)
    o.button(520,580,292,66,'Nowa klasa',kidChange('Załóż klasę i zostań jej nauczycielem.',[{name:'name',text:'Nazwa klasy',max:80}],'Załóż','POST','/classes',enter),mint)
    o.button(212,662,600,60,'Wróć',kidBack)
  }
  load()
}
function openKidClass(room){
  var o=kidScreen('Klasa'),tab='leaderboard',list=null,problem='',first=0,ticket=0,size=7
  function load(){
    var mine=++ticket
    list=null
    problem=''
    first=0
    kidRequest('GET','/classes/'+room.id+'/'+tab,null,function(error,data){
      if(!o.alive()||mine!=ticket)return
      if(error){problem=error.message;return}
      list=(tab=='members'?data.members:data.scores)||[]
    })
  }
  function show(name){tab=name;load()}
  o.probe=function(){return {list:list,problem:problem,room:room}}
  o.page=function(){
    if(problem)return kidMessage(o,problem,load)
    var teacher=room.isTeacher
    o.card()
    txt(room.name,512,122,32,gold,'center',640)
    txt(teacher?'Kod klasy:  '+room.code:'Nauczyciel:  '+(room.teacherNick||''),512,160,23)
    if(teacher){
      o.button(192,184,150,46,'Tabela',function(){show('leaderboard')},tab=='leaderboard'?mint:null)
      o.button(352,184,150,46,'Uczniowie',function(){show('members')},tab=='members'?mint:null)
      o.button(512,184,320,46,'Ja w tabeli: '+(room.teacherInLeaderboard?'tak':'nie'),function(){
        kidRequest('PATCH','/classes/'+room.id,{teacherInLeaderboard:!room.teacherInLeaderboard},function(error,data){
          if(!o.alive())return
          if(error)return say(error.message)
          if(data.class)room=data.class
          if(tab=='leaderboard')load()
        })
      })
    }
    if(!list)txt('Wczytuję…',512,390,28)
    else if(!list.length)txt('Nie ma tu jeszcze nikogo.',512,390,25)
    else list.slice(first,first+size).forEach(function(q,i){
      var y=240+i*50,last=q.recentScores&&q.recentScores[0],days='seria '+(q.streakCount||0)
      box(202,y,620,44,q.isMe?'rgba(255,207,80,.25)':'rgba(255,255,255,.08)',10)
      txt((tab=='members'?'':(q.position||first+i+1)+'.  ')+(q.nick||'Gracz')+(q.isTeacher?' (nauczyciel)':''),218,y+23,21,white,'left',300)
      txt(tab=='members'?(last?'ostatnio '+last.score+' pkt   ':'')+days:(q.score||0)+' pkt   '+days,tab=='members'?760:806,y+23,19,mint,'right',240)
      if(tab=='members'&&!q.isTeacher)o.button(772,y+2,48,40,'×',kidChange('Usunąć z klasy: '+q.nick+'?',[],'Usuń','DELETE','/classes/'+room.id+'/members/'+q.memberId,function(){show('members')}))
    })
    if(first)o.button(202,602,200,52,'‹ Wcześniej',function(){first-=size})
    if(list&&list.length>first+size)o.button(622,602,200,52,'Dalej ›',function(){first+=size})
    o.button(202,668,300,60,'Wróć',openKidClasses,gold)
    if(teacher)o.button(522,668,300,60,'Usuń klasę',kidChange('Usunąć na zawsze klasę '+room.name+'?',[],'Usuń klasę','DELETE','/classes/'+room.id,openKidClasses),'#8a3445')
    else o.button(522,668,300,60,'Opuść klasę',kidChange('Opuścić klasę '+room.name+'?',[],'Opuść','POST','/classes/'+room.id+'/leave',openKidClasses))
  }
  load()
}

function openKidAccount(){
  var o=kidScreen('Konto'),user=kidSaved.user||{},change=kidChange
  o.page=function(){
    if(!kidLogged())return kidMessage(o,'Zaloguj się ponownie.')
    user=kidSaved.user||{}
    o.card()
    txt(user.displayName||'Gracz',512,142,42,gold)
    txt('Login: '+(user.username||''),512,192,22,'#afc3dc')
    txt('Seria dni: '+(user.streakCount||0)+'     Zamrożenia: '+(user.streakFreezes||0)+' / '+(user.streakFreezeLimit||0),512,232,23)
    o.button(262,278,500,64,'Zmień nick',change('Nowy nick zobaczą inni gracze.',[{name:'displayName',text:'Nick (bez spacji)',max:30}],'Zapisz','PATCH','/me',function(data){kidTake(data);say('Nick zmieniony.')}))
    o.button(262,358,500,64,'Zmień hasło',change('Nowe hasło: co najmniej 8 znaków, duża litera i cyfra.',[{name:'oldPassword',text:'Obecne hasło',secret:true,fill:'current-password',max:200},{name:'newPassword',text:'Nowe hasło',secret:true,fill:'new-password',max:200}],'Zmień','POST','/me/password',function(data){kidTake(data);say('Hasło zmienione.')}))
    o.button(262,438,500,64,'Wyloguj',function(){kidRequest('POST','/auth/logout',{},function(){});kidForget();kidBack()})
    o.button(262,518,500,64,'Usuń konto',change('To usunie konto i wszystkie wyniki na zawsze. Aby potwierdzić, wpisz hasło.',[{name:'password',text:'Hasło',secret:true,fill:'current-password',max:200}],'Usuń na zawsze','DELETE','/me',function(){kidForget();kidSaved.queue=[];kidStore();kidNote='Konto zostało usunięte.';kidBack()}),'#8a3445')
    o.button(262,630,500,66,'Wróć',kidBack,gold)
  }
}
