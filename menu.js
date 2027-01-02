// ---- Favourites, the game of the day, saved rounds and vibrations ----
function isFavourite(i){return (save.fav||[]).indexOf(i)>=0}
function toggleFavourite(i){
  save.fav=isFavourite(i)?save.fav.filter(function(j){return j!=i}):(save.fav||[]).concat(i)
  persist()
  dirty=true
}
function favouritesFirst(list){return list.filter(isFavourite).concat(list.filter(function(i){return !isFavourite(i)}))}

// One board a day, the same on every device, made from the date alone.
var daily=0,dailyGames=[[84,0],[72,0],[74,1],[14,1],[81,1],[73,0],[86,1],[85,1]]
function today(){var d=new Date();return F((d.getTime()-d.getTimezoneOffset()*60000)/864e5)}
function dailyGame(){return dailyGames[today()%dailyGames.length]}
function dailyDone(){return save.daily&&save.daily.day==today()?save.daily:null}
function playDaily(){
  var q=dailyGame()
  id=q[0]
  inkModeFor=-1
  daily=today()
  D=q[1]
  L=0
  rememberGame(id)
  loadRound(false)
}
function finishDaily(won){
  if(won){
    stars=M.max(1,3-hints-(g.penalty||0))
    var old=save.daily||{}
    if(old.day!=daily)save.daily={day:daily,stars:stars,row:old.day==daily-1?old.row+1:1}
    else old.stars=M.max(old.stars,stars)
    g.result='Gra dnia ukończona!'
    g.summary='Dni z rzędu  '+save.daily.row
  }else g.summary='Spróbuj jeszcze raz.'
  persist()
  go(won?'won':'lost')
}

// Rounds in progress. A game takes part when it has keep() and restore(); keep() gives null in the middle of a move.
var keptRounds=(function(){try{return JSON.parse(localStorage.orbitaKept||'{}')||{}}catch(ignore){return {}}})()
var resumeRound=null,roundSeed=1,roundTouched=false
function storeKept(){try{localStorage.orbitaKept=JSON.stringify(keptRounds)}catch(ignore){}}
function keptFor(i){
  var q=keptRounds[i]
  return q&&isPublic(i)&&(!q.daily||q.daily==today())?q:null
}
function dropKept(i){if(keptRounds[i]){delete keptRounds[i];storeKept()}}
function keepRound(){
  if(mode!='play'&&mode!='pause'||!roundTouched||!g.keep||g.online||!isPublic(id))return
  var data=g.keep()
  if(!data)return
  keptRounds[id]={D:D,L:L,stages:save['stages'+id],board:save['boardMode'+id],pair:save.localChess,rules:save.draughts,hints:hints,tick:tick,seed:roundSeed,rand:seed,daily:daily,data:data,time:Date.now()}
  var all=Object.keys(keptRounds).sort(function(a,b){return keptRounds[b].time-keptRounds[a].time})
  all.slice(15).forEach(function(i){delete keptRounds[i]})
  storeKept()
}
function newestKept(){
  return Object.keys(keptRounds).map(Number).filter(keptFor).sort(function(a,b){return keptRounds[b].time-keptRounds[a].time})[0]
}
function resumeKept(i){
  var q=keptFor(i)
  if(!q)return
  id=i
  rememberGame(i)
  inkModeFor=-1
  daily=q.daily||0
  if(q.stages===undefined)delete save['stages'+i];else save['stages'+i]=q.stages
  if(q.board)save['boardMode'+i]=q.board
  if(i==18){save.localChess=q.pair;save.chessMode=q.pair?'local':'bot'}
  if(i==15)save.draughts=q.rules
  D=q.D
  L=q.L
  resumeRound=q
  loadRound(false)
}
// "Play" on the game screen; with a saved round it offers both ways.
function playButton(x,y,w,h){
  if(!keptFor(id))return btn(x,y,w,h,'GRAJ',start,gold)
  var wide=portrait?M.max(w,560):M.max(w,344),left=x+w/2-wide/2
  btn(left,y,wide*.58-6,h,'Wróć do gry',function(){resumeKept(id)},gold)
  btn(left+wide*.58+6,y,wide*.42-6,h,'Nowa gra',start)
}
function menuTiles(x,y,w,h){
  var kept=newestKept(),q=dailyGame(),done=dailyDone(),part=kept===undefined?w:(w-12)/2
  function tile(x,w,color,icon,title,text,fn){
    box(x,y,w,h,color,16,'rgba(255,255,255,.25)')
    badge(icon,x+42,y+h/2,54)
    txt(title,x+80,y+h*.33,portrait?22:19,gold,'left',w-92)
    txt(text,x+80,y+h*.7,portrait?21:18,white,'left',w-92)
    hit(x,y,w,h,fn)
  }
  tile(x,part,'#2a4a3f',q[0],'Gra dnia',names[q[0]],playDaily)
  if(done)seq(3,function(i){txt(i<done.stars?'★':'☆',x+part-78+i*25,y+h*.33,22,gold)})
  if(kept!==undefined)tile(x+part+12,part,'#3a3562',kept,'Wróć do gry',names[kept],function(){resumeKept(kept)})
}

// Vibrations exist only in the Modern application on iPhones: 1 a hit, 2 a win, 3 a loss.
var lastBuzz=0
function buzzer(){
  try{return /iPhone|iPod/.test(navigator.userAgent)&&window.webkit.messageHandlers.haptic||null}catch(ignore){return null}
}
function buzz(kind){
  var now=Date.now()
  if(save.calm||kind==1&&now-lastBuzz<90)return
  var to=buzzer()
  lastBuzz=now
  if(to)try{to.postMessage(kind)}catch(ignore){}
}
var soundOnly=sound
sound=function(kind){
  var k={point:1,win:2,lose:3}[kind]
  if(k&&mode=='play')buzz(k)
  soundOnly.apply(null,arguments)
}

// ---- 3D games that need a faster device, the padlock and the internet sign ----
var heavyGames=[87,88,89]
// Legacy runs on iOS 9 and 10, where these games are not even in the package.
var legacyDevice=platformName()=='legacy'
function deviceName(){return ''+(window.orbitaDevice||'')}
var webglSeen=null
function hasWebgl(){
  if(webglSeen===null)try{webglSeen=!!document.createElement('canvas').getContext('webgl')}catch(ignore){webglSeen=false}
  return webglSeen
}
// iPhone 7, iPad Pro, iPad of the 6th generation and newer are fast enough.
function weakDevice(){
  var q=/^(iPhone|iPad|iPod)(\d+),(\d+)/.exec(deviceName()),os=/ OS (\d+)_/.exec(navigator.userAgent)
  // From the iPhone 5s, iPad Air, iPad mini 2 and iPod touch 6 on.
  if(q)return q[1]=='iPad'?+q[2]<4:q[1]=='iPod'?+q[2]<7:+q[2]<6
  return !!os&&+os[1]<11||!hasWebgl()
}
function locked(i){return heavyGames.indexOf(i)>=0&&weakDevice()&&!(save.unlock&&save.unlock[i])}
function explainLock(){
  askOrbita(tr('Ta gra 3D potrzebuje szybszego urządzenia: co najmniej iPhone\'a 5s, iPada Air albo iPada mini 2.')+(deviceName()?'\n\n'+tr('To urządzenie: ')+deviceName():''),'info',function(){})
}
function padlock(x,y,s){
  c.strokeStyle='#e8edf5';c.lineWidth=s*.13
  c.beginPath();c.arc(x,y-s*.16,s*.23,PI,TA);c.stroke()
  line(x-s*.23,y-s*.16,x-s*.23,y+s*.05,'#e8edf5',s*.13);line(x+s*.23,y-s*.16,x+s*.23,y+s*.05,'#e8edf5',s*.13)
  box(x-s*.38,y-s*.02,s*.76,s*.52,'#e8edf5',s*.1)
  dot(x,y+s*.2,s*.08,'#3a475a')
}
var netGames=[15,16,18,1,97,98,99,87,92,79,83,55,56,33,82,23,24,58,89,93,94,96,95,90,91,88,71]
// Shown first in the menu; the newest carry a sign.
var newest=[97,98,99],freshGames=[97,98,99,90,92,87,88,89,91,93,94,95,96]
function netSign(x,y,r,color){
  c.strokeStyle=color;c.lineWidth=M.max(1.3,r*.16)
  c.beginPath();c.arc(x,y,r,0,TA);c.stroke()
  c.save();c.translate(x,y);c.scale(.45,1);c.beginPath();c.arc(0,0,r,0,TA);c.restore();c.stroke()
  line(x-r,y,x+r,y,color,c.lineWidth)
}
// Buttons that go online carry the sign as well.
var netLabels={'Online':1,'Online InkDeck':1,'Sprawdź nową':1,'Utwórz pokój':1,'Dołącz kodem':1,'Wznów pokój':1,'Zaloguj':1,'Załóż konto':1,'Ranking':1,'Klasy':1,'Pokoje':1,'Graj online':1}
var plainButton=btn
btn=function(x,y,w,h,s,fn,color){
  plainButton(x,y,w,h,s,fn,color)
  if(!collect&&netLabels[s]&&w>90)netSign(x+w-15,y+14,7,color==gold||color==mint?navy:mint)
}
// The screen behind the ;try&it@on code.
function paintUnlock(){
  var W=cv.width,H=cv.height,w=M.min(760,W-52),x=(W-w)/2,y=portrait?250:190,all=heavyGames.every(function(i){return save.unlock&&save.unlock[i]})
  function put(list,on){save.unlock=save.unlock||{};list.forEach(function(i){if(on)save.unlock[i]=1;else delete save.unlock[i]});cardCache={};persist();dirty=true}
  box(0,0,W,H,'#101d2e')
  btn(26,22,146,52,'‹ Gry',function(){go('home')})
  txt('Zablokowane gry',W/2,portrait?124:62,40,mint)
  txt(tr('To urządzenie: ')+(deviceName()||tr('nieznany model'))+'  •  '+tr(weakDevice()?'za słabe na gry 3D':'obsługuje gry 3D'),W/2,portrait?176:112,21,white,'center',W-50)
  if(legacyDevice)return txt('W wersji Legacy nie ma gier 3D.',W/2,y+40,26,gold,'center',W-60)
  row(x,y,w,'Wszystkie naraz',all?'Włączone':'Wyłączone',function(){put(heavyGames,!all)},all?mint:null)
  heavyGames.forEach(function(i,n){
    var on=save.unlock&&save.unlock[i]
    row(x,y+92+n*86,w,names[i],on?'Włączona':'Wyłączona',function(){put([i],!on)},on?mint:null)
  })
  txt(hasWebgl()?'Na słabym urządzeniu gry 3D mogą się zacinać albo zamknąć aplikację.':'Ta przeglądarka nie ma grafiki 3D, więc gry się nie uruchomią.',W/2,y+380,19,'#afc3dc','center',W-50)
}

// ---- Games of 4.7 ----
// Suits belong here, because the menu icon needs them before the card games load.
function suitShape(s,x,y,r,color){
  c.fillStyle=color
  c.beginPath()
  if(s==2){c.moveTo(x,y-r);c.lineTo(x+r*.75,y);c.lineTo(x,y+r);c.lineTo(x-r*.75,y);c.closePath();c.fill();return}
  if(s==3){
    dot(x,y-r*.45,r*.44,color);dot(x-r*.47,y+r*.22,r*.44,color);dot(x+r*.47,y+r*.22,r*.44,color)
    c.beginPath();c.moveTo(x,y-r*.1);c.lineTo(x+r*.32,y+r);c.lineTo(x-r*.32,y+r);c.closePath();c.fill()
    return
  }
  var k=s==1?1:-1
  c.moveTo(x,y+k*r)
  c.bezierCurveTo(x-r*1.5,y-k*r*.15,x-r*.75,y-k*r*1.25,x,y-k*r*.4)
  c.bezierCurveTo(x+r*.75,y-k*r*1.25,x+r*1.5,y-k*r*.15,x,y+k*r)
  c.fill()
  if(!s){c.beginPath();c.moveTo(x,y);c.lineTo(x+r*.34,y+r);c.lineTo(x-r*.34,y+r);c.closePath();c.fill()}
}
addGame(72,'Pasjans',3,'Przekładaj karty malejąco na przemian czerwone i czarne. Zbierz każdy kolor od asa do króla.',{square:1,round:1,badge:function(){
  c.save();c.rotate(-.2);box(-32,-34,40,58,'#fffdf6',6);suitShape(1,-12,-4,12,'#d23b45');c.restore();c.save();c.rotate(.16);box(-4,-30,40,58,'#fffdf6',6,'#b9b3a4');suitShape(0,16,0,13,navy);c.restore()
}})
addGame(73,'Pająk',3,'Układaj karty malejąco. Pełny ciąg od króla do asa w jednym kolorze znika. Zbierz osiem ciągów.',{square:1,round:1,badge:function(){
  for(var i=0;i<4;i++){line(-10,0,-40,-26+i*17,'#cdd9ee',4);line(10,0,40,-26+i*17,'#cdd9ee',4)}dot(0,4,21,'#4b3b78');dot(-7,0,5,white);dot(7,0,5,white);dot(-7,1,2,navy);dot(7,1,2,navy)
}})
addGame(74,'Szukanie słów',2,'Znajdź słowa ukryte w siatce liter. Przeciągnij palcem od pierwszej do ostatniej litery.',{square:1,round:1,badge:function(){
  box(-38,-38,76,76,'#f6eedc',8);line(-24,-24,24,24,gold,20);'KOTASLWEB'.split('').forEach(function(q,i){txt(q+'',-24+i%3*24,-24+F(i/3)*24,19,navy)})
}})
addGame(75,'Wisielec',2,'Zgadnij słowo litera po literze. Każda zła litera przebija balon jeża. Balonów jest sześć.',{square:1,score:1,badge:function(){
  [[-20,-18,red],[20,-18,'#7db4ff'],[0,-27,gold]].forEach(function(q){line(0,20,q[0],q[1],white,2);dot(q[0],q[1],15,q[2])});box(-14,18,28,18,'#b98654',5)
}})
addGame(76,'Strzelanie bąbelkami',1,'Wyceluj palcem i puść. Trzy bąbelki w jednym kolorze pękają, a te pod nimi spadają.',{square:1,score:1,badge:function(){
  [[-24,-22,red],[0,-22,red],[24,-22,gold],[-12,-2,'#5b9dff'],[12,-2,gold],[0,28,gold]].forEach(function(q){dot(q[0],q[1],12,q[2]);dot(q[0]-4,q[1]-4,3,'rgba(255,255,255,.7)')})
}})
addGame(77,'Owocowa wieża',1,'Upuszczaj owoce do skrzynki. Dwa takie same łączą się w większy. Nie przekrocz czerwonej linii.',{square:1,score:1,badge:function(){
  box(-38,-20,76,58,'#a8683a',8);box(-32,-20,64,52,'#fff7e8',4);dot(-14,14,17,'#e23d3d');dot(17,18,13,'#ffb347');dot(4,-26,10,'#8f5bd6')
}})
addGame(78,'Mini golf',1,'Odciągnij palec i puść, żeby uderzyć piłkę. Zmieść się w normie uderzeń, żeby zdobyć 3 gwiazdki.',{square:1,badge:function(){
  dot(0,24,30,'#4fb868');line(8,20,8,-36,white,4);c.fillStyle=red;c.beginPath();c.moveTo(8,-38);c.lineTo(34,-27);c.lineTo(8,-16);c.fill();dot(8,22,6,'#1d3b26');dot(-14,24,7,white)
}})
stagePacks[78]=2
addGame(79,'Bilard',1,'Celuj palcem po stole, a potem przeciągnij pasek siły i puść. Wbij swoje bile, na końcu czarną.',{square:1,round:1,badge:function(){
  box(-42,-28,84,56,'#6d4024',9);box(-35,-21,70,42,'#23906a',4);dot(-16,4,9,white);dot(10,-6,9,'#1b1f2c');dot(10,-6,4,white);dot(24,8,9,gold)
}})
addGame(80,'Klejnoty',2,'Zamień dwa sąsiednie klejnoty, żeby ułożyć trzy w linii. Cztery lub pięć daje specjalny klejnot.',{square:1,score:1,badge:function(){
  [[-22,-18,'#ff5a6e'],[22,-18,'#36d399'],[0,20,'#4aa3ff']].forEach(function(q){c.fillStyle=q[2];c.beginPath();c.moveTo(q[0],q[1]-21);c.lineTo(q[0]+18,q[1]);c.lineTo(q[0],q[1]+21);c.lineTo(q[0]-18,q[1]);c.closePath();c.fill();dot(q[0]-5,q[1]-6,3,white)})
}})
addGame(81,'Parking',2,'Dotknij auta, żeby wyjechało. Jedzie tylko w stronę strzałki i musi mieć wolną drogę.',{square:1,badge:function(){
  box(-40,-30,46,26,'#ff6965',8);box(-28,-26,22,18,'rgba(20,30,60,.45)',4);box(8,-6,26,44,'#55c7ee',8);box(12,6,18,20,'rgba(20,30,60,.45)',4);arrow(20,-20,0,gold,14)
}})
addGame(82,'Kropki i kwadraty',3,'Rysuj kreski między kropkami. Kto zamknie kwadrat, ten go bierze i rysuje jeszcze raz.',{square:1,round:1,badge:function(){
  box(-26,-26,26,26,'#8fd0f5',3);line(-26,-26,0,-26,white,5);line(-26,-26,-26,0,white,5);line(0,-26,0,26,white,5);line(-26,0,26,0,white,5);seq(9,function(i){dot(-26+i%3*26,-26+F(i/3)*26,6,gold)})
}})
addGame(83,'Domino',3,'Dokładaj kostki z tą samą liczbą oczek. Rundę wygrywa ten, kto pierwszy pozbędzie się kostek. Gra się do 50 punktów.',{square:1,round:1,badge:function(){
  c.save();c.rotate(-.35);box(-20,-38,40,76,'#fffaf0',7);line(-14,0,14,0,'#b9ad95',3);dot(-9,-27,5,red);dot(9,-11,5,red);dot(0,-19,5,red);dot(-9,11,5,'#2f62c9');dot(9,11,5,'#2f62c9');dot(-9,27,5,'#2f62c9');dot(9,27,5,'#2f62c9');c.restore()
}})
addGame(84,'Zagadki szachowe',3,'Grasz białymi. Znajdź jedyny najlepszy ruch.',{square:1,score:1,badge:function(){
  for(var i=0;i<9;i++)box(-38+i%3*25,-38+F(i/3)*25,25,25,i%2?'#aa805d':'#f0dbb7',1);txt('♛',-1,0,56,navy);dot(27,-27,14,gold);txt('?',27,-26,22,navy)
}})
addGame(85,'Wykreślanka z hasłem',2,'Znajdź i skreśl wszystkie słowa z listy. Litery, które zostaną, ułożą się w ukryte hasło.',{square:1,round:1,badge:function(){
  box(-38,-38,76,76,'#f6eedc',8);'LASOKOKOT'.split('').forEach(function(q,i){txt(q+'',-24+i%3*24,-24+F(i/3)*24,20,i<3||i>5?'#b3a88f':navy)});line(-32,-24,32,-24,red,5);line(-32,24,32,24,red,5)
}})
addGame(86,'Krzyżówka',2,'Wybierz pole i wpisz odpowiedź na pytanie. Drugie dotknięcie skrzyżowania zmienia kierunek.',{square:1,round:1,badge:function(){
  for(var i=0;i<3;i++){box(-38+i*26,-13,24,24,'#fdf7ea',4);if(i!=1)box(-12,-39+i*26,24,24,'#cfe6ff',4)}txt('K',0,-26,18,navy);txt('O',-26,0,18,navy);txt('O',0,0,18,navy);txt('Ń',26,0,18,navy);txt('T',0,26,18,navy)
}})
normalOnly.push(75,76,77,80)
masterGames.push(79,82,83)
;[79,82,83].forEach(function(i){boardModes[i]=[['Z botem','bot'],['2 osoby','local'],['Online','online']]})
// Named variants in place of difficulty levels.
var packNames={72:['Dobieranie 1','Dobieranie 3'],73:['1 kolor','2 kolory','4 kolory']}
// Chess puzzles: four themes with pages of ten. D is theme*puzzlePages+page.
var puzzlePages=3,puzzleThemes=['Mat w 1','Mat w 2','Zdobądź przewagę','Mat w 3']
stagePacks[84]=puzzlePages*4
if(save.stages84===undefined)save.stages84=true
function puzzleButtons(vertical){
  var x=vertical?34:90,w=vertical?700:840,theme=F(D/puzzlePages),page=D%puzzlePages
  function pick(d){D=d;save.d84=d;L=save['l84'+d]||0;persist();dirty=true}
  puzzleThemes.forEach(function(q,i){btn(x+i*w/4,vertical?388:319,w/4-10,vertical?56:46,q,function(){pick(i*puzzlePages)},i==theme?mint:null)})
  if(!classic(84))seq(puzzlePages,function(i){btn(x+i*w/puzzlePages,vertical?456:378,w/puzzlePages-10,vertical?56:48,(i*10+1)+'–'+(i*10+10),function(){pick(theme*puzzlePages+i)},i==page?mint:null)})
}
// The number of the first stage in the chosen pack, less one.
function packStart(){return id==84?D%puzzlePages*10:stagePacks[id]?D*10:0}
function stageWord(){return id==84?'Zagadka':'Etap'}

// ---- Big games of 5.0 ----
// The long games keep one career each, so they have no stages and one level.
function addBig(i,name,group,text,badge,extra){
  extra=extra||{}
  extra.square=1;extra.round=1;extra.single=1;extra.badge=badge
  addGame(i,name,group,text,extra)
  save['stages'+i]=false
}
if(!legacyDevice){
  addBig(87,'Rajd Orbity 3D',1,'Ścigaj się z pięcioma rywalami za dnia, nocą i w deszczu. Za nagrody ulepszaj auto.',function(){
    c.fillStyle='#4a5568';c.beginPath();c.moveTo(-44,42);c.lineTo(-10,-30);c.lineTo(10,-30);c.lineTo(44,42);c.fill();line(0,-22,0,-8,white,4);line(0,24,0,40,white,6)
    box(-25,-8,50,26,red,8);box(-17,-20,34,16,'#9fe0ff',6);dot(-18,20,8,navy);dot(18,20,8,navy);dot(-18,4,4,gold);dot(18,4,4,gold)
  })
  addBig(88,'Kosmiczny pilot 3D',1,'Lataj między planetami, woź towary, walcz z piratami i rozbudowuj swój statek.',function(){
    dot(22,-20,22,'#8a6bff');c.save();c.translate(22,-20);c.rotate(-.4);c.scale(1,.25);c.strokeStyle=gold;c.lineWidth=7;c.beginPath();c.arc(0,0,34,0,TA);c.stroke();c.restore()
    c.fillStyle='#e8edf5';c.beginPath();c.moveTo(-40,34);c.lineTo(10,-4);c.lineTo(-12,38);c.fill();dot(-28,36,7,'#ff9a3c');dot(-36,40,5,gold)
  })
  addGame(89,'Labirynt strażnika 3D',1,'Zwiedzaj korytarze oczami bohatera. Znajdź klucze i skarby, rozwiąż zagadki i omijaj roboty.',{square:1,badge:function(){
    c.fillStyle='#3a4a6a';c.beginPath();c.moveTo(-44,-42);c.lineTo(-16,-16);c.lineTo(-16,18);c.lineTo(-44,44);c.fill();c.beginPath();c.moveTo(44,-42);c.lineTo(16,-16);c.lineTo(16,18);c.lineTo(44,44);c.fill();box(-16,-16,32,34,'#1a2438')
    dot(0,-3,11,'#c8d2e2');dot(0,-3,5,red);line(-44,44,-16,18,mint,3);line(44,44,16,18,mint,3)
  }})
  stagePacks[89]=3
}
addBig(90,'Kroniki Orbity',3,'Przygoda z fabułą: cztery miasta, pięć jaskiń, drużyna, ekwipunek i walki turowe.',function(){
  line(-26,30,20,-26,'#dfe6f2',9);line(-34,14,-12,34,gold,8);line(-28,32,-38,42,'#8a5a34',9);c.fillStyle='#3f7ad0';c.beginPath();c.moveTo(4,-4);c.lineTo(40,-4);c.lineTo(38,22);c.lineTo(22,42);c.lineTo(6,22);c.fill();txt('★',22,15,24,gold)
})
addBig(91,'Talia bohatera',3,'Buduj talię i walcz kartami. Trzy postacie, trzy akty, rozwidlona mapa i artefakty.',function(){
  [[-.35,'#a8433c',-18],[0,'#2f6a9e',0],[.35,'#8a6a1e',18]].forEach(function(q){c.save();c.translate(q[2],4);c.rotate(q[0]);box(-17,-34,34,58,'#f3e6cc',6);box(-13,-30,26,50,q[1],4);c.restore()});line(-9,16,9,-14,white,5);txt('★',0,-34,20,gold)
})
addGame(92,'Wyspa skarbów',1,'Czterdzieści etapów w czterech krainach. W każdej zdobywasz nową umiejętność i walczysz z bossem.',{scene:1,panel:['Lewo','Prawo','Skok'],badge:function(){
  c.fillStyle='#f0c566';c.beginPath();c.arc(0,48,42,PI,TA);c.fill();line(6,12,-4,-26,'#8a5a34',8);for(var i=0;i<4;i++){var a=-PI+i*PI/3;line(-4,-26,-4+cos(a)*26,-26+sin(a)*16+6,'#3fae5a',8)}box(-28,16,26,20,'#a8602c',4);box(-28,16,26,7,gold,3)
}})
stagePacks[92]=4
addBig(93,'Miasto Orbity',3,'Buduj drogi, domy i sklepy. Zadbaj o prąd, wodę, podatki i zadowolenie mieszkańców.',function(){
  box(-38,-8,20,46,'#e8b98a',2);box(-14,-36,26,74,'#cfd8e6',2);box(16,-18,22,56,'#7fb4ea',2);for(var i=0;i<12;i++)box(-9+i%2*10,-29+F(i/2)*10,6,6,i%3?gold:'#5a6478');line(-42,40,42,40,'#59647a',8)
})
addBig(94,'Kolejowe imperium',3,'Układaj tory i rozjazdy, kupuj pociągi, woź ludzi i towary i otwieraj nowe linie.',function(){
  line(-42,34,42,34,'#8a5a34',6);box(-34,-4,46,28,red,6);box(8,-26,26,50,'#a8342c',5);box(13,-20,16,16,'#9fe0ff',3);box(-28,-22,12,20,'#3a4254',3);dot(-22,-32,9,'#dfe6f2');[-24,-4,20].forEach(function(x){dot(x,26,10,navy);dot(x,26,4,gold)})
})
addBig(95,'Królestwa',3,'Zakładaj miasta, prowadź badania, armie i dyplomację. Z botami albo we dwoje.',function(){
  [[-18,-14,'#5fa854'],[18,-14,'#d8cf6a'],[0,16,'#2f74b8']].forEach(function(q){c.fillStyle=q[2];c.beginPath();for(var i=0;i<6;i++){var a=PI/6+i*PI/3;c.lineTo(q[0]+cos(a)*20,q[1]+sin(a)*20)}c.fill()})
  c.fillStyle=gold;c.beginPath();[[-20,10],[-20,-14],[-9,-3],[0,-20],[9,-3],[20,-14],[20,10]].forEach(function(p){c.lineTo(p[0],p[1])});c.fill()
})
addBig(96,'Fabryka',3,'Stawiaj wiertnice, taśmy, maszyny i ramiona robotów. Zamówienia odblokowują nowe technologie.',function(){
  box(-42,18,84,18,'#4a5568',8);[-30,-10,10,30].forEach(function(x){dot(x,27,6,'#8a94a8')});box(-34,0,20,16,'#cfd8e6',3);box(-2,0,20,16,'#4fc07a',3);line(28,-38,28,-16,gold,7);line(28,-38,6,-30,gold,7);dot(6,-28,6,'#ffe9a8')
})
addBig(97,'Arena czołgów',1,'Jedź czołgiem przez arenę, odbijaj pociski od ścian i zbieraj bonusy. Do trzech botów, sześć map.',function(){
  box(-40,6,80,24,'#2a3142',11);[-26,-9,9,26].forEach(function(x){dot(x,18,7,'#77839a')});box(-28,-12,54,22,'#3fb6ff',8);box(-12,-27,32,18,'#2f8fd0',7);line(18,-19,44,-27,'#dfe6f2',7);dot(-32,-30,7,'#ffcf50');dot(-20,-38,4,red)
})
addBig(98,'Rysuj i zgaduj',2,'Zgadnij, co powstaje na kartce, i ułóż hasło z liter. Z botami albo we dwoje: jedno rysuje, drugie zgaduje.',function(){
  box(-36,-36,58,72,'#fffdf6',6);c.strokeStyle='#2f8a4a';c.lineWidth=5;c.beginPath();c.arc(-8,2,15,0,TA);c.stroke();line(-8,17,-8,28,'#8a5a34',5);c.save();c.translate(20,2);c.rotate(.6);box(-6,-36,12,50,gold,2);box(-6,-42,12,8,'#ff8ad8',3);c.fillStyle='#f4dfbd';c.beginPath();c.moveTo(-6,14);c.lineTo(0,28);c.lineTo(6,14);c.fill();c.restore()
})
addBig(99,'Statek w kosmosie',1,'Załoga woła polecenia, a Ty obsługujesz przyciski, przełączniki i suwaki. Zdąż, zanim statek się rozpadnie.',function(){
  box(-40,-34,80,68,'#26364f',12);dot(-20,-12,12,red);dot(-23,-16,3,white);box(6,-22,26,18,'#2f8a5a',9);dot(23,-13,8,mint);for(var i=0;i<5;i++)box(-32+i*13,10,11,15,i==3?gold:'#50648a',3)
})
