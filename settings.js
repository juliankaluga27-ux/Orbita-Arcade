// Version, language, economy mode, update notice, hidden engine settings and the game review.
var appVersion='5.3'

// ---- Language. Polish is the source; english.js holds the translations and loads only when it is needed. ----
var englishWords=null,englishPattern=null,englishCache={},englishCount=0
function english(){return save.lang=='en'}
function letter(s){return !!s&&/[A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(s)}
function useEnglish(list){
  englishWords={}
  for(var k in list)englishWords[k.trim().replace(/\d+/g,'#')]=list[k].trim().replace(/\d+/g,'#')
  var keys=Object.keys(englishWords).sort(function(a,b){return b.length-a.length})
  englishPattern=new RegExp(keys.map(function(k){return k.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&')}).join('|'),'g')
  englishCache={}
}
// Numbers are set aside first, so one entry covers "Etap 1" and "Etap 27". Longer texts are joined from known parts.
function tr(s){
  if(!english()||!englishWords||s===undefined||s===null)return s
  s=''+s
  if(!/[A-Za-ząćęłńóśźżĄĆĘŁŃÓŚŹŻ]{2}| z /.test(s))return s
  var numbers=s.match(/\d+/g)||[],plainText=s.replace(/\d+/g,'#'),out=englishCache[plainText]
  if(out===undefined){
    var core=plainText.trim()
    if(englishWords.hasOwnProperty(core))out=plainText.replace(core,function(){return englishWords[core]})
    else out=plainText.replace(englishPattern,function(part,at,all){
      return letter(part.charAt(0))&&letter(all.charAt(at-1))||letter(part.slice(-1))&&letter(all.charAt(at+part.length))?part:englishWords[part]
    })
    if(++englishCount>3000){englishCache={};englishCount=0}
    englishCache[plainText]=out
    // Text that is already English stays as it is.
    englishCache[out]=out
  }
  var n=0
  return out.replace(/#/g,function(){return n<numbers.length?numbers[n++]:'#'})
}
function setLanguage(lang,done){
  function ready(ok){
    save.lang=lang=='en'&&ok===false?'pl':lang
    persist()
    document.documentElement.lang=save.lang
    searchField.placeholder=tr('Szukaj wśród '+publicGames.length+' gier')
    searchField.setAttribute('aria-label',tr('Szukaj gry'))
    searchClear.setAttribute('aria-label',tr('Wyczyść szukanie'))
    cardCache={}
    dirty=true
    if(done)done()
  }
  if(lang!='en'||englishWords){return ready()}
  loadScript('english.js',function(ok){
    if(ok&&typeof englishTexts=='object'){useEnglish(englishTexts);englishTexts=null;ready()}
    else ready(false)
  })
}
// Devices set to another language start in English and ask once.
function firstLanguage(){
  if(save.lang)return setLanguage(save.lang)
  if(/^pl/i.test(navigator.language||navigator.userLanguage||'pl'))return
  setLanguage('en',function(){if(mode=='home')go('language')})
}
function paintLanguage(){
  var W=cv.width,H=cv.height
  box(0,0,W,H,'#101d2e')
  txt('Orbita Arcade',W/2,H*.2,46,mint)
  txt('Choose your language',W/2,H*.32,30,white)
  btn(W/2-170,H*.42,340,78,'English',function(){setLanguage('en');go('home')},gold)
  btn(W/2-170,H*.42+100,340,78,'Polski',function(){setLanguage('pl');go('home')})
  txt('You can change it later in Settings.',W/2,H*.42+230,20,'#afc3dc')
}

// ---- Economy mode: fewer effects and shorter searches, automatic on slow devices. ----
var paintTime=0,paintCount=0
function economy(){return save.eco=='on'||save.eco!='off'&&!!save.slow}
function measurePaint(ms){
  if(!g.live)return
  paintTime+=ms
  if(++paintCount<120)return
  var slow=paintTime/paintCount>19
  paintTime=paintCount=0
  if(slow!=!!save.slow&&(slow||economy())){save.slow=slow?1:0;persist()}
}

// ---- New version notice. Reads the public version list, at most every six hours, and shows each version once. ----
var updateFound=null
function newer(a,b){
  a=a.split('.');b=b.split('.')
  for(var i=0;i<3;i++)if((+a[i]||0)!=(+b[i]||0))return (+a[i]||0)>(+b[i]||0)
  return false
}
function readJson(url,done){
  try{
    var ask=new XMLHttpRequest(),over=false
    var finish=function(value){if(!over){over=true;done(value)}}
    ask.open('GET',url)
    ask.timeout=12000
    ask.onload=function(){
      try{finish(ask.status==200?JSON.parse(ask.responseText):null)}catch(ignore){finish(null)}
    }
    ask.onerror=ask.ontimeout=function(){finish(null)}
    ask.send()
  }catch(ignore){done(null)}
}
function platformName(){
  var version=/ OS (\d+)_/.exec(navigator.userAgent)
  return version&&+version[1]<11?'legacy':'modern'
}
function checkUpdate(byHand){
  if(!byHand&&Date.now()-(save.updateAt||0)<216e5&&Date.now()>(save.updateAt||0))return
  var platform=platformName()
  function got(latest,notes){
    if(!/^\d+(\.\d+){1,2}$/.test(latest||'')){if(byHand)say('Nie udało się sprawdzić wersji.');return}
    save.updateAt=Date.now()
    persist()
    if(!newer(latest,appVersion)){if(byHand)say('Masz najnowszą wersję.');return}
    updateFound={latest:latest,notes:(''+(notes||'')).slice(0,320)}
    if(byHand)save.updateSeen=''
    dirty=true
  }
  readJson('https://multiplicatingkid.pl/api/v1/app/version?platform='+platform,function(a){
    if(a&&a.ok&&a.latest)return got(a.latest,a.notes&&(english()?a.notes.en:a.notes.pl))
    // The list used by Feather and similar installers.
    readJson('https://juliankaluga27-ux.github.io/iosign-repo/'+platform+'.json',function(list){
      var app=((list&&list.apps)||[]).filter(function(q){return /^pl\.orbita\.arcade/.test(q.bundleIdentifier)})[0]
      var top=app&&app.versions&&app.versions[0]
      got(top&&top.version,top&&!english()?(top.localizedDescription||'').split('\n')[0].replace(/^Nowości: /,''):'')
    })
  })
}
function offerUpdate(){
  if(!updateFound||orbitaDialog||mode!='home'&&mode!='settings'||save.updateSeen==updateFound.latest)return
  save.updateSeen=updateFound.latest
  persist()
  askOrbita(tr('Jest nowa wersja Orbity.')+'\n\n'+tr('Masz: ')+appVersion+'\n'+tr('Najnowsza: ')+updateFound.latest+(updateFound.notes?'\n\n'+updateFound.notes:'')+
    '\n\n'+tr('Odśwież źródło w Cydii, Sileo albo Featherze, żeby ją zainstalować.'),'info',function(){})
}

// ---- Settings screen ----
function row(x,y,w,name,value,fn,color,h){
  h=h||74
  box(x,y,w,h,'#1b2b42',16)
  txt(name,x+20,y+h/2+1,23,white,'left',w-290)
  btn(x+w-258,y+(h-52)/2,244,50,value,fn,color)
}
function choice(list,now,set){
  var i=0
  list.forEach(function(q,n){if(q[0]===now)i=n})
  return [list[i][1],function(){set(list[(i+1)%list.length][0]);persist();dirty=true}]
}
function paintSettings(){
  var W=cv.width,H=cv.height,w=M.min(720,W-52),x=(W-w)/2,y=portrait?190:138,q
  box(0,0,W,H,'#101d2e')
  btn(26,22,146,52,'‹ Gry',function(){go('home')})
  txt('Ustawienia',W/2,portrait?118:62,42,mint)
  var rows=[]
  q=choice([['pl','Polski'],['en','English']],save.lang||'pl',setLanguage)
  rows.push(['Język  /  Language',q[0],q[1],gold])
  rows.push(['Dźwięk',save.mute?'Wyłączony':'Włączony',toggleSound])
  if(buzzer())rows.push(['Wibracje',save.calm?'Wyłączone':'Włączone',function(){save.calm=!save.calm;persist();buzz(2);dirty=true}])
  q=choice([['auto','Automatycznie'],['on','Włączony'],['off','Wyłączony']],save.eco||'auto',function(v){save.eco=v})
  rows.push(['Tryb oszczędny',q[0],q[1]])
  rows.push([both('Konto i synchronizacja','Account and sync'),accountNick()||both('Zaloguj się','Sign in'),function(){openAccount('settings')},accountNick()?null:mint])
  rows.push(['Oprowadzanie','Otwórz',openTour])
  rows.push(['Wersja '+appVersion,'Sprawdź nową',function(){say('Sprawdzam…');checkUpdate(true)}])
  if(save.lab)rows.push(['Silniki szachów i warcabów','Otwórz',function(){openLab('settings')}])
  var gap=M.min(86,F((H-y-70)/rows.length))
  rows.forEach(function(r,i){row(x,y+i*gap,w,r[0],r[1],r[2],r[3])})
  txt(notice||'Tryb oszczędny ogranicza efekty i skraca myślenie botów.'+(economy()?' Teraz działa.':''),W/2,y+rows.length*gap+20,19,notice?gold:'#afc3dc','center',W-60)
}

// ---- Hidden engine settings, switched on and off with a code in Hacket ----
var labDefaults={engine:'auto',chessTime:0,draughtsTime:0,depth:0,style:1,bar:true,best:false,online:false},labFrom='home'
function lab(name){
  var value=save.lab?save.lab[name]:undefined
  return value===undefined?labDefaults[name]:value
}
function toggleLab(){
  if(save.lab){
    delete save.lab
    codeInfo('lab-off','Ustawienia silników są wyłączone','Ustawienia silników zniknęły, a boty grają jak zwykle. Wpisz ten sam kod, żeby je przywrócić.')
  }else{
    save.lab={}
    codeInfo('lab','Ustawienia silników są włączone','Ustawienia silników są w szachach, w warcabach i w Ustawieniach. Działają od poziomu Trudny. Ten sam kod je wyłącza.')
    openLab('hacket')
  }
}
function openLab(from){labFrom=from;go('lab')}
// Opens the engine settings from the chess and draughts menus.
function labButton(vertical){
  if(save.lab)btn(vertical?512:772,vertical?22:708,vertical?230:198,vertical?59:48,'Silniki',function(){openLab('select')})
}
function paintLab(){
  var W=cv.width,H=cv.height,w=M.min(760,W-52),x=(W-w)/2,y=portrait?170:100,gap=portrait?88:71,q
  var times=[[0,'Zwykły'],[.2,'0,2 s'],[.5,'0,5 s'],[1,'1 s'],[2,'2 s'],[5,'5 s'],[10,'10 s']]
  function put(x,y,w,name,value,fn,color){row(x,y,w,name,value,fn,color,portrait?74:64)}
  function set(name){return function(v){save.lab[name]=v}}
  box(0,0,W,H,'#101d2e')
  btn(26,22,146,52,'‹ Wróć',function(){go(save.lab||labFrom!='lab'?labFrom:'home')})
  txt('Silniki',W/2,portrait?116:54,42,mint)
  if(!save.lab)return
  q=choice([['auto','Automatycznie'],['sf19','Stockfish 19'],['sf10','Stockfish 10'],['orbita','Orbita']],lab('engine'),set('engine'))
  put(x,y,w,'Silnik szachów',q[0],q[1],gold)
  q=choice(times,lab('chessTime'),set('chessTime'))
  put(x,y+gap*1,w,'Szachy: czas na ruch',q[0],q[1])
  q=choice(times,lab('draughtsTime'),set('draughtsTime'))
  put(x,y+gap*2,w,'Warcaby: czas na ruch',q[0],q[1])
  q=choice([[0,'Bez limitu'],[4,'4'],[6,'6'],[8,'8'],[10,'10'],[15,'15'],[20,'20']],lab('depth'),set('depth'))
  put(x,y+gap*3,w,'Głębokość liczenia',q[0],q[1])
  q=choice([[0,'Spokojny'],[1,'Zwykły'],[2,'Agresywny']],lab('style'),set('style'))
  put(x,y+gap*4,w,'Styl gry',q[0],q[1])
  q=choice([[true,'Włączony'],[false,'Wyłączony']],lab('bar'),set('bar'))
  put(x,y+gap*5,w,'Pasek przewagi',q[0],q[1],lab('bar')?mint:null)
  q=choice([[true,'Włączony'],[false,'Wyłączony']],lab('best'),set('best'))
  put(x,y+gap*6,w,'Najlepszy ruch na planszy',q[0],q[1],lab('best')?mint:null)
  q=choice([[false,'Wyłączona'],[true,'Włączona']],lab('online'),set('online'))
  put(x,y+gap*7,w,'Analiza partii online',q[0],q[1],lab('online')?mint:null)
  var kind=typeof stockfishPick=='function'?stockfishPick():-1,wish=lab('engine')
  txt(kind==0&&wish!='orbita'?'To urządzenie nie uruchomi wybranego silnika. Zagra silnik Orbity.':'Czas, głębokość i styl działają od poziomu Trudny. Stockfish 19 nie ma stylu.',W/2,y+gap*8+16,19,kind==0&&wish!='orbita'?gold:'#afc3dc','center',W-50)
}

// ---- Review of a finished chess or draughts game ----
var review=null
function openReview(data){
  review={data:data,at:0,result:mode,values:[],next:0,ask:0}
  mode='review'
  buttons=[]
  dirty=true
  reviewNext(review)
}
function reviewNext(r){
  if(review!==r||mode!='review'||r.next>=r.data.all.length)return
  var i=r.next
  r.data.ask(i,function(answer){
    if(review!==r||mode!='review')return
    r.values[i]={score:limit(answer?answer.score:0,-30000,30000),move:answer&&answer.move}
    r.next++
    dirty=true
    setTimeout(function(){reviewNext(r)},15)
  })
}
// How much the move at position i gave away: 0 best, 1 good, 2 inaccuracy, 3 mistake, 4 blunder.
function verdict(r,i){
  var a=r.values[i],b=r.values[i+1]
  if(!a||!b||i>=r.data.moves.length)return null
  var before=limit(a.score,-1000,1000),after=limit(-b.score,-1000,1000),lost=M.max(0,before-after)
  var same=a.move&&r.data.name(a.move)==r.data.name(r.data.moves[i])
  return {grade:same||lost<15?0:lost<60?1:lost<130?2:lost<300?3:4,lost:same?0:lost,best:a.move}
}
function closeReview(){
  var back=review.result
  review=null
  stopEngine()
  mode=back
  buttons=[]
  dirty=true
}
function paintReview(){
  var r=review,W=cv.width,H=cv.height,i=r.at,count=r.data.moves.length,v=verdict(r,i)
  box(0,0,W,H,'#101d2e')
  if(portrait)transform(1,-128,44+phoneGameInset)
  var shown=v&&v.grade>1&&r.data.mine(i)||r.hint?r.values[i]&&r.values[i].move:null
  r.data.draw(i,shown)
  if(r.values[i])evalBar(150,103,632,r.values[i].score*r.data.side(i),r.data.mark||'W')
  if(portrait)transform(1,0,0)
  function step(to){return function(){r.at=limit(to,0,count);r.hint=false}}
  function nextError(){
    for(var n=1;n<=count;n++){
      var k=(i+n)%(count+1),q=verdict(r,k)
      if(q&&q.grade>2&&r.data.mine(k)){r.at=k;return}
    }
    say('Nie ma więcej błędów.')
  }
  var errors=0
  for(var n=0;n<count;n++){var q=verdict(r,n);if(q&&q.grade>2&&r.data.mine(n))errors++}
  var move=i<count?F(i/2+1)+'. '+r.data.name(r.data.moves[i]):'Koniec partii'
  var grade=v?['Najlepszy ruch','Dobry ruch','Niedokładność','Błąd','Duży błąd'][v.grade]:i<count?'Liczę…':''
  var better=v&&v.grade>1&&v.best?'Lepiej: '+r.data.name(v.best):''
  var state=r.next<=count?'Analizuję '+r.next+' z '+(count+1):'Błędy: '+errors,color=v?[mint,mint,gold,'#ff9a5c',red][v.grade]:white
  if(portrait){
    var y=808+phoneGameInset
    btn(14,15,130,56,'‹ Wróć',closeReview)
    txt('Analiza partii',384,44,30,mint)
    txt(notice||state,754,44,20,gold,'right',220)
    txt(move,30,y,28,white,'left',330)
    txt(grade,384,y,28,color,'left',360)
    if(better)txt(better,30,y+38,23,mint,'left',700)
    btn(22,y+72,170,76,'‹',step(i-1))
    btn(204,y+72,170,76,'›',step(i+1),gold)
    btn(386,y+72,360,76,'Następny błąd',nextError)
  }else{
    btn(12,9,118,49,'‹ Wróć',closeReview)
    txt('Analiza partii',512,42,32,mint)
    txt(notice||state,926,42,19,gold,'center',190)
    txt(move,926,150,25,white,'center',180)
    txt(grade,926,192,24,color,'center',180)
    if(better)txt(better,926,232,20,mint,'center',180)
    btn(840,280,82,70,'‹',step(i-1))
    btn(930,280,82,70,'›',step(i+1),gold)
    btn(840,366,172,60,'Następny błąd',nextError)
    btn(840,440,172,60,'Początek',step(0))
    btn(840,514,172,60,'Podpowiedź',function(){r.hint=!r.hint})
  }
}
