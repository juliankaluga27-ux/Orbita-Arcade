var cv=document.getElementById('screen1'),c=cv.getContext('2d'),world=new Image(),icons=new Image(),loaded=0,
names='Flappy – lot|Pong|Rzut nożem|Snake|Snake – arena|Paper – terytorium|Bouncy Ball|Number Match|Nonogram|Unblock|Platformówka – lis|Proca – rozbij wieże|Memory|Saper|Sudoku|Warcaby|Kółko i krzyżyk|Rozbijanie cegieł|Szachy|2048|Zgaś światła|Gra w życie|Mahjong Connect|Chińczyk|Piłka na kartce|Pięć liter|Bieg przez przeszkody|Galaxy Shooter|Spadające klocki'.split('|'),
desc=[
'Dotykaj ekranu, żeby wzlecieć. Przeleć przez wszystkie bramy.',
'Przesuwaj paletkę po lewej. Zdobądź 5 punktów przed rywalem.',
'Dotknij ekranu, żeby rzucić nożem. Trafiaj w tarczę między wbitymi nożami.',
'Przesuwaj palcem, żeby skręcać. Zbieraj gwiazdy i omijaj ogon.',
'Prowadź węża palcem. Jedz kryształy i omijaj ciała rywali.',
'Steruj gestami. Zamykaj pętle na swoim lądzie. Chroń ślad przed rywalami.',
'Przytrzymaj kierunek. Skacz nad przepaściami, omijaj kolce i dotrzyj do flagi.',
'Łącz sąsiednie liczby równe lub dające 10. Możesz pomijać puste pola.',
'Liczby to długości grup. Oddziel grupy pustym polem. Dotknij ponownie dla ×.',
'Przesuwaj bloki wzdłuż ich osi. Doprowadź czerwony blok do wyjścia.',
'Przytrzymaj kierunek. Skacz po wyspach i na gobliny. Znajdź flagę.',
'Wystrzel jajka z procy i zrzuć roboty z konstrukcji. Dotknij ekranu w locie, by użyć mocy.',
'Odkrywaj po dwie karty. Znajdź wszystkie pary w limicie prób.',
'Odsłoń bezpieczne pola. Liczba wskazuje miny wokół. Użyj trybu flagi.',
'Wybierz pole i cyfrę. W każdym rzędzie, kolumnie i bloku umieść cyfry 1–9.',
'Graj jasnymi. Bicie jest obowiązkowe. Damki poruszają się o jedno pole.',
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
  c.font='bold '+size+'px "Avenir Next",Arial,"DejaVu Sans",sans-serif';
  c.fillStyle=color||white;
  c.textAlign=align||'center';
  c.textBaseline='middle';
  c.fillText(s,x,y,w||1010)
}
function sprite(n,x,y,s,angle){
  var a=icons.width/4;
  c.save();
  c.translate(x,y);
  if(angle)c.rotate(angle);
  c.drawImage(icons,n%4*a+2,F(n/4)*a+2,a-4,a-4,-s/2,-s/2,s,s);
  c.restore()
}
function scene(n,x,y,w,h){
  c.drawImage(world,n%3*512+4,F(n/3)*341.33+5,504,330,x,y,w,h)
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
function classic(i){return hasModes(i)&&!save['stages'+i]}
function isEndless(){return classic(id)&&scoreGames.indexOf(id)>=0}
function modeName(i){return scoreGames.indexOf(i)>=0?'Na rekord':i==21?'Symulacja':'Partia'}
function stageLabel(){return classic(id)?modeName(id):'Etap '+(L+1)}
function bestKey(){return 'best21-'+id+'-'+D}
function chooseMode(stage){
  save['stages'+id]=stage
  L=stage?(save['l'+id+D]||0):0
  persist()
  go('select')
}
function modeControls(vertical){
  if(!hasModes(id))return false
  var main=classic(id)
  if(vertical){
    btn(34,540,343,60,modeName(id),function(){chooseMode(false)},main?gold:null)
    btn(391,540,343,60,'Etapy',function(){chooseMode(true)},main?null:gold)
  }else{
    btn(395,22,279,57,modeName(id),function(){chooseMode(false)},main?gold:null)
    btn(690,22,279,57,'Etapy',function(){chooseMode(true)},main?null:gold)
  }
  if(!main)return false
  var line=isEndless()?'Rekord   '+(save[bestKey()]||0):id==21?'Swobodna symulacja':'Wygrane   '+(save[bestKey()]||0)
  var note=isEndless()?'Graj do utraty żyć. Wynik zapisuje się po zakończeniu.':'Bez wyboru etapu. Każda partia zaczyna się od początku.'
  if(id==27)note='Co piąta fala to boss. Pokonaj go, żeby odzyskać życie.'
  if(id==21)note='Ustaw kolonię i obserwuj ją bez limitu pokoleń.'
  var x=vertical?384:512,y=vertical?686:485
  txt(line,x,y,32,gold)
  txt(note,x,y+54,22,white,'center',vertical?710:820)
  if(vertical)btn(126,839,516,83,'GRAJ',start,gold)
  else btn(369,586,286,72,'GRAJ',start,gold)
  return true
}
function key(i,d,l){
  return (i==25&&save.english?'en':'')+([6,8,9,11,14,20].indexOf(i)>=0?'v22':i==27?'v21':'')+'s'+i+'-'+d+'-'+l
}
function procaOpen(k){return k==0||!!save[key(11,0,k-1)]}
function difficultyCount(i){return i==11?1:i==14?4:3}
function total(i){
  var t=0;
  for(var d=0;d<difficultyCount(i);d++)for(var l=0;l<10;l++)t+=save[key(i,d,l)]||0;
  return t
}
function go(m){
  mode=m;
  dirty=true;
  active={};
  notice='';
  particles=[];
  buttons=[]
}
function choose(i){
  id=i;
  D=limit(save['d'+id]||0,0,difficultyCount(id)-1);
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
  var a=desc[id].split(' '),s='',y=280;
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
  if(id==18)return chessSelect(false)
  difficultyButtons(false)
  if(modeControls(false))return
  seq(10,function(k){
    var x=89+85*k;
    btn(x,461,74,60,id==11&&!procaOpen(k)?'–':k+1,function(){
      if(id==11&&!procaOpen(k))return
      L=k;
      dirty=true
    },L==k?gold:null);
    seq(save[key(id,D,k)]||0,function(j){
      sprite(14,x+14+j*22,544,22)
    })
  })
  txt('Etap '+(L+1)+'   /   10',218,607,25);
  var rec=save['t'+key(id,D,L)];
  txt(rec?'Rekord bez pomocy   '+rec+' s':'Pomoc kosztuje 1 ★ (min. 1)',218,645,17,mint);
  btn(369,586,286,72,'GRAJ  ▶',start,gold);
  txt('Gwiazdki   '+total(id)+' / '+(30*difficultyCount(id)),808,621,21,mint)
}
function start(){
  go('play');
  if(id==11)D=0
  if(classic(id))L=0
  seed=1111+id*251+D*103+L*17;
  tick=hints=0;
  if(classic(id))seed+=Date.now()%1000000;else save['l'+id+D]=L;
  persist();
  g={score:0,lives:3-D,time:0,draw:function(){},step:function(){},input:function(){},hint:function(){
    say(desc[id])
  }};
  games[id](g,L+10*D)
}
function end(won){
  if(mode!='play')return;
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
  notice=s;
  until=Date.now()+3200;
  dirty=true
}
function burst(x,y){
  for(var i=0;i<12;i++)particles.push([x,y,cos(i*2.4)*(2+i%4),sin(i*2.4)*6,18])
}
function paintOld(){
  dirty=false;
  buttons=[]
  if(mode=='home')return home()
  if(mode=='select')return select()
  backdrop();
  g.draw();
  particles.forEach(function(p){
    dot(p[0],p[1],p[4]/3,gold)
  })
  if(portrait)portraitHUD();else{
    box(0,0,1024,72,'rgba(6,15,37,.95)');
    btn(12,9,88,49,'II',function(){
      go('pause')
    })
    txt(names[id],119,36,23,white,'left',208);
    txt(g.stageText||stageLabel(),383,36,18,mint,'center',100);
    txt(g.info||'',589,36,21,gold,'center',305)
    if(!g.online)btn(762,9,137,49,'Podpowiedź',function(){
      hints++;
      g.hint();
      dirty=true
    });
    if(!g.online)btn(910,9,102,49,'Od nowa',start)
  }
  if(notice&&!portrait){
    box(34,80,956,48,fade,16);
    txt(notice,512,104,20,gold,'center',920)
  }
  if(mode!='play'){
    if(portrait){
      c.setTransform(1,0,0,1,0,0);
      box(0,0,768,1024,'rgba(3,8,26,.72)');
      transform(.75,0,225)
    }
    buttons=[];
    box(0,0,1024,768,'rgba(3,8,26,.7)');
    box(218,151,588,476,navy,30,'#8894bb');
    var win=mode=='won',pause=mode=='pause'
    txt(pause?'Pauza':g.result?g.result:win?'Etap ukończony!':'Spróbuj ponownie',512,226,42,gold)
    if(!pause&&classic(id))txt(g.summary,512,310,28,white);else if(win)seq(stars,function(i){
      sprite(14,512+(i-(stars-1)/2)*90,314,79)
    })
    else txt(pause?names[id]:g.answer?'Hasło '+g.answer:'Etap '+(L+1),512,302,28)
    btn(274,375,476,62,pause?'Wznów':win&&!classic(id)&&L<9?'Następny etap':'Zagraj ponownie',function(){
      if(pause){
        go('play');
        g.drag=false
      }else{
        if(win&&!classic(id)&&L<9)L++;
        start()
      }
    },gold)
    btn(274,458,476,55,(hasModes(id)||g.online)?'Wybór trybu':'Wybór etapów',function(){
      go('select')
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
    e.preventDefault();
    var a=e.changedTouches||[e];
    for(var j=0;j<a.length;j++){
      var p=a[j];
      input(i<4?M.min(2,i):i-4,p.clientX*cv.width/innerWidth,p.clientY*cv.height/innerHeight,p.identifier||0)
    }
  },false)
})
function pause(){
  if(mode=='play')go('pause')
}
window.onblur=pause;
document.addEventListener('visibilitychange',function(){
  if(document.hidden)pause()
})
function frame(){
  var now=Date.now();
  if(now-last>=30){
    last=now;
    if(mode=='home')inertia();
    if(mode=='play'){
      tick++;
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
    if(dirty)paint()
  }
  requestAnimationFrame(frame)
}
var games=[]
function island(x,y,w,h){
  box(x,y,w,h,grad(y,h,'#b87842','#542846'),10,'#452441');
  box(x-3,y-3,w+6,17,grad(y-3,17,'#ceff6b','#3aa157'),8,'#2b593c');
  for(var i=13;i<w-7;i+=24)dot(x+i,y+22,4,'#753c32')
}

// Flappy – lot
games[0]=function(o){
  var y=373,v=0,w=236-D*39-L*3,goal=7+L,s=5.3+D+L*.16,a=seq(4,function(i){
    return [565+i*344,251+rand(325)]
  })
  o.live=true;
  o.input=function(t){
    if(!t){
      o.run=true;
      v=-10
    }
  }
  o.step=function(){
    if(!o.run)return;
    y+=v+=.78;
    if(y<91||y>750)return end(false)
    a.forEach(function(p){
      p[0]-=s+(isEndless()?M.min(1.6,o.score*.04):0);
      if(A(p[0]-210)<53&&A(p[1]-y)>w/2-18)end(false)
      if(p[0]<210&&!p[2]){
        p[2]=1;
        burst(210,y);
        if(++o.score==goal&&!isEndless())end(true)
      }
      if(p[0]<-70){
        p[0]+=1376;
        p[1]=248+rand(329);
        p[2]=0
      }
    })
  }
  o.draw=function(){
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal;
    a.forEach(function(p){
      var x=p[0]-34,b=p[1]-w/2,h=b+w;
      box(x,40,68,b-40,'#675d84',12,'#363051');
      island(x-9,b-21,86,24);
      island(x-7,h,82,800-h);
      if(!p[2])sprite(14,x+34,p[1],39)
    });
    sprite(0,210,y,67,v*.03);
    if(!o.run)promptBar('Dotknij, aby wzlecieć')
  }
  o.hint=function(){
    say('Wzbijaj się, kiedy smok jest odrobinę poniżej środka następnej bramy.')
  }
}
function promptBar(s){
  if(portrait)return;
  box(193,648,638,63,fade,23);
  txt(s,512,680,24)
}

// Pong
games[1]=function(o){
  var x,y,u,v,p=414,b=414,h=172-21*D,bot=0,delay=0
  function reset(){
    x=512;
    y=414;
    u=-(10+D+L*.4);
    v=rand(11)-5||4;
    delay=22
  }
  reset();
  o.live=true;
  o.input=function(t,X,Y){
    o.run=true;
    p=limit(Y,84+h/2,752-h/2)
  }
  o.step=function(){
    if(!o.run||delay-->0)return;
    x+=u;
    y+=v;
    if(y<98||y>739){
      y=limit(y,98,739);
      v=-v
    }
    var speed=4.4+D*1.75+L*.23;
    b=limit(b+limit((u>0?y:415)-b,-speed,speed),150,684)
    if((x<68&&u<0&&x>39&&A(p-y)<h/2+13)||(x>956&&x<985&&u>0&&A(b-y)<80)){
      v=limit((y-(u>0?b:p))*.15,-13,13);
      u=-limit(u*1.05,-22,22);
      burst(x,y)
    }
    if(x<0||x>1024){
      if(x<0)bot++;else o.score++;
      reset();
      if(bot==5||o.score==5)end(bot<5)
    }
  }
  o.draw=function(){
    o.info=o.score+'   :   '+bot;
    box(13,79,998,680,'rgba(8,18,55,.52)',32,mint);
    for(var i=97;i<756;i+=36)line(512,i,512,i+14,white,3);
    box(32,p-h/2,19,h,mint,9);
    box(973,b-67,19,134,red,9);
    dot(x,y,18,gold);
    if(!o.run)promptBar('Przeciągnij paletkę po lewej')
  }
  o.hint=function(){
    say('Odbicie końcem paletki daje większy kąt. Celuj w przeciwległy róg.')
  }
}

// Rzut nożem
games[2]=function(o){
  var a=0,blades=[1,3],goal=7+D+F(L/3),fly=0,speed=.028+D*.012+L*.002,bonus=2
  o.live=true;
  o.input=function(t){
    if(!t&&!fly)fly=645
  }
  function gap(z){
    return M.min.apply(null,blades.map(function(b){
      return A(M.atan2(sin(b+z),cos(b+z)))
    }))
  }
  o.step=function(){
    a+=speed*(1+.43*sin(tick*.04));
    if(fly){
      fly-=28;
      if(fly<=468){
        fly=0;
        if(gap(a)<.255)return end(false);
        blades.push(-a);
        burst(512,449);
        if(cos(bonus+a)>.96){
          bonus+=2;
          o.bonus=(o.bonus||0)+1
        }
        if(++o.score==goal)end(true)
      }
    }
  }
  o.draw=function(){
    o.info=o.score+' / '+goal+'     ★ '+(o.bonus||0)
    for(var i=7;i>=1;i--)dot(512,308,i*20,i%2?'#582e24':'#cc773a')
    dot(512,308,113,'#efa85e');
    for(i=1;i<6;i++)dot(512,308,100-15*i,i%2?'#cd7740':'#e9944c')
    function item(b,n,size,r){
      var z=b+a;
      sprite(n,512-sin(z)*r,308+cos(z)*r,size,z)
    }
    blades.forEach(function(b){
      item(b,2,109,175)
    });
    item(bonus,14,42,131);
    sprite(2,512,fly||647,115);
    dot(512,308,27,gold);
    if(o.assist)box(754,632,210,58,gap(a+speed*7)>.34?mint:red,18),txt('Teraz?',859,661,23,navy)
  }
  o.hint=function(){
    o.assist=true;
    say('Zielony wskaźnik sugeruje dobry moment. Uwzględnia lot ostrza.')
  }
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

// Snake
games[3]=function(o){
  var snake=[311,310,309,308],dir=1,next=1,goal=6+L,rock=seq(D*5+F(L/2),function(){
    return rand(245)
  }),food=319
  swipe(o,function(d){
    if(dir!=-d)next=d;
    o.run=true
  })
  function bad(d){
    var h=snake[0];
    return outside(h,d)||snake.indexOf(h+d)>=0||rock.indexOf(h+d)>=0
  }
  o.step=function(){
    if(!o.run||tick%M.max(2,[6,4,3][D]-(isEndless()?F(o.score/9):0)))return;
    dirty=true;
    dir=next;
    if(bad(dir))return end(false);
    snake.unshift(snake[0]+dir);
    if(snake[0]==food){
      burst(gx(food),gy(food));
      if(snake.length+rock.length>=600){o.score++;return end(true)}
      do{
        food=rand(600)
      }while(snake.indexOf(food)>=0||rock.indexOf(food)>=0);
      if(++o.score==goal&&!isEndless())end(true)
    }else snake.pop()
  }
  o.draw=function(){
    gridSea();
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal;
    rock.forEach(function(j){
      sprite(13,gx(j),gy(j),31)
    });
    sprite(14,gx(food),gy(food),33);
    snake.forEach(function(j,i){
      if(i)dot(gx(j),gy(j),15,i%2?mint:'#28ac94')
    });
    box(gx(snake[0])-15,gy(snake[0])-15,30,30,gold,9);
    if(!o.run)promptBar('Przesuń palcem, by rozpocząć')
  }
  o.hint=function(){
    var d=[1,-1,30,-30].filter(function(j){
      return !bad(j)
    }).sort(function(a,b){
      function f(q){
        return dist(gx(food)-gx(q+snake[0]),gy(food)-gy(q+snake[0]))
      }
      return f(a)-f(b)
    })[0];
    say('Najbliższy bezpieczny kierunek '+({1:'→','-1':'←',30:'↓','-30':'↑'}[d]||'—'))
  }
}

// Snake – arena
games[4]=function(o){
  var food=seq(35,function(){
    return [45+rand(929),110+rand(625)]
  }),worms=seq(3+D,function(i){
    return {x:165+i*157,y:i%2?202:523,z:0,path:[],len:38}
  }),target=[735,523],goal=12+L*2
  o.live=true;
  o.input=function(t,x,y){
    target=[x,y];
    o.run=true
  }
  function range(w,p){
    return dist(w.x-p[0],w.y-p[1])
  }
  o.step=function(){
    if(!o.run)return;
    worms.forEach(function(w,i){
      var p=i?food.reduce(function(a,b){
        return range(w,a)<range(w,b)?a:b
      }):target
      var d=M.atan2(p[1]-w.y,p[0]-w.x)-w.z;
      w.z+=limit(M.atan2(sin(d),cos(d)),-.23,.23)
      var s=i?3.45+D*.68+(isEndless()?M.min(.7,o.score*.02):0):5.5;
      w.x+=cos(w.z)*s;
      w.y+=sin(w.z)*s
      if(w.x<23||w.x>1001||w.y<96||w.y>745){
        if(!i)return end(false);
        w.z+=PI;
        w.x=limit(w.x,30,994);
        w.y=limit(w.y,106,733)
      }
      w.path.unshift([w.x,w.y]);
      if(w.path.length>w.len)w.path.pop()
      food.forEach(function(q,j){
        if(range(w,q)<22){
          food[j]=[49+rand(920),120+rand(597)];
          w.len=M.min(360,w.len+5);
          if(!i){
            burst(w.x,w.y);
            if(++o.score==goal&&!isEndless())end(true)
          }
        }
      })
      worms.forEach(function(v,j){
        if(j==i)return;
        for(var k=3;k<v.path.length;k+=3)if(range(w,v.path[k])<22){
          if(!i)return end(false);
          w.x=80+rand(820);
          w.y=155;
          w.path=[];
          w.len=25;
          break
        }
      })
    })
  }
  o.draw=function(){
    box(9,81,1006,678,'rgba(7,14,35,.6)',22,mint);
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal;
    food.forEach(function(p){
      sprite(12,p[0],p[1],25)
    });
    worms.forEach(function(w,i){
      for(var j=w.path.length-1;j>=0;j-=2)dot(w.path[j][0],w.path[j][1],13,[mint,gold,red,'#b483ff','#ef88ca'][i]);
      sprite(i?3:4,w.x,w.y,42)
    });
    if(!o.run)promptBar('Ty sterujesz fioletowym wężem')
  }
  o.hint=function(){
    var w=worms[0];
    target=food.reduce(function(a,b){
      return range(w,a)<range(w,b)?a:b
    });
    say('Obrano kurs na najbliższy kryształ. Omijaj krawędzie.')
  }
}

// Paper – terytorium
games[5]=function(o){
  var land={},tail=[],p=312,d=0,next=0,goal=23+L*2+D*5,en=seq(2+D,function(i){
    return [i*121+67,1]
  })
  for(var i=8;i<13;i++)for(var j=10;j<15;j++)land[i*30+j]=1
  swipe(o,function(q){
    if(q!=-d)next=q
  })
  function fill(){
    tail.forEach(function(k){
      land[k]=1
    });
    tail=[];
    var q=[],seen={}
    function add(k){
      if(!land[k]&&!seen[k]){
        seen[k]=1;
        q.push(k)
      }
    }
    for(var k=0;k<600;k++)if(k<30||k>=570||k%30==0||k%30==29)add(k)
    for(k=0;k<q.length;k++)[1,-1,30,-30].forEach(function(t){
      if(!outside(q[k],t))add(q[k]+t)
    })
    for(k=0;k<600;k++)if(!seen[k])land[k]=1
    if(Object.keys(land).length>=goal*6)end(true)
  }
  o.step=function(){
    if(!next||tick%4)return;
    dirty=true;
    d=next;
    if(outside(p,d)){
      next=d=0;
      return
    }
    p+=d;
    if(tail.indexOf(p)>=0)return end(false)
    if(land[p]){
      if(tail.length)fill()
    }else tail.push(p)
    en.forEach(function(e){
      if(rand(9)==0||outside(e[0],e[1]))e[1]=[1,-1,30,-30][rand(4)];
      if(!outside(e[0],e[1]))e[0]+=e[1];
      if(tail.indexOf(e[0])>=0)end(false)
    })
  }
  o.draw=function(){
    gridSea();
    o.info=F(Object.keys(land).length/6)+'% / '+goal+'%';
    Object.keys(land).forEach(function(k){
      box(gx(+k)-16,gy(+k)-16,32,32,'#169b98',3)
    });
    tail.forEach(function(k){
      dot(gx(k),gy(k),10,gold)
    });
    en.forEach(function(e){
      box(gx(e[0])-13,gy(e[0])-13,26,26,red,5)
    });
    box(gx(p)-15,gy(p)-15,30,30,mint,6,white);
    if(!next)promptBar('Przesuń palcem, żeby ruszyć')
  }
  o.hint=function(){
    say('Zrób mały prostokąt i wróć na turkusowe pole. Możesz zatrzymać się na brzegu.')
  }
}

// Bouncy Ball
games[6]=function(o){
  var radius=23,x=114,y=597,vy=0,velocity=0,grounded=true,camera=0,mark=-1
  var platforms=[{x:0,y:620,w:343}],count=9+L+2*D
  for(var i=1;i<=count;i++){
    var previous=platforms[i-1]
    var gap=114+D*25+L*4+rand(56)
    var height=limit(previous.y+38-rand(99),423,643)
    var width=207-D*22+rand(96)
    if(i==count)width=252
    platforms.push({x:previous.x+previous.w+gap,y:height,w:width,
      spikes:i<count&&i>1&&rand(6)<D+1?32+rand(36):0,
      moving:i<count&&(i+L)%5==0})
  }
  var finish=platforms[count]
  o.live=true
  function altitude(p){
    return p.y+(p.moving?sin(tick*.039)*25:0)
  }
  o.input=function(t,X){
    if(t==0&&X>550&&grounded){
      vy=-18
      grounded=false
      burst(x-camera,y+radius)
    }
  }
  o.step=function(){
    var direction=0
    Object.keys(active).forEach(function(k){
      if(active[k][0]<320)direction=active[k][0]<162?-1:1
    })
    if(direction)velocity=limit(velocity+direction*2.7,-9.6,9.6)
    else velocity*=.65
    x=limit(x+velocity,radius,finish.x+finish.w-radius)
    camera=limit(x-335,0,finish.x+finish.w-1024)
    var foot=y+radius
    var falling=(vy+=.83)>=0
    y+=vy
    var surface=null,top=Infinity
    if(falling)platforms.forEach(function(p){
      var h=altitude(p)
      if(x+radius*.64<=p.x||x-radius*.64>=p.x+p.w)return
      if(foot<=h+3&&y+radius>=h&&h<top){surface=p;top=h}
    })
    grounded=!!surface
    if(surface){
      y=top-radius
      vy=0
      var index=platforms.indexOf(surface)
      o.score=M.max(o.score,index)
      if(index==count&&x>surface.x+surface.w-70)return end(true)
      if(surface.spikes&&A(x-surface.x-surface.w*.56)<surface.spikes*.5+radius*.6)end(false)
    }
    else if(y>780)end(false)
  }
  o.draw=function(){
    o.info='Platformy '+o.score+' / '+count
    platforms.forEach(function(p,i){
      var px=p.x-camera,h=altitude(p)
      if(px+p.w<0||px>1024)return
      island(px,h,p.w,760-h)
      if(p.spikes){
        for(var j=-1;j<=1;j++){
          c.fillStyle='#ff777a'
          c.beginPath()
          c.moveTo(px+p.w*.56+j*20-10,h)
          c.lineTo(px+p.w*.56+j*20,h-23)
          c.lineTo(px+p.w*.56+j*20+10,h)
          c.fill()
        }
      }
      if(i==count)sprite(5,px+p.w-49,h-56,87)
      if(i==mark)dot(px+p.w-19,h-9,8,gold)
    })
    sprite(6,x-camera,y,51,x*.035)
    if(portrait)return
    box(27,655,126,87,fade,23)
    box(173,655,126,87,fade,23)
    arrow(90,698,PI,white,24)
    arrow(236,698,0,white,24)
    box(794,655,200,87,fade,23)
    txt('SKOK',894,699,28,gold)
  }
  o.hint=function(){
    mark=M.min(o.score,count-1)
    say('Rozpędź kulę i skocz przy złotym znaczniku. Trzymaj kierunek również w powietrzu.')
  }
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

// Number Match
games[7]=function(o){
  var n=6+D*2,s=F(606/n),b=board(n,n,s,512-n*s/2,125),a=[],sel=-1,pair=[],mix=0
  for(var i=0;i<n*n/2;i++){
    var r=1+rand(9);
    a.push(r,rand(2)?r:10-r)
  }
  shuffle(a)
  function ok(i,j){
    if(i==j||!a[i]||!a[j]||a[i]!=a[j]&&a[i]+a[j]!=10)return false
    var u=j%n-i%n,v=F(j/n)-F(i/n),l=M.max(A(u),A(v));
    if(u&&v&&A(u)!=A(v))return false
    for(var k=1;k<l;k++)if(a[i+k*(j-i)/l])return false;
    return true
  }
  function find(){
    for(var i=0;i<a.length;i++)for(var j=i+1;j<a.length;j++)if(ok(i,j))return [i,j];
    return []
  }
  function check(){
    if(!a.some(Boolean))return end(true);
    if(!find().length){
      var vals=a.filter(Boolean);
      mix++;
      shuffle(vals);
      a=vals.concat(seq(n*n-vals.length,function(){
        return 0
      }));
      if(!find().length){
        for(var i=1;i<vals.length;i++)if(a[0]==a[i]||a[0]+a[i]==10){
          var z=a[i];
          a[i]=a[1];
          a[1]=z;
          break
        }
      }
      say('Brak ruchów. Pozostałe liczby zostały przetasowane.')
    }
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||!a[i])return;
    pair=[];
    if(ok(sel,i)){
      a[i]=a[sel]=0;
      sel=-1;
      burst(x,y);
      o.score++;
      check()
    }else sel=i==sel?-1:i
  }
  o.hint=function(){
    pair=find();
    sel=pair[0]
  }
  o.draw=function(){
    o.info='Pary '+o.score+' / '+n*n/2;
    b.base();
    a.forEach(function(v,i){
      b.tile(i,!v?navy:pair.indexOf(i)>=0?mint:sel==i?gold:'#fbe5bb',v||'',navy)
    })
  };
  check()
}
function runs(a){
  return a.join('').split(/0+/).filter(Boolean).map(function(v){
    return v.length
  }).join(' ')||'0'
}

// Nonogram
games[8]=function(o,k){
  var n=[6,8,11][D],s=F(510/n),b=board(n,n,s,347,221),sol=pics[k],a=sol.map(function(){
    return 0
  }),undo=[],mark=-1
  function apply(i,v){
    undo.push([i,a[i]]);
    a[i]=v;
    if(sol.every(function(w,j){
      return (a[j]==1)==!!w
    }))end(true)
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(!t&&i>=0){
      mark=-1;
      apply(i,(a[i]+1)%3)
    }
  }
  o.hint=function(){
    for(var i=0;i<a.length;i++)if((a[i]==1)!=!!sol[i]){
      mark=i;
      apply(i,sol[i]?1:2);
      return
    }
  }
  o.draw=function(){
    o.info=n+' × '+n;
    b.base();
    box(343,86,n*s+8,130,fade,15);
    box(193,219,147,n*s,fade,15)
    for(var j=0;j<n;j++){
      var r=runs(sol.slice(j*n,j*n+n)),v=runs(seq(n,function(i){
        return sol[i*n+j]
      }));
      txt(r,266,b.y(j*n),23);
      v.split(' ').reverse().forEach(function(q,l){
        txt(q,b.x(j),196-l*20,18)
      })
    }
    a.forEach(function(v,i){
      b.tile(i,i==mark?gold:v==1?mint:'#35476a',v==2?'×':'')
    });
    btn(28,341,140,57,'Cofnij',function(){
      var u=undo.pop();
      if(u)a[u[0]]=u[1];
      mark=-1
    });
    if(portrait)return;
    txt('1 ×   pełne',99,458,19);
    txt('2 ×   puste',99,498,19)
  }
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

// Unblock
games[9]=function(o,k){
  var a=crates[k],hist=[],hint=null,index=-1,offset=0,opts=[]
  o.input=function(t,x,y,p){
    if(!t){
      index=-1;
      hint=null;
      opts=moves(a);
      a.forEach(function(v,i){
        if(x>=212+v[0]*100&&y>=119+v[1]*100&&x<212+(v[0]+(v[2]?1:v[3]))*100&&y<119+(v[1]+(v[2]?v[3]:1))*100)index=i
      });
      offset=0
    }
    if(index<0)return;
    var lo=0,hi=0;
    opts.forEach(function(m){
      if(m[0]==index){
        lo=M.min(lo,m[1]);
        hi=M.max(hi,m[1])
      }
    });
    offset=limit(a[index][2]?y-p[1]:x-p[0],lo*100,hi*100)
    if(t==2){
      if(R(offset/100)){
        hist.push(a);
        a=shifted(a,[index,R(offset/100)]);
        if(a[0][0]==4)end(true)
      }
      index=-1
    }
  }
  o.hint=function(){
    hint=solve(a)
  }
  o.draw=function(){
    o.info='Ruchy  '+hist.length
    var frame=grad(109,617,'#be9866','#725135')
    box(193,104,636,630,frame,19,'#e1ba83')
    box(208,115,608,608,'#503527',9,'#301d18')
    box(213,120,598,598,grad(120,598,'#684d35','#3c2b21'),8)
    box(807,321,58,96,'#3c2b21',4)
    arrow(848,369,0,'#dfa35d',19)
    btn(28,572,144,58,'Cofnij',function(){
      if(hist.length)a=hist.pop()
      hint=null
    })
    a.forEach(function(p,i){
      var x=217+p[0]*100+(i==index&&!p[2]?offset:0),y=124+p[1]*100+(i==index&&p[2]?offset:0)
      var w=91+(p[2]?0:100*(p[3]-1)),h=91+(p[2]?100*(p[3]-1):0)
      var cue=hint&&hint[0]==i
      box(x,y+5,w,h,'#2c1713',8)
      var face=i?grad(y,h,'#efbf80','#a96a36'):grad(y,h,'#f77a60','#b53232')
      box(x,y,w,h,face,7,cue?mint:i?'#f0c183':'#ffb294')
      c.save()
      shape(x+2,y+2,w-4,h-4,5)
      c.clip()
      c.lineWidth=1.5
      for(var j=0;j<20;j++){
        var t=4+j*4.65
        c.strokeStyle=j%3?'rgba(99,43,22,.12)':'rgba(255,244,198,.24)'
        c.beginPath()
        if(p[2]){
          c.moveTo(x+t,y)
          c.bezierCurveTo(x+t+sin(j)*9,y+h*.35,x+t-cos(j)*6,y+h*.64,x+t+3,y+h)
        }else{
          c.moveTo(x,y+t)
          c.bezierCurveTo(x+w*.35,y+t+sin(j)*9,x+w*.65,y+t-cos(j)*5,x+w,y+t+3)
        }
        c.stroke()
      }
      c.restore()
      if(cue){
        box(x+w/2-39,y+h/2-27,78,54,navy,10)
        arrow(x+w/2-16,y+h/2,(p[2]?PI/2:0)+(hint[1]<0?PI:0),mint,14)
        txt(A(hint[1]),x+w/2+17,y+h/2,28,mint)
      }else if(!i)arrow(x+w/2,y+h/2,0,'rgba(255,225,182,.8)',18)
    })
  }
}

// Platformówka – lis
games[10]=function(o){
  var x=110,y=580,v=0,cam=0,on=true,last=0,a=[[0,610,324]],count=9+L,help=false
  for(var i=1;i<=count;i++){
    var p=a[i-1];
    a.push([p[0]+p[2]+68+rand(49)+D*14+L,limit(p[1]+rand(135)-70,347,610),215+rand(92),i<count&&rand(4)<=D,1])
  }
  o.live=true;
  o.input=function(t,X,Y){
    if(!t&&X>550&&on){
      v=-18;
      on=false
    }
  }
  o.step=function(){
    var d=0;
    Object.keys(active).forEach(function(k){
      var u=active[k][0];
      if(u<550)d=u<163?-1:1
    })
    x=M.max(27,x+7*d);
    cam=M.max(0,x-328);
    var old=y;
    y+=v+=.91;
    on=false
    a.forEach(function(p,i){
      var u=p[0],w=p[2],h=p[1],z=u+w*.5+sin(tick*.046+i)*53
      if(x>u-13&&x<u+w+13&&old+30<=h+.01&&y+30>=h&&v>=0){
        y=h-30;
        on=true;
        v=0;
        last=i
      }
      if(p[4]&&dist(x-u-47,y-h+71)<44){
        p[4]=0;
        o.score++;
        burst(x-cam,y)
      }
      if(p[3]&&A(x-z)<39&&A(y-(h-23))<46){
        if(v>0&&old<h-51){
          p[3]=0;
          v=-12;
          burst(z-cam,h-20)
        }else fail()
      }
      if(i==count&&x>u+w-70&&y<h)end(true)
    })
    if(y>812)fail()
  }
  function fail(){
    if(--o.lives<=0)return end(false);
    x=a[last][0]+30;
    y=a[last][1]-30;
    v=0;
    o.penalty=1
  }
  o.draw=function(){
    o.info='♥ '+o.lives+'    ★ '+o.score+' / '+count
    a.forEach(function(p,i){
      var u=p[0]-cam,h=p[1],w=p[2];
      if(u>1040||u+w<0)return;
      island(u,h,w,820-h);
      if(p[3])sprite(15,u+w*.5+sin(tick*.046+i)*53,h-23,52);
      if(p[4])sprite(14,u+47,h-71,47);
      if(i==count)sprite(5,u+w-50,h-60,128);
      if(help)dot(u+w-32,h-11,9,gold)
    })
    sprite(10,x-cam,y,74);
    if(portrait)return;
    box(27,655,126,87,fade,23);
    box(173,655,126,87,fade,23);
    arrow(90,698,PI,white,24);
    arrow(236,698,0,white,24);
    box(794,655,200,87,fade,23);
    txt('SKOK',894,699,28,gold)
  }
  o.hint=function(){
    help=true;
    say('Trzymaj prawą strzałkę i skacz przy złotej kropce drugim palcem.')
  }
}

// Memory
games[12]=function(o){
  var n=[4,6,8][D],s=142,b=board(n,4,F(M.min(149,930/n)),512-n*F(M.min(149,930/n))/2,D==2?181:119),cards=shuffle(seq(n*4,function(i){
    return F(i/2)
  })),up=[],done={},wait=0,tries=n*5-L-1-D*2,show=0
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||i<0||wait||done[i]||up.indexOf(i)>=0)return;
    up.push(i);
    if(up.length==2){
      tries--;
      wait=21
    }
  }
  o.step=function(){
    if(show&&!--show)dirty=true;
    if(wait&&!--wait){
      dirty=true;
      if(cards[up[0]]==cards[up[1]]){
        done[up[0]]=done[up[1]]=1;
        o.score++;
        burst(b.x(up[1]),b.y(up[1]))
      }
      up=[];
      if(o.score==n*2||tries<=0)end(o.score==n*2)
    }
  }
  o.hint=function(){
    show=42
  }
  o.draw=function(){
    o.info='Próby  '+tries+'     Pary  '+o.score;
    b.base();
    cards.forEach(function(v,i){
      var open=show||up.indexOf(i)>=0||done[i];
      b.tile(i,done[i]?'#267c80':open?'#fff1c8':'#3e5491');
      if(open)sprite(v,b.x(i),b.y(i),D==2?93:120);else{
        dot(b.x(i),b.y(i),39,'#24396b');
        txt('?',b.x(i),b.y(i),43,mint)
      }
    })
  }
}
function adjacent(i,n){
  var a=[];
  for(var j=0;j<n*n;j++)if(j!=i&&A(i%n-j%n)<=1&&A(F(i/n)-F(j/n))<=1)a.push(j);
  return a
}

// Saper
games[13]=function(o){
  var n=8+D*2,b=board(n,n,F(610/n),208,115),mine={},open={},flag={},flags=false,count=8+D*11+L,ready=false
  function num(i){
    return adjacent(i,n).filter(function(j){
      return mine[j]
    }).length
  }
  function reveal(i){
    if(open[i]||flag[i])return;
    if(!ready){
      ready=true;
      shuffle(seq(n*n,function(j){
        return j
      }).filter(function(j){
        return j!=i&&adjacent(i,n).indexOf(j)<0
      })).slice(0,count).forEach(function(j){
        mine[j]=1
      })
    }
    if(mine[i])return end(false);
    open[i]=true;
    if(!num(i))adjacent(i,n).forEach(reveal);
    if(Object.keys(open).length==n*n-count)end(true)
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||i<0||open[i])return;
    if(flags){
      if(flag[i])delete flag[i];else flag[i]=1
    }else reveal(i)
  }
  o.hint=function(){
    for(var i=0;i<n*n;i++)if(!open[i]&&!mine[i]){
      delete flag[i];
      return reveal(i)
    }
  }
  o.draw=function(){
    o.info='Miny  '+count+'    Flagi  '+Object.keys(flag).length;
    b.base();
    btn(29,311,146,62,'Odkrywaj',function(){
      flags=false
    },flags?null:mint);
    btn(29,394,146,62,'Flaga',function(){
      flags=true
    },flags?gold:null)
    for(var i=0;i<n*n;i++){
      var r=open[i]?num(i):0;
      b.tile(i,open[i]?navy:'#ba7845',r||'',[white,mint,gold,red][r]);
      if(flag[i])sprite(5,b.x(i),b.y(i),41);
      if(mode=='lost'&&mine[i])sprite(13,b.x(i),b.y(i),41)
    }
  }
}

// Sudoku
games[14]=function(o,k){
  var b=board(9,9,69,117,108),sol=sud[k][0],orig=sud[k][1],a=orig.slice(),sel=a.indexOf(0),hist=[]
  function write(v){
    if(sel<0||orig[sel])return;
    hist.push([sel,a[sel]]);
    a[sel]=v;
    if(D==3&&v&&v!=sol[sel])say('Sprawdź brakujące cyfry w podświetlonym wierszu, kolumnie i bloku.');
    if(a.join('')==sol.join(''))end(true)
  }
  o.input=function(t,x,y){
    if(!t)sel=b.at(x,y)
  }
  o.hint=function(){
    if(sel<0||a[sel]==sol[sel])for(var i=0;i<81;i++)if(a[i]!=sol[i]){
      sel=i;
      break
    }
    write(sol[sel])
  }
  o.draw=function(){
    o.info='Puste pola  '+a.filter(function(v){
      return !v
    }).length;
    b.base();
    a.forEach(function(v,i){
      b.tile(i,i==sel?gold:v&&v==a[sel]?'#98c9d6':D==3&&sel>=0&&(F(i/9)==F(sel/9)||i%9==sel%9||F(i/27)==F(sel/27)&&F(i%9/3)==F(sel%9/3))?'#c3dfe4':'#faebcf',v||'',orig[i]?navy:v==sol[i]?'#087f71':'#db2240')
    })
    for(var j=1;j<=2;j++){
      line(117+207*j,108,117+207*j,729,navy,6);
      line(117,108+207*j,738,108+207*j,navy,6)
    }
    seq(9,function(i){
      btn(771+i%3*76,206+F(i/3)*86,65,68,i+1,function(){
        write(i+1)
      })
    });
    btn(771,488,218,58,'Wymaż',function(){
      write(0)
    });
    btn(771,562,218,58,'Cofnij',function(){
      var t=hist.pop();
      if(t){
        sel=t[0];
        a[sel]=t[1]
      }
    })
  }
}
function checkMoves(a,side,only){
  var jumps=[],steps=[]
  a.forEach(function(p,i){
    if(side*p<=0||only!=null&&only!=i)return
    ;
    [-1,1].forEach(function(x){
      [-1,1].forEach(function(y){
        var j=i+x+y*8,k=j+x+y*8;
        if(i%8+x<0||i%8+x>7||j<0||j>=64)return
        if(!a[j]&&(y==-side||A(p)==2))steps.push([i,j])
        if(side*a[j]<0&&i%8+x*2>=0&&i%8+x*2<=7&&k>=0&&k<64&&!a[k])jumps.push([i,k,j])
      })
    })
  })
  return jumps.length||only!=null?jumps:steps
}
function checkPlay(a,m){
  var t=a.slice(),p=t[m[0]];
  t[m[0]]=0;
  t[m[1]]=m[1]<8&&p>0||m[1]>55&&p<0?p*2/A(p):p;
  if(m.length==3)t[m[2]]=0;
  return t
}
function checkAI(a,side,depth,only,alpha,beta){
  var list=checkMoves(a,side,only),top=-9999,best=null
  if(!list.length)return [-500-depth,null]
  if(!depth)return [side*a.reduce(function(v,p,i){
    return v+p*10+(p==1?(7-F(i/8))*.24:p==-1?-F(i/8)*.24:0)
  },0),null]
  for(var i=0;i<list.length;i++){
    var m=list[i],t=checkPlay(a,m),more=m.length==3&&checkMoves(t,side,m[1]).length
    var z=more?checkAI(t,side,depth-1,m[1],alpha,beta)[0]:-checkAI(t,-side,depth-1,null,-beta,-alpha)[0]
    if(z>top){
      top=z;
      best=m
    }
    alpha=M.max(alpha,z);
    if(alpha>=beta)break
  }
  return [top,best]
}

// Warcaby
games[15]=function(o){
  var b=board(8,8,79,196,102),a=seq(64,function(i){
    return (i%8+F(i/8))%2?(i<24?-1:i>=40?1:0):0
  }),sel=-1,side=1,only=null,tip=-1,hist=[],delay=0
  for(var j=0;j<L*2;j++){
    var r=checkMoves(a,side);
    if(!r.length)break;
    var m=r[rand(r.length)];
    a=checkPlay(a,m);
    while(m.length==3&&(r=checkMoves(a,side,m[1])).length){
      m=r[0];
      a=checkPlay(a,m)
    }
    side=-side
  }
  function play(m){
    if(side==1&&only==null){
      hist.push(a);
      if(hist.length>80)hist.shift()
    }
    ;
    a=checkPlay(a,m);
    tip=sel=-1
    if(m.length==3&&checkMoves(a,side,m[1]).length)sel=only=m[1];else{
      only=null;
      side=-side
    }
    if(!checkMoves(a,side,only).length)return end(side<0);
    if(side<0)delay=14
  }
  o.step=function(){
    if(side<0&&--delay<=0){
      var q=checkMoves(a,side,only);
      play(D?checkAI(a,side,D==1?3:5,only,-9999,9999)[1]:q[rand(q.length)]);
      dirty=true
    }
  }
  o.input=function(t,x,y){
    if(t||side<0)return;
    var i=b.at(x,y),q=checkMoves(a,side,only).filter(function(m){
      return m[0]==sel&&m[1]==i
    });
    if(q.length)play(q[0]);else if(only==null){
      sel=i;
      tip=-1
    }
  }
  o.hint=function(){
    if(side==1){
      var m=checkAI(a,1,4,only,-9999,9999)[1];
      sel=m[0];
      tip=m[1]
    }
  }
  o.draw=function(){
    o.info=side<0?'Ruch rywala':only!=null?'Kontynuuj bicie':'Twój ruch';
    b.base();
    a.forEach(function(p,i){
      b.tile(i,i==sel?gold:(i%8+F(i/8))%2?'#8f4c31':'#ffce99');
      if(p){
        dot(b.x(i),b.y(i)+4,32,'#311620');
        dot(b.x(i),b.y(i),31,p>0?white:navy);
        dot(b.x(i),b.y(i),23,p>0?'#e7bc83':'#43506a');
        if(A(p)==2)sprite(14,b.x(i),b.y(i),43)
      }
    })
    if(side==1)checkMoves(a,side,only).forEach(function(m){
      if(m[0]==sel)dot(b.x(m[1]),b.y(m[1]),m[1]==tip?24:12,m[1]==tip?gold:mint)
    })
    btn(849,364,151,55,'Cofnij',function(){
      if(hist.length){
        a=hist.pop();
        side=1;
        sel=tip=-1;
        only=null
      }
    })
  }
}

// Kółko i krzyżyk
games[16]=function(o){
  var a=[0,0,0,0,0,0,0,0,0],b=board(3,3,200,212,117),w=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]],tip=-1,delay=0
  function res(){
    for(var j=0;j<8;j++){
      var r=w[j],v=a[r[0]];
      if(v&&v==a[r[1]]&&v==a[r[2]])return v
    }
    return a.indexOf(0)<0?2:0
  }
  function ai(p,d){
    var v=res();
    if(v||!d)return [v==2?0:v*p*(10+d)];
    var best=[-99];
    a.forEach(function(t,i){
      if(!t){
        a[i]=p;
        var z=-ai(-p,d-1)[0];
        a[i]=0;
        if(z>best[0])best=[z,i]
      }
    });
    return best
  }
  if(L%2)a[[4,0,2,6,8][F(L/2)]]=-1;else if(L){
    a[[0,1,4,8][L/2-1]]=1;
    a[[4,4,2,0][L/2-1]]=-1
  }
  function move(i,p){
    a[i]=p;
    tip=-1;
    var v=res();
    if(v==2){
      o.penalty=2;
      end(true)
    }else if(v)end(v==1);else if(p==1)delay=13
  }
  o.step=function(){
    if(delay&&!--delay){
      var q=seq(9,function(i){
        return i
      }).filter(function(i){
        return !a[i]
      });
      move(!D&&rand(3)?q[rand(q.length)]:ai(-1,[2,3,9][D])[1],-1);
      dirty=true
    }
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(!delay&&!t&&i>=0&&!a[i])move(i,1)
  }
  o.hint=function(){
    if(!delay)tip=ai(1,9)[1]
  }
  o.draw=function(){
    o.info=delay?'Ruch rywala':'Remis = 1 ★';
    b.base();
    a.forEach(function(v,i){
      b.tile(i,i==tip?gold:'#25365d');
      var x=b.x(i),y=b.y(i);
      if(v==1){
        dot(x,y,62,mint);
        dot(x,y,45,'#25365d')
      }else if(v==-1){
        line(x-48,y-48,x+48,y+48,red,17);
        line(x+48,y-48,x-48,y+48,red,17)
      }
    })
  }
}

// Rozbijanie cegieł
games[17]=function(o){
  var w=171-20*D-L,x=512,y=621,p=512,u=6,v=-10-D,a=[],bonus=[],wide=0
  for(var i=0;i<10*(4+D+F(L/3));i++)if((i+L)%9!=1)a.push([48+i%10*93,123+F(i/10)*43,rand(16)<D*3+F(L/2)?2:1])
  o.live=true;
  o.input=function(t,X){
    p=limit(X,w/2,1024-w/2);
    o.run=true
  }
  o.step=function(){
    if(!o.run)return;
    if(wide)wide--;
    x+=u;
    y+=v;
    if(x<16||x>1008){
      x=limit(x,16,1008);
      u=-u
    }
    if(y<91){
      y=91;
      v=A(v)
    }
    if(v>0&&y>=643&&y<665&&A(x-p)<w/2+(wide?50:0)+10){
      v=-A(v);
      u=limit((x-p)*.14,-13,13)||1
    }
    for(var j=0;j<a.length;j++){
      var z=a[j];
      if(x>z[0]-13&&x<z[0]+101&&y>z[1]-13&&y<z[1]+50){
        v=-v;
        burst(x,y);
        if(!--z[2]){
          a.splice(j,1);
          if(!rand(5))bonus.push([x,y])
        }
        break
      }
    }
    bonus=bonus.filter(function(t){
      t[1]+=6;
      if(A(t[1]-660)<11&&A(t[0]-p)<w/2+40){
        wide=250;
        return false
      }
      return t[1]<765
    })
    if(!a.length)end(true);
    if(y>780){
      if(!--o.lives)return end(false);
      x=p=512;
      y=621;
      v=-11;
      o.run=false
    }
  }
  o.draw=function(){
    o.info='♥ '+o.lives+'    Cegły  '+a.length;
    a.forEach(function(t){
      box(t[0],t[1],87,37,t[2]==2?white:[mint,gold,red,'#b586ff'][F(t[1]/43)%4],9,navy);
      box(t[0]+5,t[1]+3,77,9,'rgba(255,255,255,.35)',6)
    });
    bonus.forEach(function(t){
      sprite(14,t[0],t[1],36)
    });
    dot(x,y,15,white);
    box(p-w/2-(wide?50:0),660,w+(wide?100:0),26,mint,13,white);
    if(!o.run)promptBar('Dotknij i przesuwaj paletkę')
  }
  o.hint=function(){
    wide=200;
    say('Paletka jest teraz szersza. Łap gwiazdy, żeby przedłużyć efekt.')
  }
}
