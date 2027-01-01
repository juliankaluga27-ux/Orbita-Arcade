var titleTaps=0,lastTitleTap=0,tourPage=0
var episodeIndex=0,episodePlaying=false,episodeTime=0,episodeStarted=0
var episodeTitles=['Lisek i zagubiony lampion','Lisek i most po deszczu']
names.push('Wyspa Sprężyn','Ptak i rury','Kreska')
desc.push('Przytrzymaj kierunek i skacz. Sprężyny wybijają wysoko. Znajdź flagę na końcu wyspy.',
  'Dotknij, aby wzlecieć. Przeleć przez otwór między rurami. Zagraj na rekord.',
  'Dotknij ekranu, kiedy biała kreska znajdzie się w zielonym polu.')
scoreGames.push(30,31)

// Numbers 29-31 belong to Hacket. New public games follow them, so saved results keep their keys.
var publicGames=seq(29,function(i){return i})
var badges={},touchPanel={},ownScene=[],singleLevel=[11]
// The games added in 3.5 have one normal level. Some of them offer more packs of stages instead.
var normalOnly=[35,36,37,38,40,41,42,44,45,46,47,48,49,50,57],stagePacks={34:2,39:2,43:4,51:3,52:3,53:3,54:3}
// Games with a rival (and Unblock) offer the Master level, kept as difficulty 4.
// Long games with their own saved progress and menu.
var bigGames=[87,88,90,91,93,94,95,96,97,98,99]
var masterGames=[1,9,15,18,24,33,55,56,58]
function isPublic(i){return publicGames.indexOf(i)>=0}
function addGame(i,name,group,text,extra){
  names[i]=name
  desc[i]=text
  groups[i]=group
  publicGames.push(i)
  if(extra.square)square[i]=512
  if(extra.score)scoreGames.push(i)
  if(extra.round)roundGames.push(i)
  if(extra.single)singleLevel.push(i)
  if(extra.panel)touchPanel[i]=extra.panel
  if(extra.scene)ownScene.push(i)
  if(extra.badge)badges[i]=extra.badge
}
addGame(32,'Kolorowe fiolki',2,'Przelewaj kolory między fiolkami. Zbierz w każdej fiolce tylko jeden kolor.',{square:1})
addGame(33,'Cztery w rzędzie',3,'Wrzucaj żetony do kolumn. Ułóż cztery w linii poziomo, pionowo lub na skos, zanim zrobi to rywal.',{square:1,round:1})
addGame(34,'Zdradliwe komnaty',1,'Dojdź do drzwi. Podłoga znika, kolce wyskakują, piły jeżdżą, a drzwi potrafią uciec. Zapamiętuj pułapki.',{scene:1,panel:['Lewo','Prawo','Skok'],badge:function(){
  box(-14,-36,42,72,gold,8);box(-6,-26,26,62,'#7a4a25',4);dot(14,8,4,gold)
  for(var i=0;i<3;i++)arrow(-38+i*14,30,-PI/2,red,12)
}})
addGame(35,'Lot na linie',1,'Przytrzymaj, żeby pajączek złapał nić. Puść, kiedy bujnie się do przodu. Doleć do liścia.',{scene:1,panel:'Trzymaj, by złapać nić. Puść, by polecieć.',badge:function(){
  line(-30,-42,16,14,white,4);dot(-30,-42,8,gold);dot(16,18,20,'#9a6bff');dot(10,14,5,white);dot(23,14,5,white)
}})
addGame(36,'Trzy tory',1,'Przesuwaj palcem w bok, by zmienić tor, w górę, by skoczyć, i w dół, by zrobić wślizg. Łap tarczę i magnes.',{score:1,scene:1,panel:'Przesuń palcem: w bok, w górę albo w dół',badge:function(){
  line(-38,40,-10,-38,white,4);line(38,40,10,-38,white,4);line(-13,40,-3,-38,mint,3);line(13,40,3,-38,mint,3);dot(0,14,13,gold)
}})
addGame(37,'Skoczna wieża',1,'Dotknij, żeby skoczyć na nadjeżdżające piętro. Złote daje premię, serce ratuje przed zepchnięciem.',{score:1,scene:1,panel:'Dotknij, aby skoczyć',badge:function(){
  for(var i=0;i<4;i++)box(-32+i%2*8,24-i*15,56,13,palette[i],4);dot(-2,-34,12,gold)
}})
addGame(38,'Drift nad chmurami',1,'Auto jedzie w prawo. Trzymaj palec, żeby skręcić w lewo. Zbieraj kryształy i korzystaj z turbo.',{score:1,scene:1,panel:'Trzymaj: w lewo. Puść: w prawo.',badge:function(){
  line(-34,38,4,2,'#7e8fb2',22);line(4,2,-22,-34,'#7e8fb2',22);box(-9,-12,22,22,red,6)
}})
addGame(39,'Szalony łazik',1,'Gaz i hamulec prowadzą łazik przez wertepy. W powietrzu obracają go. Zbieraj gwiazdki, a od etapu 11 jeździj po Księżycu.',{scene:1,panel:['Hamulec','Gaz'],badge:function(){
  box(-30,-14,60,24,mint,8);box(-10,-30,30,20,white,6);dot(-20,18,14,navy);dot(20,18,14,navy);dot(-20,18,6,white);dot(20,18,6,white)
}})
addGame(40,'Wodna zjeżdżalnia',1,'Przesuwaj palcem w lewo i w prawo. Łap strzałki, wyprzedzaj, omijaj boje, a na zakręcie przeskocz brzeg.',{scene:1,panel:'Przesuwaj palcem w lewo i w prawo',badge:function(){
  line(-28,-40,-8,0,'#5bc8ff',26);line(-8,0,-28,42,'#5bc8ff',26);dot(-9,2,12,gold)
}})
addGame(41,'Tor Orbity',1,'Auto samo przyspiesza. Trzymaj lewą lub prawą stronę, żeby skręcać. Łap turbo, omijaj olej i przejedź trzy okrążenia.',{scene:1,panel:['Lewo','Prawo'],badge:function(){
  c.strokeStyle='#8794ab';c.lineWidth=16;c.beginPath();c.arc(0,0,30,0,TA);c.stroke();box(20,-10,18,20,red,5)
}})
addGame(42,'Blokowa mozaika',2,'Przeciągaj kształty na planszę. Pełny rząd lub kolumna znika. Bomba czyści pola dookoła, a gwiazda daje premię.',{square:1,score:1,badge:function(){
  box(-36,-36,34,34,gold,6);box(2,-36,34,34,gold,6);box(-36,2,34,34,mint,6);box(2,2,34,34,'rgba(255,255,255,.2)',6)
}})
addGame(43,'Podchwytliwe pytania',2,'Zagadki z haczykiem. Dotykaj, przesuwaj, przytrzymuj, a czasem po prostu poczekaj.',{square:1,badge:function(){
  dot(0,-6,34,gold);txt('?',0,-4,48,navy);box(-10,30,20,10,white,4)
}})
addGame(44,'Wąż liczb',1,'Prowadź węża palcem. Zjadaj liczby nie większe niż głowa. Równe się łączą. Łap turbo, tarczę i ×2.',{score:1,scene:1,panel:'Prowadź palcem także tutaj',badge:function(){
  box(-40,10,26,26,mint,6);box(-16,0,30,30,gold,6);box(8,-28,34,34,red,7);txt('8',25,-10,24)
}})
addGame(45,'Czarna dziura',1,'Prowadź dziurę palcem. Połykaj przedmioty mniejsze od niej i rośnij. Łap magnes, turbo i dodatkowy czas.',{score:1,scene:1,panel:'Prowadź palcem także tutaj',badge:function(){
  dot(0,6,34,'#a891ff');dot(0,6,27,'#05060d');box(-8,-40,18,18,gold,4)
}})
addGame(46,'Ewolucja stworków',2,'Przeciągnij stworka na takiego samego, żeby powstał nowy gatunek. Wykonuj zlecenia i otwieraj złote jajka.',{square:1,round:1,badge:function(){
  dot(0,4,31,'#8ddc5a');dot(-11,-4,9,white);dot(11,-4,9,white);dot(-10,-3,4,navy);dot(12,-3,4,navy);line(-12,-24,-20,-40,'#8ddc5a',6);line(12,-24,20,-40,'#8ddc5a',6)
}})

addGame(47,'Kosmiczny górnik',1,'Steruj statkiem krótkimi zrywami. Zbierz wszystkie kryształy i wyląduj powoli w bazie. Pilnuj paliwa.',{scene:1,panel:['Lewo','Prawo','Ciąg'],badge:function(){
  dot(0,-8,20,'#e9eefc');dot(0,-12,10,'#4fb7ff');line(-12,8,-20,26,white,4);line(12,8,20,26,white,4);box(-34,28,68,8,mint,3)
}})
addGame(48,'Leśny łucznik',1,'Odciągnij palec jak cięciwę i puść. Trafiaj w środek ruchomej tarczy. Wiatr znosi strzałę, a balon daje dodatkową.',{score:1,scene:1,panel:'Odciągnij palec i puść',badge:function(){
  dot(8,0,32,'#f5f5f5');dot(8,0,21,'#5b9dff');dot(8,0,10,gold);line(-42,14,6,1,'#8a5a33',5)
}})
addGame(49,'Podwodny nurek',1,'Prowadź nurka palcem. Zbieraj skarby, omijaj meduzy i wracaj na łódź, zanim skończy się powietrze.',{scene:1,panel:'Prowadź palcem także tutaj',badge:function(){
  box(-32,-4,52,24,'#24364f',11);dot(22,6,15,'#ffd3a6');box(16,-2,20,13,'#7fe3ff',4);dot(24,-24,6,'#bdefff');dot(34,-36,4,'#bdefff')
}})
addGame(50,'Rytm świateł',1,'Dotykaj torów, gdy kółka wchodzą w obręcze. Każdy etap ma własną melodię. Długa seria mnoży punkty.',{score:1,scene:1,panel:['1','2','3','4'],badge:function(){
  ;[red,gold,mint,'#a891ff'].forEach(function(q,i){dot(-30+i*20,-20+i%3*20,10,q)});line(-40,34,40,34,white,4)
}})
addGame(51,'Magazynier robot',2,'Przesuwaj palcem albo dotykaj pól. Robot pcha skrzynie na zielone znaki, ale nie umie ich ciągnąć.',{square:1,badge:function(){
  box(-34,-6,34,34,'#d08a45',5,'#7c4a20');box(6,-16,30,44,'#5b7cff',7);dot(15,-4,4,white);dot(27,-4,4,white)
}})
addGame(52,'Promień i lustra',2,'Dotykaj luster, żeby je obrócić. Promień musi przejść przez wszystkie kryształy.',{square:1,badge:function(){
  line(-40,20,6,20,'#ff6b8a',6);line(6,20,6,-38,'#ff6b8a',6);line(-10,36,24,4,'#7fd8ff',8);dot(6,-28,9,gold)
}})
addGame(53,'Połącz rury',2,'Dotykaj rur, żeby je obrócić. Doprowadź wodę ze źródła do każdego kwiatka.',{square:1,badge:function(){
  line(-38,14,0,14,'#55c8ff',14);line(0,14,0,-16,'#55c8ff',14);for(var i=0;i<5;i++)dot(cos(i*TA/5)*12,sin(i*TA/5)*12-24,8,'#ff8fc4');dot(0,-24,7,gold)
}})
addGame(54,'Obrazki z liczb',2,'Liczby mówią, ile pól pod rząd zamalować w wierszu i kolumnie. Odkryj ukryty obrazek.',{square:1,badge:function(){
  for(var i=0;i<16;i++)box(-36+i%4*18,-36+F(i/4)*18,16,16,31582>>i&1?mint:'rgba(255,255,255,.25)',3)
}})
addGame(55,'Bitwa morska',3,'Ustaw flotę i zatop statki rywala. Po trafieniu strzelasz jeszcze raz. Statki nie stykają się ze sobą.',{square:1,round:1,badge:function(){
  box(-36,4,72,20,'#8ea3bd',9);box(-12,-14,24,18,'#e6eef8',4);line(0,-14,0,-34,white,4);line(-40,32,40,32,'#4fb7ff',6)
}})
addGame(56,'Czarne i białe',3,'Zamknij pionki rywala między swoimi, a zmienią kolor. Wygrywa ten, kto ma ich na końcu więcej.',{square:1,round:1,badge:function(){
  box(-38,-38,76,76,'#1f6d58',9);dot(-17,-17,15,white);dot(17,-17,15,navy);dot(-17,17,15,navy);dot(17,17,15,white)
}})
addGame(57,'Obrona ogrodu',3,'Sadź rośliny przy ścieżce i ulepszaj je. Nie wpuść szkodników do domu. Fale stają się coraz silniejsze.',{square:1,score:1,badge:function(){
  box(-40,18,80,14,'#d9b483',4);box(-22,-26,20,42,'#3f9e54',9);dot(18,10,12,'#b05a7a');dot(22,6,3,white)
}})
addGame(58,'Cymbergaj',1,'Przesuwaj tłuk po swojej połowie i wbij krążek do bramki rywala. Gra się do pięciu punktów.',{scene:1,round:1,panel:'Przesuwaj palcem także tutaj',badge:function(){
  box(-42,-30,84,60,'#e9f4fb',10);line(0,-30,0,30,red,3);dot(-24,6,13,'#21b89a');dot(26,-6,13,red);dot(4,8,8,navy)
}})

// Twelve logic games of 4.2. Boards that need one solution come ready from logic-generator.js.
addGame(59,'Sumy w ramkach',2,'Wpisz cyfry. W rzędzie, kolumnie i ramce nie mogą się powtarzać. Mała liczba to suma całej ramki.',{square:1,badge:function(){
  box(-36,-36,72,72,'#fdf1d8',8);line(-28,-28,28,-28,'#8a2f4d',4);line(-28,-28,-28,28,'#8a2f4d',4);line(28,-28,28,28,'#8a2f4d',4);line(-28,28,28,28,'#8a2f4d',4);txt('7',-14,-12,20,'#8a2f4d');txt('3',6,8,38,navy)
}})
addGame(60,'Większe i mniejsze',2,'Wpisz cyfry bez powtórek w rzędzie i kolumnie. Znaki pokazują, która z sąsiednich liczb jest większa.',{square:1,badge:function(){
  box(-42,-18,34,36,'#fdf1d8',7);box(10,-18,34,36,'#fdf1d8',7);txt('2',-25,1,28,navy);txt('5',27,1,28,navy);txt('<',1,0,32,gold)
}})
addGame(61,'Słońca i księżyce',2,'W każdym rzędzie i kolumnie ma być tyle samo słońc co księżyców. Nigdy trzy takie same obok siebie.',{square:1,badge:function(){
  dot(-18,-10,20,gold);dot(18,14,21,'#cfe0ff');dot(27,8,17,'#30457a')
}})
addGame(62,'Waga i kształty',2,'Każdy kształt waży od 1 do 9. Ustaw ich wagi tak, żeby wszystkie wagi były w równowadze.',{square:1,badge:function(){
  line(-36,0,36,0,'#dfe8f7',6);line(0,0,0,34,'#dfe8f7',6);dot(-24,-17,13,red);box(12,-29,25,25,mint,4);box(-18,32,36,6,'#dfe8f7',3)
}})
addGame(63,'Kolorowe ścieżki',2,'Połącz pary tych samych kropek. Linie nie mogą się krzyżować i muszą zapełnić całą planszę.',{square:1,badge:function(){
  line(-30,-26,-30,24,red,13);line(-36,24,14,24,red,13);line(-4,-26,34,-26,'#4f9dff',13);line(30,-26,30,24,'#4f9dff',13);dot(-30,-26,12,red);dot(12,24,12,red);dot(-6,-26,12,'#4f9dff');dot(30,24,12,'#4f9dff')
}})
addGame(64,'Mosty na wyspach',2,'Przesuń palcem od wyspy do wyspy. Liczba mówi, ile mostów ma wyspa. Połącz wszystkie, najwyżej dwoma mostami.',{square:1,badge:function(){
  line(-26,-6,26,-6,'#e2b274',6);line(-26,6,26,6,'#e2b274',6);dot(-27,0,18,'#f6edd4');dot(27,0,18,'#4fae62');txt('3',-27,1,22,navy);txt('2',27,1,22)
}})
addGame(65,'Jedną kreską',2,'Narysuj cały kształt bez odrywania palca. Każdą linią możesz przejść tylko raz.',{square:1,badge:function(){
  line(-28,28,28,28,mint,7);line(-28,28,-28,-10,mint,7);line(28,28,28,-10,mint,7);line(-28,-10,28,-10,mint,7);line(-28,-10,0,-38,mint,7);line(28,-10,0,-38,mint,7);dot(-28,28,8,gold)
}})
addGame(66,'Lodowy labirynt',2,'Pingwin ślizga się, aż trafi na skałę albo brzeg. Doprowadź go do igloo.',{square:1,badge:function(){
  box(-40,-38,80,76,'#c9eafb',10);dot(-4,2,25,'#22314f');dot(-2,8,17,white);dot(-12,-7,4,white);dot(4,-7,4,white);arrow(2,1,0,'#ff9b45',8)
}})
addGame(67,'Tajny szyfr',2,'Odgadnij ukryte kolory. Po każdej próbie widać, ile jest na swoim miejscu, a ile pasuje gdzie indziej.',{square:1,round:1,badge:function(){
  for(var i=0;i<4;i++){dot(-33+i*22,-10,10,[red,'#4f9dff',gold,mint][i]);dot(-33+i*22,18,10,i==1?'rgba(255,255,255,.3)':[gold,0,red,mint][i])}
}})
addGame(68,'Wieża z krążków',2,'Przenieś wszystkie krążki na słupek z napisem CEL. Większy krążek nie może leżeć na mniejszym.',{square:1,badge:function(){
  box(-4,-38,8,64,'#b98654',4);box(-40,26,80,9,'#8a5a33',4);box(-34,8,68,17,red,8);box(-25,-11,50,17,gold,8);box(-16,-30,32,17,mint,8)
}})
addGame(69,'Namioty i drzewa',2,'Przy każdym drzewie postaw jeden namiot. Namioty nie mogą się stykać. Liczby mówią, ile ich jest w rzędzie i kolumnie.',{square:1,badge:function(){
  box(-29,8,8,24,'#7a4a25',2);dot(-25,-6,21,'#38924f');c.fillStyle='#ff8b3d';c.beginPath();c.moveTo(20,-16);c.lineTo(44,30);c.lineTo(-4,30);c.closePath();c.fill()
}})
addGame(70,'Latarnie',2,'Oświetl każde pole. Lampy świecą w prostych liniach i nie mogą świecić na siebie. Liczba to lampy obok ściany.',{square:1,badge:function(){
  box(-42,-9,84,18,'#ffe28a',5);box(-9,-40,18,80,'#ffe28a',5);dot(0,0,18,white);dot(0,0,12,'#ffb52e')
}})
addGame(71,'MultiplicatingKid',2,'Tabliczka mnożenia na czas, gra z multiplicatingkid.pl. Wybierz dobry wynik. Masz trzy życia, a czasu jest coraz mniej.',{square:1,score:1,badge:function(){
  // The logo of multiplicatingkid.pl, drawn from its favicon (64 units wide).
  c.save()
  c.scale(1.42,1.42)
  var sky=c.createLinearGradient(-24,-24,24,24)
  sky.addColorStop(0,'#5b8cff')
  sky.addColorStop(1,'#ff63c3')
  box(-32,-32,64,64,'#070b1d',16)
  box(-26,-26,52,52,sky,14)
  dot(-12,-12,5,'#ffd166')
  dot(12,12,5,'#ffd166')
  c.lineCap='round'
  line(-10,10,10,-10,'#fff',7)
  line(-10,-10,10,10,'#fff',7)
  line(-14,18,14,18,'rgba(7,11,29,.35)',5)
  c.restore()
}})
normalOnly.push(71)
// Its stages stay hidden until a Hacket code brings them back.
if(!save.kidStages){
  save.stages71=false
  if(save.boardMode71=='stages')save.boardMode71='bot'
}

// Sudoku keeps its stages and adds random boards without end.
roundGames.push(14)
if(save.stages14===undefined)save.stages14=true

// Best results from the former easy, normal and hard levels move to the only level that is left.
if(!save.normal36){
  normalOnly.forEach(function(i){
    for(var l=-1;l<10;l++)for(var d=0;d<3;d+=2){
      var name=l<0?'best21-'+i+'-':'',from=name?name+d:key(i,d,l),to=name?name+1:key(i,1,l)
      if(save[from])save[to]=M.max(save[to]||0,save[from])
    }
  })
  save.normal36=1
  persist()
}
function bonusIcon(kind,x,y,s){
  var look={shield:['#5bc8ff','O'],magnet:['#ff6965','U'],turbo:[gold,'»'],twice:['#c583ff','×2'],time:['#8ddc5a','+10'],grow:['#ff9ad0','+'],gem:[mint,'◆'],heart:['#ff9ad0','+1']}[kind]
  dot(x,y,s,'rgba(255,255,255,.35)')
  dot(x,y,s*.82,look[0])
  txt(look[1],x,y+1,s*(look[1].length>2?.62:.9),navy)
}

// Portrait controls below the picture: named buttons, or one wide area with an instruction.
function paintTouchPanel(panel){
  var y=700+padInset()
  if(typeof panel=='string'){
    box(27,y,714,115,'#213955',22)
    txt(panel,384,y+58,24,mint,'center',665)
    return
  }
  var w=738/panel.length
  panel.forEach(function(q,i){
    var last=i==panel.length-1
    box(22+i*w,y,w-15,123,last?gold:'#315778',20)
    txt(q,14+i*w+w/2,y+61,30,last?navy:white)
  })
}
function panelX(panel,x){
  if(typeof panel=='string')return (x-96)/.5625
  if(panel.length==3)return x<264?87:x<510?214:890
  if(panel.length==4)return 287+limit(F((x-14)/185),0,3)*150
  return x<384?200:824
}
// Landscape buttons drawn over the picture, in the same places as input reads them.
function paintPads(panel){
  if(portrait)return
  if(panel.length==3){
    box(27,655,126,87,fade,23);arrow(90,698,PI,white,24)
    box(173,655,126,87,fade,23);arrow(236,698,0,white,24)
    box(794,655,200,87,fade,23);txt(panel[2],894,699,28,gold)
  }else{
    box(27,655,200,87,fade,23);txt(panel[0],127,699,26)
    box(794,655,200,87,fade,23);txt(panel[1],894,699,26,gold)
  }
}
// Digits 1 to n with undo and delete, beside the board or below it in portrait.
function digitPad(n,write,undo){
  seq(n,function(i){btn(846+i%2*82,196+F(i/2)*78,74,68,i+1,function(){write(i+1)})})
  btn(846,452,156,58,'Wymaż',function(){write(0)})
  btn(846,524,156,58,'Cofnij',undo)
}
function heldKeys(){return Object.keys(active).map(function(k){return active[k][0]})}

// Board games share one row: bot, stages, two people on one device, two people over InkDeck.
var boardModes={
  1:[['Z botem','bot'],['Etapy','stages'],['2 osoby','local'],['Online','online']],
  23:[['Z botami','bot'],['Etapy','stages'],['2 osoby','local'],['Online','online']],
  24:[['Z botem','bot'],['Etapy','stages'],['2 osoby','local'],['Online','online']],
  15:[['Z botem','bot'],['Etapy','stages'],['2 osoby','local'],['Online','online']],
  16:[['Z botem','bot'],['Etapy','stages'],['2 osoby','local'],['Online','online']],
  33:[['Z botem','bot'],['Etapy','stages'],['2 osoby','local'],['Online','online']],
  55:[['Z botem','bot'],['2 osoby','local'],['Online','online']],
  56:[['Z botem','bot'],['2 osoby','local'],['Online','online']],
  58:[['Z botem','bot'],['2 osoby','local'],['Online','online']],
  71:[['Na rekord','bot'],['Etapy','stages'],['Online','online']]
}
// Draughts rules: long kings fly along the whole diagonal, most makes the largest capture obligatory.
var draughtsVariants=[
  {name:'Polskie 8×8',size:8,long:true,most:true,king:'dama lata'},
  {name:'Polskie 10×10',size:10,long:true,most:true,king:'dama lata'},
  {name:'Proste 8×8',size:8,long:false,most:false,king:'dama o 1 pole'}
]
function draughtsRules(){return draughtsVariants[save.draughts||0]||draughtsVariants[0]}
function rulesButton(x,y,w,h){
  btn(x,y,w,h,'Zasady: '+draughtsRules().name+', '+draughtsRules().king,function(){
    save.draughts=((save.draughts||0)+1)%draughtsVariants.length
    persist()
    dirty=true
  })
}
// The engine games offer a fourth strength, chosen as an approximate Elo rating.
var eloLow=400,eloHigh=2200
function hasElo(i){return i==18||i==15&&classic(15)}
function customElo(){return D==3&&hasElo(id)&&!pairMode()}
// Stockfish reaches further than the Orbita engine.
function eloTop(){var k=id==18&&typeof stockfishPick=='function'?stockfishPick():0;return k==19?3150:k==10?2850:eloHigh}
function eloOf(i){return save['elo'+i]||1000}
function setElo(value){
  save['elo'+id]=limit(R(value/50)*50,eloLow,eloTop())
  persist()
  dirty=true
}
function eloRow(x,y,h){
  btn(x,y,100,h,'− 100',function(){setElo(eloOf(id)-100)})
  btn(x+110,y,200,h,'Elo '+eloOf(id),function(){
    askOrbita('Elo bota ('+eloLow+'–'+eloTop()+')','elo',function(value){if(+value)setElo(+value)})
  },mint)
  btn(x+320,y,100,h,'+ 100',function(){setElo(eloOf(id)+100)})
}
function boardMode(){
  return save['boardMode'+id]||(save['stages'+id]?'stages':'bot')
}
function pairMode(){
  return !!boardModes[id]&&boardMode()=='local'
}
function boardModeButtons(vertical){
  var options=boardModes[id]
  if(!options)return
  if(id==71&&!save.kidStages)options=options.filter(function(q){return q[1]!='stages'})
  var w=(vertical?714:776)/options.length
  options.forEach(function(option,i){
    btn((vertical?34:193)+i*w,vertical?540:23,w-10,vertical?60:55,option[0],function(){
      if(option[1]=='online'&&id!=71)return openLive(id)
      save['boardMode'+id]=option[1]
      inkModeFor=option[1]=='online'?id:-1
      if(option[1]!='online')chooseMode(option[1]=='stages')
      persist()
      dirty=true
    },boardMode()==option[1]?gold:null)
  })
}

// Search ignores Polish diacritics and matches the name, the category and the description.
var searchBox=document.getElementById('game-search'),searchField=searchBox.getElementsByTagName('input')[0]
var searchClear=searchBox.getElementsByTagName('button')[0],searchText=''
function plain(s){
  return s.toLowerCase().replace(/[ąćęłńóśźż]/g,function(q){return 'acelnoszz'.charAt('ąćęłńóśźż'.indexOf(q))})
}
function listedGames(){
  var words=plain(searchText).split(/\s+/).filter(Boolean)
  if(words.length){
    var ranked=publicGames.map(function(i){
      var title=plain(names[i]),all=title+' '+plain(labels[groups[i]]+' '+desc[i])+(english()?' '+plain(tr(names[i])+' '+tr(labels[groups[i]])+' '+tr(desc[i])):'')
      var ok=words.every(function(q){return all.indexOf(q)>=0})
      if(english())title=plain(tr(names[i]))
      return [i,!ok?-1:title.indexOf(words[0])==0?3:words.every(function(q){return title.indexOf(q)>=0})?2:1]
    }).filter(function(q){return q[1]>0})
    // Array order breaks ties, because old engines do not sort stably.
    return ranked.sort(function(a,b){return b[1]-a[1]||a[0]-b[0]}).map(function(q){return q[0]})
  }
  if(category==4)return (save.recent||[]).filter(isPublic)
  return favouritesFirst(publicGames.filter(function(i){return !category||groups[i]==category}))
}
function rememberGame(i){
  if(!isPublic(i))return
  save.recent=[i].concat((save.recent||[]).filter(function(j){return j!=i})).slice(0,12)
  persist()
}
function clearSearch(){
  searchText=searchField.value=''
  searchField.blur()
  pan=speedY=0
  dirty=true
}
searchField.oninput=function(){
  searchText=searchField.value.trim()
  pan=speedY=0
  dirty=true
}
searchField.onkeydown=function(e){if(e.keyCode==13)searchField.blur()}
searchClear.onclick=clearSearch
function placeSearch(){
  var shown=mode=='home'&&!orbitaDialog
  if(!shown){
    if(document.activeElement===searchField)searchField.blur()
    searchBox.style.display='none'
    return
  }
  var k=parseFloat(cv.style.width)/cv.width,x=portrait?25:326,w=portrait?cv.width-60:cv.width-588
  searchBox.style.left=parseFloat(cv.style.left)+x*k+'px'
  searchBox.style.top=parseFloat(cv.style.top)+(portrait?86:22)*k+'px'
  searchBox.style.width=w*k+'px'
  searchBox.style.height=(portrait?56:48)*k+'px'
  searchClear.style.display=searchField.value?'block':'none'
  searchBox.style.display='block'
}

// Short synthesised effects. iOS lets audio start only from a finished touch.
var audio=null,lastSound=0
function wakeSound(){
  if(save.mute)return
  try{
    if(!audio){
      var Context=window.AudioContext||window.webkitAudioContext
      if(!Context)return
      audio=new Context()
      var silent=audio.createBufferSource()
      silent.buffer=audio.createBuffer(1,1,22050)
      silent.connect(audio.destination)
      silent.start(0)
    }
    if(audio.state=='suspended'&&audio.resume)audio.resume()
  }catch(ignore){}
}
function sound(kind){
  if(save.mute||!audio||kind!='win'&&kind!='lose'&&Date.now()-lastSound<45)return
  lastSound=Date.now()
  var notes={tap:[[520,.035]],point:[[660,.05],[880,.07]],jump:[[330,.04],[495,.05]],win:[[523,.1],[659,.1],[784,.1],[1047,.22]],lose:[[330,.14],[247,.14],[185,.25]]}[kind]
  try{
    var at=audio.currentTime+.005
    notes.forEach(function(q){
      var tone=audio.createOscillator(),level=audio.createGain()
      tone.type=kind=='lose'?'sawtooth':'triangle'
      tone.frequency.value=q[0]
      level.gain.setValueAtTime(kind=='tap'?.05:kind=='lose'?.045:.1,at)
      level.gain.exponentialRampToValueAtTime(.001,at+q[1])
      tone.connect(level)
      level.connect(audio.destination)
      tone.start(at)
      tone.stop(at+q[1]+.01)
      at+=q[1]*.85
    })
  }catch(ignore){}
}
// One note of a melody.
function playNote(pitch,length,volume,shape){
  if(save.mute||!audio)return
  try{
    var tone=audio.createOscillator(),level=audio.createGain(),at=audio.currentTime
    tone.type=shape
    tone.frequency.value=pitch
    level.gain.setValueAtTime(volume,at)
    level.gain.exponentialRampToValueAtTime(.001,at+length)
    tone.connect(level)
    level.connect(audio.destination)
    tone.start(at)
    tone.stop(at+length+.02)
  }catch(ignore){}
}
function toggleSound(){
  save.mute=!save.mute
  persist()
}

function hitOrbita(){
  var now=Date.now()
  if(now-lastTitleTap>2200)titleTaps=0
  lastTitleTap=now
  if(++titleTaps==7){
    titleTaps=0
    go('hacket')
  }
}

function moveArrow(x,y,a,b){
  var turn=M.atan2(b-y,a-x)
  c.globalAlpha=.8
  line(x,y,a-cos(turn)*22,b-sin(turn)*22,mint,9)
  arrow(a-cos(turn)*14,b-sin(turn)*14,turn,mint,24)
  c.globalAlpha=1
}
// Arrows come from the CaRlson56 code or from the engine settings.
function showBest(){return !!(save.arrows||save.lab&&lab('best'))}
// Chess clock: minutes for the whole game and seconds added after each move.
var clockTimes=[0,60,120,180,300,600,900,1200,1800,3600],clockAdds=[0,1,2,3,5,10,15,30,60]
function clockSetup(x,y,w,h){
  function part(x,list,name,label){
    var at=M.max(0,list.indexOf(save[name]||0)),W=w/2-6
    function move(d){return function(){save[name]=list[(at+d+list.length)%list.length];persist();dirty=true}}
    btn(x,y,58,h,'−',move(-1))
    btn(x+66,y,W-132,h,label(list[at]),move(1),list[at]?mint:null)
    btn(x+W-58,y,58,h,'+',move(1))
  }
  part(x,clockTimes,'clockTime',function(v){return v?'Czas: '+v/60+' min':'Bez zegara'})
  if(save.clockTime)part(x+w/2+3,clockAdds,'clockAdd',function(v){return v?'Dodawane: '+v+' s':'Bez dodawania'})
}
function clockLabel(seconds){
  if(seconds<=0)return '0:00'
  if(seconds<10)return '0:0'+F(seconds)+','+F(seconds*10%10)
  var all=M.ceil(seconds),h=F(all/3600),m=F(all/60)%60,s=all%60
  return (h?h+':'+(m<10?'0':''):'')+m+':'+(s<10?'0':'')+s
}
// Two clocks beside the board, or under it on a phone held upright. The lower one belongs to the lower side.
function drawClocks(left,turn,lower){
  ;[1-lower,lower].forEach(function(k,n){
    btn(837,n?648:104,175,64,(k?'Czarne ':'Białe ')+clockLabel(left[k]),function(){},left[k]<=0||turn==k&&left[k]<20?red:turn==k?gold:null)
  })
}

// Help from the Hacket code: tiny marks that only someone who knows about them will notice.
// It never works in online rooms.
function quiet(){return hacketAdmin&&!g.online&&mode=='play'}
function whisper(x,y){dot(x,y,3.5,'rgba(20,40,60,.55)');dot(x,y,2.2,'rgba(255,255,255,.8)')}
var hacketAdmin=false,hacketTaps=0,lastHacketTap=0
var helpTaps=0,lastHelpTap=0
function disableHacket(){
  hacketAdmin=false
  helpTaps=0
}
function hitHacket(){
  var now=Date.now()
  if(now-lastHacketTap>2200)hacketTaps=0
  lastHacketTap=now
  if(++hacketTaps!=4)return
  hacketTaps=0
  askOrbita('Wpisz kod','secret',function(code){
    if(code=='CaRlson56'){
      save.arrows=!save.arrows
      if(save.arrows)codeInfo('arrows','Strzałki są włączone','Strzałka pokazuje najlepszy ruch w każdej partii szachów i warcabów na tym urządzeniu, także online, tylko na Twoim ekranie. Ten sam kod ją wyłącza.')
      else codeInfo('arrows-off','Strzałki są wyłączone','Strzałki zniknęły. Wpisz ten sam kod, żeby je przywrócić.')
    }else if(code=='589(&&Admin'||code=='589&&(Admin'){
      hacketAdmin=true
      codeInfo('help','Kod przyjęty','Ciche podpowiedzi i ułatwienia są włączone w grach bez internetu. Trzy szybkie stuknięcia w Podpowiedź je wyłączają. Wyłączą się też, gdy wyjdziesz z aplikacji.')
    }else if(code.trim().toLowerCase()==';etap&mul'){
      save.kidStages=1
      codeInfo('stages','Etapy MultiplicatingKid są włączone','Etapy wróciły do MultiplicatingKid. Znajdziesz je obok trybu Na rekord.')
    }else if(code.trim().toLowerCase()==';try&it@on')go('unlock')
    else if(code.trim().toLowerCase()==';silnik&ust')toggleLab()
    else say('Nieprawidłowy kod')
  })
}
// The first use of a code explains it in a window with OK; later a short line is enough.
function codeInfo(name,short,text){
  var first=!save['code-'+name]
  save['code-'+name]=1
  persist()
  if(first)askOrbita(text,'info',function(){})
  else say(short)
}
function gameHelp(){
  if(g.online)return
  if(hacketAdmin){
    var now=Date.now()
    if(now-lastHelpTap>450)helpTaps=0
    lastHelpTap=now
    if(++helpTaps==3){disableHacket();dirty=true;return}
  }
  if(!g.freeHints&&!hacketAdmin)hints++
  g.hint()
  dirty=true
}
function hacketAdvance(){
  if(!hacketAdmin||g.online||mode!='play')return
  // Board-game overrides and the runner have game-specific controls.
  if(id==18||id==26||bigGames.indexOf(id)>=0)return
  if(isEndless())g.score++
  else end(true)
  dirty=true
}
document.addEventListener('visibilitychange',function(){
  if(document.hidden)disableHacket()
})

function openTour(){
  tourPage=0
  go('tour')
}

function startExtra(game){
  id=game
  D=L=0
  start()
}

function paintHacket(){
  var width=cv.width,height=cv.height,columns=portrait?1:2
  box(0,0,width,height,'#101d2e')
  btn(26,22,146,52,'‹ Gry',function(){go('home')})
  txt('Hacket',width/2,112,54,mint)
  if(notice)txt(notice,width/2,152,21,gold,'center',width-64)
  var cards=[
    ['Wyspa Sprężyn','Platformówka',function(){startExtra(29)}],
    ['Ptak i rury','Lot na rekord',function(){startExtra(30)}],
    ['Kreska','Gra na refleks',function(){startExtra(31)}],
    [episodeTitles[0],'Odcinek 1 · 2 min',function(){openEpisode(0)}],
    [episodeTitles[1],'Odcinek 2 · 2 min',function(){openEpisode(1)}]
  ]
  cards.forEach(function(card,i){
    var w=(width-64)/columns,x=32+i%columns*w,y=178+F(i/columns)*(portrait?137:144)
    box(x,y,w-12,112,'#213750',18)
    txt(card[0],x+24,y+40,28,white,'left',w-76)
    txt(card[1],x+24,y+75,19,mint,'left')
    arrow(x+w-45,y+53,0,gold,13)
    hit(x,y,w-12,112,card[2])
  })
}

var tour=[
  ['Wybierz grę','Przesuwaj palcem po liście. Na górze możesz wpisać nazwę gry albo wybrać rodzaj. Zakładka Ostatnie pokazuje gry, w które grasz.'],
  ['Rozpocznij rundę','Dotknij gry. Wybierz dostępny tryb lub etap. Po naciśnięciu Graj aplikacja wczyta wybraną grę.'],
  ['Sterowanie i pauza','Sprawdź opis gry przed startem. W platformówkach trzymaj kierunek i naciśnij Skok drugim palcem. II otwiera pauzę.'],
  ['Graj we dwoje','W szachach, warcabach, kółku i krzyżyku, Czterech w rzędzie, Pongu, Cymbergaju, Bitwie morskiej i kilku innych wybierz 2 osoby. Trzy pierwsze gry mają też tryb Online z kodem pokoju.'],
  ['Graj w pionie lub w poziomie','Obróć iPada, żeby zmienić układ. Jeśli gra zapauzuje, stuknij Wznów. Do przewodnika wrócisz z Ustawień.']
]
function paintTour(){
  var width=cv.width,height=cv.height,step=tour[tourPage],y=height*.4,part=''
  box(0,0,width,height,'#101d2e')
  btn(26,22,162,52,'‹ Gry',function(){go('home')})
  txt('Oprowadzanie',width/2,height*.21,43,mint)
  txt(step[0],width/2,height*.33,31,white,'center',width-58)
  tr(step[1]).split(' ').forEach(function(word){
    if((part+word).length>(portrait?52:65)){
      txt(part,width/2,y,24,white);y+=36;part=''
    }
    part+=word+' '
  })
  txt(part,width/2,y,24,white)
  txt((tourPage+1)+' z '+tour.length,width/2,height*.7,22,mint)
  if(tourPage)btn(width/2-264,height*.79,247,62,'Wstecz',function(){tourPage--;dirty=true})
  btn(width/2+17,height*.79,247,62,tourPage==tour.length-1?'Gotowe':'Dalej',function(){
    if(tourPage==tour.length-1)go('home')
    else{tourPage++;dirty=true}
  },gold)
}

function openEpisode(index){
  id=-1
  var request=++requestedRound
  loadMessage=episodeTitles[index]
  loadFailed=false
  go('loading')
  loadScript('stories.js',function(ok){
    if(request!=requestedRound||mode!='loading')return
    if(!ok||typeof foxEpisodes=='undefined'){loadFailed=true;dirty=true;return}
    episodeIndex=index
    episodeTime=0
    episodeStarted=Date.now()
    episodePlaying=true
    go('episode')
  })
}

function paintEpisode(){
  var width=cv.width,height=cv.height
  var seconds=episodeTime+(episodePlaying?(Date.now()-episodeStarted)/1000:0)
  if(seconds>=120){seconds=120;episodeTime=120;episodePlaying=false}
  var stageWidth=width-48,stageHeight=stageWidth*.557
  var stageY=portrait?208:133
  box(0,0,width,height,'#101b2c')
  btn(25,19,144,50,'‹ Hacket',function(){episodePlaying=false;go('hacket')})
  txt(episodeTitles[episodeIndex],width/2,portrait?137:96,portrait?32:34,white)
  c.save()
  c.translate(24,stageY)
  c.scale(stageWidth/960,stageHeight/535)
  foxScene(episodeIndex,M.min(seconds,119.999))
  c.restore()
  var controlsY=stageY+stageHeight+36
  btn(25,controlsY,173,51,seconds==120?'Powtórz':episodePlaying?'Pauza':'Wznów',function(){
    if(seconds==120){episodeTime=0;episodeStarted=Date.now();episodePlaying=true}
    else if(episodePlaying){episodeTime=M.min(120,episodeTime+(Date.now()-episodeStarted)/1000);episodePlaying=false}
    else{episodeStarted=Date.now();episodePlaying=true}
    dirty=true
  },mint)
  var barX=216,barWidth=width-322
  box(barX,controlsY+22,barWidth,8,'#334b64',4)
  if(seconds>0)box(barX,controlsY+22,barWidth*seconds/120,8,gold,4)
  txt(F(seconds/60)+':'+('0'+F(seconds%60)).slice(-2),width-52,controlsY+27,20,white)
}

var orbitaDialog=null
function askOrbita(question,kind,done){
  if(orbitaDialog)return
  var cover=document.createElement('div')
  cover.className='orbit-dialog'
  var form=document.createElement('form')
  var label=document.createElement('label')
  label.textContent=tr(question)
  form.appendChild(label)
  var field=null
  if(kind=='code'||kind=='secret'||kind=='elo'||kind=='nick'||kind=='room'){
    field=document.createElement('input')
    field.type='text'
    field.maxLength=kind=='code'||kind=='room'?8:kind=='elo'?4:kind=='nick'?20:28
    field.autocapitalize=kind=='code'||kind=='room'?'characters':'none'
    field.autocomplete='off'
    field.setAttribute('autocorrect','off')
    field.spellcheck=false
    field.required=true
    field.setAttribute('aria-label',tr(kind=='nick'?'Pseudonim':kind=='code'||kind=='room'?'Kod pokoju':kind=='elo'?'Elo bota':'Kod Hacketu'))
    field.placeholder=tr(kind=='nick'?'Pseudonim bez spacji':kind=='room'?'6 znaków':kind=='code'?'8 znaków':kind=='elo'?''+eloOf(id):'Kod')
    if(kind=='elo'){field.pattern='[0-9]*';field.setAttribute('inputmode','numeric')}
    if(kind=='code')field.pattern='[23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjklmnpqrstuvwxyz]{8}'
    if(kind=='nick')field.value=liveMe.nick||''
    form.appendChild(field)
  }
  var cancel=document.createElement('button'),ok=document.createElement('button')
  cancel.type='button'
  cancel.textContent=tr('Anuluj')
  ok.type='submit'
  ok.textContent=tr(kind=='code'||kind=='room'?'Dołącz':kind=='secret'||kind=='elo'||kind=='info'||kind=='nick'||kind=='yes'?'OK':'Opuść')
  if(kind!='info')form.appendChild(cancel)
  form.appendChild(ok)
  function close(value){
    document.body.removeChild(cover)
    orbitaDialog=null
    if(value!==null)done(value)
  }
  cancel.onclick=function(){close(null)}
  form.onsubmit=function(event){
    event.preventDefault()
    close(field?(kind=='code'?field.value.toUpperCase():field.value):true)
  }
  cover.appendChild(form)
  document.body.appendChild(cover)
  orbitaDialog=cover
  if(field)field.focus()
  else if(kind=='info')ok.focus()
}
