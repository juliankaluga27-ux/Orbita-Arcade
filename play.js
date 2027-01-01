var cv=document.getElementById('screen1'),c=cv.getContext('2d'),icons=new Image(),menuIcons=new Image(),loaded=0,
names='Flappy – lot|Pong|Rzut nożem|Snake|Snake – arena|Paper – terytorium|Bouncy Ball|Number Match|Piętnastka|Unblock|Platformówka – lis|Proca – rozbij wieże|Memory|Saper|Sudoku|Warcaby|Kółko i krzyżyk|Rozbijanie cegieł|Szachy|2048|Zgaś światła|Gra w życie|Mahjong Connect|Chińczyk|Piłka na kartce|Pięć liter|Bieg przez przeszkody|Galaxy Shooter|Spadające klocki'.split('|'),
desc=[
'Dotykaj ekranu, żeby wzlecieć. Przeleć przez wszystkie bramy.',
'Przesuwaj paletkę po lewej. Zdobądź 5 punktów przed rywalem. Odbijaj piłkę w bonusy.',
'Dotknij ekranu, żeby rzucić nożem. Trafiaj w tarczę między wbitymi nożami.',
'Przesuwaj palcem, żeby skręcać. Zbieraj gwiazdy i omijaj ogon.',
'Steruj joystickiem. Jedz kryształy i omijaj ciała rywali.',
'Steruj gestami. Zamykaj pętle na swoim lądzie. Chroń ślad przed rywalami.',
'Przytrzymaj kierunek. Skacz nad przepaściami, omijaj kolce i dotrzyj do flagi.',
'Łącz sąsiednie liczby równe lub dające 10. Możesz pomijać puste pola.',
'Układaj liczby rosnąco. Dotknij klocka obok pustego pola, żeby go przesunąć.',
'Przesuwaj bloki wzdłuż ich osi. Doprowadź czerwony blok do wyjścia.',
'Przytrzymaj kierunek. Skacz po wyspach i na gobliny. Znajdź flagę.',
'Rozbij roboty i armaty. Wystrzel jajko. Stuknij w locie, żeby użyć jego mocy.',
'Odkrywaj po dwie karty. Znajdź wszystkie pary w limicie prób.',
'Odsłoń bezpieczne pola. Liczba wskazuje miny wokół. Użyj trybu flagi.',
'Wybierz pole i cyfrę. W każdym rzędzie, kolumnie i bloku umieść cyfry 1–9.',
'Graj jasnymi. Bicie jest obowiązkowe.',
'Ustaw trzy swoje znaki w linii. Graj kółkami przeciwko botowi.',
'Prowadź paletkę palcem. Rozbij cegły i łap gwiazdy, by ją wydłużyć.'
],bg=[0,1,2,3,7,4,6,5,7,5,3,8,6,2,5,7,1,1],art=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,7,1,14,12],
M=Math,F=M.floor,R=M.round,A=M.abs,PI=M.PI,TA=PI*2,cos=M.cos,sin=M.sin,navy='#111d39',gold='#ffcf50',mint='#55efd1',white='#fff9ed',red='#ff6965',fade='rgba(6,14,38,.85)',
mode='home',id=0,D=0,L=0,page=0,buttons=[],g={},save={},dirty=true,seed=1,tick=0,stars=0,hints=0,particles=[],notice='',until=0,active={},last=0;
try{
  save=JSON.parse(localStorage.orbit2||'{}')
}catch(e){}
function persist(){
  try{
    localStorage.orbit2=JSON.stringify(save)
  }catch(e){}
}
function limit(x,a,b){
  return M.max(a,M.min(b,x))
}
function rand(n){
  seed=seed*16807%2147483647;
  return F(seed*n/2147483647)
}
function seq(n,f){
  var a=[];
  for(var i=0;i<n;i++)a.push(f(i));
  return a
}
function shuffle(a){
  for(var i=a.length-1;i>0;i--){
    var j=rand(i+1),t=a[i];
    a[i]=a[j];
    a[j]=t
  }
  return a
}
function dist(x,y){
  return M.sqrt(x*x+y*y)
}
function shape(x,y,w,h,r){
  r=M.min(w/2,h/2,r||0);
  c.beginPath();
  c.moveTo(x+r,y);
  c.arcTo(x+w,y,x+w,y+h,r);
  c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);
  c.arcTo(x,y,x+w,y,r);
  c.closePath()
}
function box(x,y,w,h,col,r,edge){
  shape(x,y,w,h,r);
  c.fillStyle=col;
  c.fill();
  if(edge){
    c.strokeStyle=edge;
    c.lineWidth=2;
    c.stroke()
  }
}
function grad(y,h,a,b){
  var v=c.createLinearGradient(0,y,0,y+h);
  v.addColorStop(0,a);
  v.addColorStop(1,b);
  return v
}
function dot(x,y,r,col){
  c.fillStyle=col;
  c.beginPath();
  c.arc(x,y,r,0,TA);
  c.fill()
}
function line(x,y,a,b,col,w){
  c.strokeStyle=col;
  c.lineWidth=w;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(a,b);
  c.stroke()
}
function txt(s,x,y,size,color,align,w){
  if(save.lang=='en')s=tr(s);
  c.font='bold '+size+'px "Avenir Next",Arial,"DejaVu Sans",sans-serif';
  c.fillStyle=color||white;
  c.textAlign=align||'center';
  c.textBaseline='middle';
  c.fillText(s,x,y,w||1010)
}
function sprite(n,x,y,s,angle){
  // The menu draws from a small sheet; the full one loads with the first game.
  var sheet=loaded?icons:menuIcons,a=sheet.width/4,e=a/96;
  if(!a){
    dot(x,y,s*.31,gold)
    return
  }
  c.save();
  c.translate(x,y);
  if(angle)c.rotate(angle);
  c.drawImage(sheet,n%4*a+e,F(n/4)*a+e,a-2*e,a-2*e,-s/2,-s/2,s,s);
  c.restore()
}
function scene(n,x,y,w,h){
  if(backgroundIndex==n&&backgroundReady)c.drawImage(background,x,y,w,h)
  else box(x,y,w,h,'#14263d')
}
function arrow(x,y,d,color,size){
  c.save();
  c.translate(x,y);
  c.rotate(d);
  c.fillStyle=color;
  c.beginPath();
  c.moveTo(size,0);
  c.lineTo(-size*.1,-size*.83);
  c.lineTo(-size*.1,-size*.37);
  c.lineTo(-size,-size*.37);
  c.lineTo(-size,size*.37);
  c.lineTo(-size*.1,size*.37);
  c.lineTo(-size*.1,size*.83);
  c.closePath();
  c.fill();
  c.restore()
}
function hit(x,y,w,h,fn){
  buttons.push([x*scale+ox,y*scale+oy,w*scale,h*scale,fn])
}
function btn(x,y,w,h,s,fn,color){
  if(collect){
    side.push([x,y,w,h,s,fn,color]);
    return
  }
  var b=color||'#304568';
  box(x,y+4,w,h,'#071323',15);
  box(x,y,w,h,b,15,'rgba(255,255,255,.32)');
  box(x+4,y+3,w-8,h*.4,'rgba(255,255,255,.09)',12);
  txt(s,x+w/2,y+h/2+1,22,b==gold||b==mint?navy:white,'center',w-14);
  hit(x,y,w,h,fn)
}
// A classic round or score attack is the default in games without a campaign.
var scoreGames=[0,3,4,26,27,28],roundGames=[1,15,16,18,19,21,23,24]
function hasModes(i){return scoreGames.indexOf(i)>=0||roundGames.indexOf(i)>=0}
function classic(i){return daily&&i==id||hasModes(i)&&!save['stages'+i]}
function isEndless(){return classic(id)&&scoreGames.indexOf(id)>=0}
function modeName(i){return scoreGames.indexOf(i)>=0?'Na rekord':i==21?'Symulacja':i==46?'Hodowla':bigGames.indexOf(i)>=0?'Kariera':i==14?'Losowa plansza':i==72||i==73?'Losowe rozdanie':i==74||i==85?'Losowa plansza':i==86?'Losowa krzyżówka':'Partia'}
function stageLabel(){return daily?'Gra dnia':classic(id)?modeName(id):stageWord()+' '+(L+1+packStart())}
function hasNextStage(){return L<9||stagePacks[id]&&D<stagePacks[id]-1}
function bestKey(){return 'best21-'+id+'-'+(id==84?F(D/puzzlePages)*puzzlePages:D)}
function chooseMode(stage){
  save['stages'+id]=stage
  if(D==3&&id==15)D=2
  L=stage?(save['l'+id+D]||0):0
  persist()
  go('select')
}
function modeControls(vertical){
  if(!hasModes(id))return false
  var main=classic(id)
  if(pairMode()){
    txt(id==1?'Lewa połowa ekranu to lewa paletka, prawa to prawa.':id==58?'Lewa połowa ekranu to zielony tłuk, prawa to czerwony.':id==23?'Gracie czerwonymi i niebieskimi. Resztą kierują boty.':'Gracie na jednym urządzeniu, na zmianę.',vertical?384:512,vertical?670:440,26,gold,'center',vertical?710:820)
    txt(id==1?'Wygrywa ten, kto pierwszy zdobędzie 5 punktów.':id==58?'Wygrywa ten, kto pierwszy zdobędzie 5 punktów.':'Po ruchu podajcie sobie urządzenie.',vertical?384:512,vertical?716:488,22)
    if(vertical)playButton(126,839,516,83)
    else playButton(369,586,286,72)
    return true
  }
  if(boardModes[id]||bigGames.indexOf(id)>=0){}
  else if(vertical){
    btn(34,540,343,60,modeName(id),function(){chooseMode(false)},main?gold:null)
    btn(391,540,343,60,id==84?'Zagadki':'Etapy',function(){chooseMode(true)},main?null:gold)
  }else{
    btn(395,22,279,57,modeName(id),function(){chooseMode(false)},main?gold:null)
    btn(690,22,279,57,id==84?'Zagadki':'Etapy',function(){chooseMode(true)},main?null:gold)
  }
  if(!main)return false
  var line=isEndless()?'Rekord   '+(save[bestKey()]||0):id==21?'Swobodna symulacja':'Wygrane   '+(save[bestKey()]||0)
  var note=isEndless()?'Graj do utraty żyć. Wynik zapisuje się po zakończeniu.':'Bez wyboru etapu. Każda partia zaczyna się od początku.'
  if(bigGames.indexOf(id)>=0){line='Postęp zapisuje się sam';note='Wracasz dokładnie tam, gdzie skończysz. Nową grę zaczniesz z menu w grze.'}
  if(id==27)note='Co piąta fala to boss. Pokonaj go, żeby odzyskać życie.'
  if(id==45)note='Masz 90 sekund. Połykaj coraz większe przedmioty.'
  if(id==84)note='Zagadki bez końca, coraz trudniejsze. Masz trzy życia.'
  if(id==72||id==73&&D<2)note='Każde rozdanie da się ułożyć.'
  if(id==80)note='Masz 30 ruchów. Długie serie dają najwięcej punktów.'
  if(id==14)note='Za każdym razem nowa plansza z jednym rozwiązaniem.'
  if(id==57)note='Ogród ma 10 serc. Sprawdź, ile fal wytrzyma.'
  if(id==46)note='Hodowla zapisuje się sama. Możesz do niej wrócić w każdej chwili.'
  if(id==21)note='Ustaw kolonię i obserwuj ją bez limitu pokoleń.'
  var x=vertical?384:512,y=vertical?686:485
  if(customElo()){
    txt(line,x,y-20,30,gold)
    eloRow(x-210,y+(vertical?30:17),52)
  }else{
    txt(line,x,y,32,gold)
    txt(note,x,y+54,22,white,'center',vertical?710:820)
  }
  if(vertical)playButton(126,839,516,83)
  else playButton(369,586,286,72)
  return true
}
function key(i,d,l){
  return (i==25&&save.english?'en':'')+(i==8?'slide30':i==9||i==11?'v32':[6,14,20].indexOf(i)>=0?'v22':i==27?'v21':'')+'s'+i+'-'+d+'-'+l
}
function procaOpen(k){return k==0||!!save[key(11,0,k-1)]}
// Values of D offered in a game: difficulty levels, packs of stages, or one fixed level.
function levelPacks(i){
  if(packNames[i])return packNames[i].map(function(q,d){return d})
  if(normalOnly.indexOf(i)>=0)return [1]
  if(singleLevel.indexOf(i)>=0)return [0]
  var packs=seq(stagePacks[i]||(i==14||i==1||hasElo(i)?4:3),function(d){return d})
  return masterGames.indexOf(i)>=0?packs.concat(4):packs
}
function difficultyCount(i){return levelPacks(i).length}
function total(i){
  var t=0;
  levelPacks(i).forEach(function(d){for(var l=0;l<10;l++)t+=save[key(i,d,l)]||0});
  return t
}
function go(m){
  if(mode=='hacket'&&m!=mode){
    hacketTitleTouch=null;
    hacketTaps=0
  }
  if(typeof stopEngine=='function'&&(m=='home'||m=='hacket'||m=='select'||m=='loading'))stopEngine()
  if((m=='home'||m=='hacket')&&typeof sleepStockfish=='function')sleepStockfish()
  if(m!='play')keepRound()
  if(m=='select'&&daily){daily=0;return choose(id)}
  if(m=='home'||m=='hacket')daily=0
  mode=m;
  if(m=='home'||m=='hacket'||m=='select'){
    g={}
    clearBackground()
  }
  dirty=true;
  active={};
  notice='';
  particles=[];
  buttons=[]
}
function choose(i){
  if(!menuReady)return whenReady(function(){choose(i)})
  if(locked(i))return explainLock()
  daily=0;
  id=i;
  // Online games have their own screen now; only MultiplicatingKid keeps the choice.
  if(i!=71&&save['boardMode'+i]=='online')save['boardMode'+i]='bot'
  if(i==18&&save.chessMode=='online')save.chessMode='bot'
  inkModeFor=boardModes[i]&&boardMode()=='online'?i:-1
  rememberGame(i)
  D=save['d'+id]||0;
  if(levelPacks(id).indexOf(D)<0)D=levelPacks(id)[0];
  L=save['l'+id+D]||0;
  if(id==11&&!procaOpen(L))L=0
  go('select')
}
function select(){
  backdrop();
  box(0,0,1024,768,'rgba(5,14,38,.26)');
  btn(29,23,150,55,'‹  Wszystkie',function(){
    go('home')
  })
  box(54,118,916,584,fade,34,'rgba(255,255,255,.4)');
  badge(id,205,250,180);
  txt(names[id],631,211,52,gold,'center',555)
  var a=tr(desc[id]).split(' '),s='',y=280;
  a.forEach(function(q){
    if((s+q).length>45){
      txt(s,628,y,21);
      y+=30;
      s=''
    }
    s+=q+' '
  });
  txt(s,628,y,21)
  ;
  if(id==18)return loadChessMenu(false)
  if(inkModeFor==id){boardModeButtons(false);return id==71?kidSelect(false):inkSelect(false,inkGameNames[id],411)}
  boardModeButtons(false)
  if(id==15){rulesButton(408,312,440,48);labButton(false)}
  if(!pairMode())difficultyButtons(false)
  if(modeControls(false))return
  seq(10,function(k){
    var x=89+85*k;
    btn(x,461,74,60,id==11&&!procaOpen(k)?'–':k+1+packStart(),function(){
      if(id==11&&!procaOpen(k))return
      L=k;
      dirty=true
    },L==k?gold:null);
    seq(save[key(id,D,k)]||0,function(j){
      sprite(14,x+14+j*22,544,22)
    })
  })
  txt(stageLabel()+'   /   '+(id==84?puzzlePages*10:stagePacks[id]?stagePacks[id]*10:10),218,607,25);
  var rec=save['t'+key(id,D,L)];
  txt(rec?'Rekord bez pomocy   '+rec+' s':'Pomoc kosztuje 1 ★ (min. 1)',218,645,17,mint);
  playButton(369,586,286,72);
  txt('Gwiazdki   '+total(id)+' / '+(30*difficultyCount(id)),808,621,21,mint)
}
function start(){
  resumeRound=null
  loadRound(false)
}
function startRound(){
  var back=resumeRound
  resumeRound=null
  roundTouched=false
  go('play');
  if(difficultyCount(id)==1)D=levelPacks(id)[0]
  if(classic(id))L=0
  seed=1111+id*251+D*103+L*17;
  tick=hints=0;
  if(classic(id))seed+=Date.now()%1000000;else if(!liveRound)save['l'+id+D]=L;
  if(daily)seed=1000+daily*7919%2000000000;
  if(back)seed=back.seed;
  roundSeed=seed;
  persist();
  g={score:0,lives:3-D,time:0,draw:function(){},step:function(){},input:function(){},hint:function(){
    say(desc[id])
  }};
  var online=liveRound
  liveRound=false
  if(online)liveAttach(g);else if(pairMode())g.local=true
  if(daily)g.daily=true
  games[id](g,L+10*D)
  if(online)return liveWire(g)
  if(!back)dropKept(id)
  else if(g.restore&&g.restore(back.data)!==false){
    tick=back.tick
    hints=back.hints
    seed=back.rand
    roundTouched=true
    say('Wracasz do zapisanej gry.')
  }
}
function end(won){
  if(mode!='play')return;
  sound(won?'win':'lose')
  roundTouched=false
  dropKept(id)
  if(daily)return finishDaily(won)
  if(g.local){
    g.result=g.result||'Koniec partii'
    g.summary='Partia we dwoje'
    return go('won')
  }
  if(classic(id)){
    var k=bestKey()
    if(isEndless()){
      save[k]=M.max(save[k]||0,g.score)
      g.result='Koniec gry'
      g.summary='Wynik  '+g.score+'     Rekord  '+save[k]
    }else{
      if(won&&g.penalty!=2)save[k]=(save[k]||0)+1
      g.result=g.result||(id==21?'Kolonia wygasła':g.penalty==2?'Remis':won?'Wygrana!':'Koniec partii')
      g.summary=id==21?'Pokolenia  '+g.score:'Wygrane  '+(save[k]||0)
    }
    persist()
    return go(won?'won':'lost')
  }
  var record='t'+key(id,D,L);
  if(won&&!hints&&tick>0){
    var time=M.ceil(tick/30);
    save[record]=M.min(save[record]||99999,time)
  }
  stars=won?M.max(1,3-hints-(g.penalty||0)):0;
  var k=key(id,D,L);
  save[k]=M.max(save[k]||0,stars);
  persist();
  go(won?'won':'lost')
}
function say(s){
  notice=tr(s);
  until=Date.now()+3200;
  dirty=true
}
function burst(x,y){
  sound('point')
  for(var i=0;i<(economy()?4:12);i++)particles.push([x,y,cos(i*2.4)*(2+i%4),sin(i*2.4)*6,18])
}
function paintOld(){
  dirty=false;
  buttons=[]
  if(mode=='home')return home()
  if(mode=='select')return select()
  backdrop();
  if(ownScene.indexOf(id)>=0){
    c.save()
    c.beginPath()
    c.rect(0,72,1024,696)
    c.clip()
    g.draw()
    c.restore()
  }else g.draw();
  particles.forEach(function(p){
    dot(p[0],p[1],p[4]/3,gold)
  })
  if(portrait)portraitHUD();else{
    box(0,0,1024,72,'rgba(6,15,37,.95)');
    btn(12,9,88,49,'II',function(){
      pause()
    })
    txt(names[id],119,36,23,white,'left',208);
    txt(g.stageText||stageLabel(),383,36,18,mint,'center',100);
    if(hacketAdmin&&!g.online)hit(333,8,98,49,hacketAdvance);
    txt(g.info||'',589,36,21,gold,'center',305)
    if(!g.online)btn(762,9,137,49,'Podpowiedź',gameHelp);
    if(!g.online)btn(910,9,102,49,g.menu?'Menu':'Od nowa',g.menu||start)
  }
  if(notice&&!portrait){
    box(34,80,956,48,fade,16);
    txt(notice,512,104,20,gold,'center',920)
  }
  if(mode!='play'){
    if(portrait){
      c.setTransform(1,0,0,1,0,0);
      box(0,0,768,cv.height,'rgba(3,8,26,.72)');
      transform(.75,0,225+phoneGameInset)
    }
    buttons=[];
    box(0,0,1024,768,'rgba(3,8,26,.7)');
    box(218,151,588,476,navy,30,'#8894bb');
    var win=mode=='won',paused=mode=='pause'
    txt(paused?'Pauza':g.result?g.result:win?id==84?'Zagadka rozwiązana!':'Etap ukończony!':'Spróbuj ponownie',512,226,42,gold)
    if(!paused&&(classic(id)||g.local)){txt(g.summary,512,daily&&win?342:310,28,white);if(daily&&win)seq(stars,function(i){sprite(14,512+(i-(stars-1)/2)*62,288,54)})}else if(win)seq(stars,function(i){
      sprite(14,512+(i-(stars-1)/2)*90,314,79)
    })
    else txt(paused?names[id]:g.answer?'Hasło '+g.answer:stageLabel(),512,302,28)
    btn(274,375,476,62,paused?'Wznów':win&&isPublic(id)&&!classic(id)&&hasNextStage()?id==84?'Następna zagadka':'Następny etap':'Zagraj ponownie',function(){
      if(paused){
        go('play');
        g.drag=false
      }else{
        if(win&&isPublic(id)&&!classic(id)&&hasNextStage()){if(L<9)L++;else{D++;L=0;save['d'+id]=D}}
        start()
      }
    },gold)
    var data=(!paused||g.local)&&g.review&&!g.online?g.review():null
    if(data)btn(520,458,230,55,'Analiza partii',function(){openReview(data)},mint)
    btn(274,458,data?230:476,55,!isPublic(id)?'Hacket':g.net?'Pokój':(hasModes(id)||g.online)?'Wybór trybu':daily?'Ustawienia gry':'Wybór etapów',function(){
      go(!isPublic(id)?'hacket':'select')
    });
    btn(274,532,476,55,'Wszystkie gry',function(){
      go('home')
    })
  }
}
function oldInput(t,x,y,k){
  if(t==0){
    for(var j=buttons.length-1;j>=0;j--){
      var b=buttons[j];
      if(x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3]){
        sound('tap');
        b[4]();
        dirty=true;
        return
      }
    }
    active[k]=[x,y]
  }
  if(active[k]&&mode=='play'){
    g.input(t,x,y,active[k],k);
    dirty=true
  }
  if(t==2)delete active[k]
}
;
['touchstart','touchmove','touchend','touchcancel','mousedown','mousemove','mouseup'].forEach(function(n,i){
  window.addEventListener(n,function(e){
    if(typeof searchBox=='undefined'||orbitaDialog||searchBox.contains(e.target))return
    if(n=='touchend'||n=='mouseup')wakeSound()
    if(e.cancelable!==false)e.preventDefault();
    if(n=='touchcancel')hacketTitleTouch=null;
    var a=e.changedTouches||[e],bounds=cv.getBoundingClientRect();
    for(var j=0;j<a.length;j++){
      var p=a[j];
      wake()
      input(i<4?M.min(2,i):i-4,(p.clientX-bounds.left)*cv.width/bounds.width,(p.clientY-bounds.top)*cv.height/bounds.height,p.identifier||0)
    }
  },{passive:false})
})
function pause(){
  if(mode=='play'){if(g.cancelInput)g.cancelInput();go('pause')}
  if(mode=='episode'&&episodePlaying){
    episodeTime=M.min(120,episodeTime+(Date.now()-episodeStarted)/1000)
    episodePlaying=false
    dirty=true
  }
}
window.onblur=pause;
document.addEventListener('visibilitychange',function(){
  if(document.hidden){pause();keepRound()}
})
function frame(){
  var now=Date.now();
  if(now-last>=30){
    last=now;
    if(mode=='home')inertia();
    if(mode=='play'){
      tick++;
      if(tick%300==0)keepRound();
      g.step();
      if(g.live||particles.length)dirty=true;
      particles=particles.filter(function(p){
        p[0]+=p[2];
        p[1]+=p[3];
        p[3]+=.4;
        return --p[4]>0
      })
    }
    if(notice&&now>until){
      notice='';
      dirty=true
    }
    if(dirty||mode=='episode'&&episodePlaying){
      paint()
      if(mode=='play')measurePaint(Date.now()-now)
    }
  }
  // Moving pictures use every screen refresh. Board games and menus wake up less often, which saves the battery;
  // a touch wakes them at once.
  idle=0
  if(mode=='episode'&&episodePlaying||mode=='play'&&(g.live||dirty||particles.length)||mode=='home'&&(gesture||A(speedY)>.25))requestAnimationFrame(frame)
  else idle=setTimeout(frame,mode=='play'?31:dirty||mode=='loading'?40:notice?120:220)
}
var idle=0
function wake(){
  if(!idle)return
  clearTimeout(idle)
  idle=0
  requestAnimationFrame(frame)
}
var games=[]
function island(x,y,w,h){
  box(x,y,w,h,grad(y,h,'#b87842','#542846'),10,'#452441');
  box(x-3,y-3,w+6,17,grad(y-3,17,'#ceff6b','#3aa157'),8,'#2b593c');
  for(var i=13;i<w-7;i+=24)dot(x+i,y+22,4,'#753c32')
}


function promptBar(s){
  if(portrait)return;
  box(193,648,638,63,fade,23);
  txt(s,512,680,24)
}



function swipe(o,turn){
  o.input=function(t,x,y,a){
    var u=x-a[0],v=y-a[1];
    if(t&&dist(u,v)>19){
      turn(A(u)>A(v)?(u>0?1:-1):(v>0?30:-30));
      a[0]=x;
      a[1]=y
    }
  }
}
function gridSea(){
  box(28,92,968,648,fade,18,mint);
  for(var i=0;i<31;i++)line(32+i*32,97,32+i*32,736,'#274360',1);
  for(i=0;i<21;i++)line(32,96+i*32,992,96+i*32,'#274360',1)
}
function gx(i){
  return 48+i%30*32
}
function gy(i){
  return 112+F(i/30)*32
}
function outside(i,d){
  return i+d<0||i+d>=600||i%30==0&&d==-1||i%30==29&&d==1
}





function board(n,m,s,x,y){
  return {x:function(i){
    return x+(i%n+.5)*s
  },y:function(i){
    return y+(F(i/n)+.5)*s
  },at:function(a,b){
    var j=F((a-x)/s),k=F((b-y)/s);
    return j<0||j>=n||k<0||k>=m?-1:k*n+j
  },tile:function(i,col,t,ink){
    var a=this.x(i),b=this.y(i);
    box(a-s/2+2,b-s/2+2,s-4,s-4,col,7);
    if(t!==undefined)txt(t,a,b,s*.48,ink||white)
  },base:function(){
    box(x-9,y-9,n*s+18,m*s+18,fade,17)
  }}
}


function runs(a){
  return a.join('').split(/0+/).filter(Boolean).map(function(v){
    return v.length
  }).join(' ')||'0'
}


function moves(a){
  var cells={},out=[];
  a.forEach(function(p){
    for(var i=0;i<p[3];i++)cells[p[0]+p[1]*6+i*(p[2]?6:1)]=1
  })
  a.forEach(function(p,i){
    for(var d=-1;d<=1;d+=2)for(var j=1;j<=5;j++){
      var q=p[p[2]]+d*j+(d>0?p[3]-1:0);
      if(q<0||q>5||cells[p[2]?p[0]+6*q:q+p[1]*6])break;
      out.push([i,j*d])
    }
  });
  return out
}
function shifted(a,m){
  var t=a.slice(),i=m[0];
  t[i]=a[i].slice();
  t[i][t[i][2]]+=m[1];
  return t
}
function solve(a){
  var q=[[a,null]],seen={};
  for(var j=0;j<q.length;j++){
    var t=q[j];
    if(t[0][0][0]==4)return t[1];
    moves(t[0]).forEach(function(m){
      var v=shifted(t[0],m),k=v.map(function(p){
        return p[p[2]]
      }).join('');
      if(!seen[k]){
        seen[k]=1;
        q.push([v,t[1]||m])
      }
    })
  }
}




function adjacent(i,n){
  var a=[];
  for(var j=0;j<n*n;j++)if(j!=i&&A(i%n-j%n)<=1&&A(F(i/n)-F(j/n))<=1)a.push(j);
  return a
}
// The same board seen from the other side: every field changes place with the opposite one.
function turnedBoard(b,n){
  var q={}
  for(var k in b)q[k]=b[k]
  q.x=function(i){return b.x(n-1-i)}
  q.y=function(i){return b.y(n-1-i)}
  q.tile=function(i,color){return b.tile(n-1-i,color)}
  q.at=function(x,y){var i=b.at(x,y);return i<0?i:n-1-i}
  return q
}
