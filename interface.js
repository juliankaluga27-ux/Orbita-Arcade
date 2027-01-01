desc=desc.concat([
'Graj białymi z silnikiem szachowym. Dotknij figury i pola docelowego. Daj mata królowi rywala.',
'Przesuń palcem. Łącz równe liczby, aż uzyskasz wartość docelową.',
'Dotykaj pól. Każdy ruch przełącza pole i jego sąsiadów po bokach. Zgaś wszystkie.',
'Zmieniaj komórki i uruchom symulację. Utrzymaj kolonię przez podaną liczbę pokoleń.',
'Połącz identyczne płytki pustą drogą z najwyżej dwoma zakrętami, także poza planszą.',
'Graj czerwonymi. Rzuć kostką. Szóstka wyprowadza pionek i daje kolejny rzut. Wróć do domu.',
'Strzelaj w górę. Dotknij sąsiedniego punktu. Odbijaj się od zajętych punktów i ścian.',
'Odgadnij słowo. Zielony oznacza trafienie, żółty literę w innym miejscu. Wybierz język.',
'Dotknij, by przeskoczyć przeszkodę. Podwójny skok jest dostępny raz w powietrzu.',
'Przesuwaj statek palcem. Działa strzelają automatycznie. Unikaj zderzeń i pocisków.',
'Przesuwaj i obracaj klocki przyciskami. Układaj pełne rzędy, by je usunąć.'
])
var inkModeFor=-1
// Games that fill the whole screen of an upright phone. Their board keeps x 128-896 and ends at boardEnd().
var fullGames=[87,88,89,90,91,93,94,95,96,97,98,99]
function full(){return portrait&&phoneLayout&&fullGames.indexOf(id)>=0}
// The platform adventure shows a closer picture there, with its buttons at the bottom of the screen.
function phonePads(){return portrait&&phoneLayout&&id==92&&cv.height>=1100}
function padInset(){return phonePads()?cv.height-880:phoneGameInset}
function boardEnd(){return full()?cv.height-44-30:764}
var portrait=false,phoneLayout=false,phoneGameInset=0,scale=1,ox=0,oy=0,collect=false,side=[],pan=0,maxPan=0,speedY=0,gesture=null,category=0,boardScale=1,boardX=0,boardY=0,
groups=[1,1,1,1,1,1,1,2,2,2,1,1,2,2,2,3,3,1,3,2,2,2,2,3,3,2,1,1,2],
labels=['Wszystkie','Arcade','Logiczne','Planszowe','Ostatnie'],
signs=['','●','', 'S','', '▧','', '10','▦','','','','?','', '9','●','OX','▤','♞','2ⁿ','✦','+','萬','⚄','⚽','Aa','»','▲','▟'],
square={8:512,9:512,13:512,14:428,15:512,16:512,18:512,19:512,20:512,21:512,23:512,24:512,28:512},
palette=['#3c82c6','#197b79','#a25836','#674c9d','#9e425f','#2b6883']
function transform(s,x,y){
  scale=s;
  ox=x;
  oy=y;
  c.setTransform(s,0,0,s,x,y)
}
function resize(){
  var stage=document.getElementById('orbita-stage')
  var width=stage.clientWidth||innerWidth,height=stage.clientHeight||innerHeight
  var nextPortrait=height>width
  if(mode=='play'&&portrait!=nextPortrait)pause()
  portrait=nextPortrait
  phoneLayout=M.min(width,height)<600
  var logicalWidth=portrait?768:1024
  var logicalHeight=portrait?1024:768
  if(phoneLayout&&portrait)logicalHeight=limit(R(height/width*logicalWidth),1024,1700)
  var visualScale=M.min(width/logicalWidth,height/logicalHeight)
  cv.style.width=logicalWidth*visualScale+'px'
  cv.style.height=logicalHeight*visualScale+'px'
  cv.style.left=((width-logicalWidth*visualScale)/2)+'px'
  cv.style.top=((height-logicalHeight*visualScale)/2)+'px'
  cv.width=logicalWidth
  cv.height=logicalHeight
  phoneGameInset=phoneLayout&&portrait?M.min(132,R((logicalHeight-1024)*.36)):0
  active={}
  gesture=null
  speedY=0
  dirty=true
}
window.addEventListener('resize',resize);
window.addEventListener('orientationchange',function(){
  setTimeout(resize,300)
})
function backdrop(){
  if(ownScene.indexOf(id)>=0)return
  if([0,4,6,10,11,27].indexOf(id)>=0)scene(id==11?4:id==27?1:bg[id],0,0,1024,768);else box(0,0,1024,768,grad(0,768,'#182f49','#0d192d'))
}
function badge(i,x,y,s){
  var icon={0:0,2:2,4:4,6:6,9:9,10:10,13:13}[i]
  if(icon!=null)return sprite(icon,x,y,s*.93)
  c.save();
  c.translate(x,y);
  c.scale(s/100,s/100)
  if(i==27){
    for(var d=-1;d<=1;d+=2){
      line(21*d,19,21*d,38,gold,6)
      line(21*d,23,21*d,32,red,4)
    }
    c.fillStyle=white
    c.beginPath()
    c.moveTo(0,-44)
    c.lineTo(41,32)
    c.lineTo(13,20)
    c.lineTo(0,30)
    c.lineTo(-13,20)
    c.lineTo(-41,32)
    c.closePath()
    c.fill()
    dot(0,0,13,navy)
    dot(0,0,7,mint)
  }else if(i==11){
    line(0,39,0,0,'#ffd397',14);
    line(-28,-37,0,4,'#ffd397',14);
    line(28,-37,0,4,'#ffd397',14);
    line(-28,-35,28,-35,navy,6);
    dot(0,-29,16,red)
  }
  else if(i==1){
    box(-40,-31,10,45,white,5);
    box(30,-16,10,45,mint,5);
    dot(0,0,12,gold)
  }
  else if(i==3){
    for(var j=0;j<7;j++)box([-40,-40,-20,0,0,20,20][j],[-5,15,15,15,-5,-5,-25][j],18,18,j==6?gold:mint,6)
  }
  else if(i==15){
    dot(-13,10,29,navy);
    dot(13,-9,30,white);
    dot(13,-9,21,'#dec099')
  }
  else if(i==24){
    dot(0,0,39,white);
    dot(0,0,14,navy);
    for(var k=0;k<5;k++)dot(32*cos(k*TA/5),32*sin(k*TA/5),7,navy)
  }
  else if([5,8,17,20,21,28].indexOf(i)>=0){
    for(var h=0;h<9;h++)box(-36+h%3*25,-36+F(h/3)*25,22,22,([147,325,455,170,213,312][[5,8,17,20,21,28].indexOf(i)]>>h)&1?mint:'rgba(255,255,255,.25)',4)
  }
  else if(i==23){
    box(-36,-36,72,72,white,12);
    for(var f=-1;f<=1;f++)dot(f*20,f*20,7,navy);
    dot(20,-20,7,navy);
    dot(-20,20,7,navy)
  }
  else if(i==32){
    [[mint,red,gold],[gold,mint],[red]].forEach(function(t,j){
      box(-40+j*29,-36,23,74,'rgba(255,255,255,.2)',9,white)
      t.forEach(function(q,k){box(-37+j*29,16-k*20,17,20,q,k?2:6)})
    })
  }
  else if(i==33){
    box(-40,-40,80,80,'#2a5296',10)
    for(var e=0;e<9;e++)dot(-25+e%3*25,-25+F(e/3)*25,10,[navy,navy,mint,navy,mint,red,mint,red,red][e])
  }
  else if(badges[i])badges[i]()
  else if(i==22){
    box(-28,-35,56,75,mint,7);
    box(-28,-40,56,73,white,7);
    txt('M',0,-2,42,navy)
  }
  else txt(i==19?'2048':signs[i],0,2,i==19?31:54,white)
  c.restore()
}
function inertia(){
  if(!gesture&&A(speedY)>.25){
    pan=limit(pan+speedY,0,maxPan);
    speedY*=.88;
    dirty=true
  }
}
window.addEventListener('wheel',function(e){
  if(mode=='home'){
    pan=limit(pan+e.deltaY,0,maxPan);
    dirty=true;
    e.preventDefault()
  }
})
var started=false
function home(){
  var W=cv.width,H=cv.height,tiles=phoneLayout&&portrait,cols=portrait?2:3,list=listedGames(),cw=(W-52)/cols,dy=tiles?232:121,top=portrait?226:160,shelves=!category&&!searchText?homeShelves():[],shelf=tiles?292:212
  var strip=!category&&!searchText?186+shelves.length*shelf+(shelves.length?44:0):0
  // MultiplicatingKid has its own strip above all games instead of a card among them.
  if(strip)list=list.filter(function(i){return i!=71})
  maxPan=M.max(0,M.ceil(list.length/cols)*dy+strip+top-H+16);
  pan=limit(pan,0,maxPan)
  box(0,0,W,H,'#0c1729');
  c.save();
  c.beginPath();
  c.rect(0,top,W,H-top);
  c.clip()
  cardsUntil=Date.now()+(started?14:-1)
  started=true
  rails=[]
  if(strip&&pan<strip){
    kidStrip(26,top-pan,W-64,92);menuTiles(26,top+104-pan,W-64,70)
    shelves.forEach(function(q,n){paintShelf(q,top+186+n*shelf-pan,W,H,shelf,top)})
    if(shelves.length){btn(W-262,top+186-pan-2,190,44,'Osiągnięcia',function(){openGoals()});txt('Wszystkie gry',28,top+strip-24-pan,tiles?27:22,white,'left')}
  }
  list.forEach(function(i,k){
    var x=26+cw*(k%cols),y=top+strip+F(k/cols)*dy-pan,w=cw-12;
    if(y>H||y<top-dy)return
    gameCard(i,x,y,w)
    hit(x,y,w,dy-13,function(){
      choose(i)
    })
    hit(x+w-(tiles?70:54),y,tiles?70:54,tiles?64:50,function(){toggleFavourite(i)})
  })
  c.restore();
  box(0,0,W,top,'#0c1729');
  txt('Orbita Arcade',27,46,36,white,'left');
  hit(18,16,295,58,hitOrbita);
  txt('Wersja '+appVersion,29,74,13,'#8fa6c2','left');
  btn(W-245,22,125,48,'Ustawienia',function(){go('settings')});
  btn(W-108,22,82,48,save.mute?'Cisza':'Dźwięk',toggleSound);
  labels.forEach(function(q,k){
    var w=(W-46)/5;
    btn(25+k*w,portrait?154:88,w-10,49,q,function(){
      category=k;
      clearSearch()
      pan=speedY=0;
      dirty=true
    },k==category&&!searchText?mint:null)
  })
  if(!list.length)txt(searchText?'Nie ma gry „'+searchText+'”.':'Tu pojawią się gry, w które grasz.',W/2,top+90,26,white,'center',W-60)
  if(maxPan){
    var h=(H-top)*(H-top)/(H-top+maxPan);
    box(W-14,top+(H-top-h)*pan/maxPan,6,h,'#7193ad',3)
  }
}
// Shelves above the list: new games and games for two devices. They scroll sideways.
var rails=[],railPan={}
function homeShelves(){
  return [['new','Nowe gry',freshGames.filter(isPublic)],['net','Graj z innymi',netGames.concat([98,95,55,56,57,1]).filter(isPublic)]].filter(function(q){return q[2].length})
}
function paintShelf(q,y,W,H,height,top){
  if(y>H||y+height<top)return
  var tall=phoneLayout&&portrait,w=tall?236:190,h=height-62,far=M.max(0,q[2].length*(w+12)-W+40),x0
  railPan[q[0]]=limit(railPan[q[0]]||0,0,far)
  rails.push([q[0],y,y+height,far])
  txt(q[1],28,y+22,tall?27:22,white,'left')
  if(far)txt('›',W-34,y+20,34,railPan[q[0]]<far-4?gold:'#3a4d68')
  x0=26-railPan[q[0]]
  q[2].forEach(function(i,n){
    var x=x0+n*(w+12)
    if(x>W||x+w<0)return
    tileCard(i,x,y+44,w,h,q[0]=='new'&&newest.indexOf(i)>=0)
    hit(x,y+44,w,h,function(){choose(i)})
  })
}
// A tall card with a large picture.
function tileCard(i,x,y,w,h,isNew){
  var note=classic(i)?'':'★ '+(total(i)||0),k=['t',i,R(w),R(h),note,isFavourite(i),locked(i),isNew,save.lang].join('|')
  cached(k,x,y,w,h,function(){
    var color=palette[i%6],glow=c.createLinearGradient(0,0,w,h),s=M.min(h-76,w*.5)
    glow.addColorStop(0,color);glow.addColorStop(1,'#1b2b42')
    box(0,0,w,h,glow,20,'rgba(255,255,255,.16)')
    dot(w*.5,(h-58)/2+4,s*.62,'rgba(255,255,255,.1)')
    badge(i,w*.5,(h-58)/2+4,s)
    box(0,h-58,w,58,'rgba(8,16,32,.62)',18)
    txt(names[i],w/2,h-(note||netGames.indexOf(i)>=0?38:29),w>300?27:22,white,'center',w-22)
    if(note)txt(note,w/2,h-14,17,gold)
    if(isNew){box(10,10,76,30,red,9);txt('NOWE',48,26,18,white)}
    if(netGames.indexOf(i)>=0)netSign(20,h-16,8,mint)
    if(locked(i)){box(0,0,w,h,'rgba(70,78,90,.62)',20);padlock(w/2,(h-58)/2+4,54)}
  })
}
// Cards are drawn once and then copied, so scrolling stays smooth on old devices.
// New cards take turns: after a few milliseconds the rest waits for the next frame, so the menu shows at once.
var cardCache={},cardCount=0,cardsUntil=0
function cached(k,x,y,w,h,draw){
  var kept=cardCache[k]
  if(!kept&&Date.now()>cardsUntil){box(x,y,w,h,'#1b2b42',18);dirty=true;return}
  if(!kept){
    kept=document.createElement('canvas');kept.width=R(w);kept.height=R(h)
    var screenC=c;c=kept.getContext('2d');draw();c=screenC
    if(loaded||menuIcons.width){if(++cardCount>90){cardCache={};cardCount=1}cardCache[k]=kept}
  }
  c.drawImage(kept,x,y)
}
function gameCard(i,x,y,w){
  if(phoneLayout&&portrait){
    tileCard(i,x,y,w,219,newest.indexOf(i)>=0)
    txt(isFavourite(i)?'★':'☆',x+w-28,y+32,32,isFavourite(i)?gold:'rgba(255,255,255,.55)')
    return
  }
  var big=phoneLayout&&portrait,note=classic(i)?modeName(i):total(i),k=[i,R(w),big,note,isFavourite(i),locked(i)].join('|'),kept=cardCache[k]
  if(!kept&&Date.now()>cardsUntil){
    box(x,y,w,108,'#1b2b42',16)
    dirty=true
    return
  }
  if(!kept){
    kept=document.createElement('canvas')
    kept.width=R(w)
    kept.height=108
    var screenC=c
    c=kept.getContext('2d')
    box(0,0,w,108,'#1b2b42',16)
    box(11,12,84,84,palette[i%6],14)
    badge(i,53,54,77)
    txt(names[i],109,36,big?31:21,white,'left',w-153)
    txt(isFavourite(i)?'★':'☆',w-24,30,26,isFavourite(i)?gold:'#6f88a6')
    txt(labels[groups[i]],109,70,big?22:15,'#afc3dc','left')
    if(classic(i))txt(note,w-12,70,15,gold,'right');else{sprite(14,w-66,69,20);txt(note,w-39,70,16,gold)}
    if(netGames.indexOf(i)>=0)netSign(big?w-24:w-24,classic(i)?93:93,8,mint)
    if(locked(i)){
      box(0,0,w,108,'rgba(70,78,90,.62)',16)
      padlock(53,54,46)
    }
    c=screenC
    // Icons still loading: draw again next time.
    if(loaded||menuIcons.width){
      if(++cardCount>90){cardCache={};cardCount=1}
      cardCache[k]=kept
    }
  }
  c.drawImage(kept,x,y)
}
function kidStrip(x,y,w,h){
  var sky=c.createLinearGradient(x,0,x+w,0),tall=portrait
  sky.addColorStop(0,'#2f4fb4')
  sky.addColorStop(1,'#a83482')
  box(x,y,w,h,sky,18,'rgba(255,255,255,.35)')
  badge(71,x+52,y+h/2,84)
  txt('MultiplicatingKid',x+108,y+(tall?33:34),tall?34:28,white,'left',w-250)
  txt('Tabliczka mnożenia na czas, pokoje i klasy',x+108,y+(tall?68:66),tall?21:18,'#e3e9ff','left',w-250)
  box(x+w-128,y+h/2-26,110,52,gold,15)
  txt('GRAJ',x+w-73,y+h/2+1,23,navy)
  netSign(x+w-20,y+14,8,white)
  hit(x,y,w,h,function(){choose(71)})
}
function portraitSelect(){
  box(0,0,768,1024,'#101f35');
  btn(26,22,167,59,'‹ Wszystkie',function(){
    go('home')
  })
  badge(id,384,156,145);
  txt(names[id],384,276,43,white,'center',700)
  var s='',y=345;
  tr(desc[id]).split(' ').forEach(function(q){
    if((s+q).length>47){
      txt(s,384,y,22);
      s='';
      y+=30
    }
    s+=q+' '
  });
  txt(s,384,y,22)
  ;
  if(id==18)return loadChessMenu(true)
  if(inkModeFor==id){boardModeButtons(true);return id==71?kidSelect(true):inkSelect(true,inkGameNames[id],650)}
  boardModeButtons(true)
  if(id==15){rulesButton(154,376,460,54);labButton(true)}
  if(!pairMode())difficultyButtons(true)
  if(modeControls(true))return
  if(!hasModes(id))txt('Wybierz etap',39,568,24,white,'left');
  if(!hasModes(id))txt(total(id)+' / '+(30*difficultyCount(id)),724,568,21,gold,'right')
  seq(10,function(k){
    var x=36+k%5*142,h=610+F(k/5)*103;
    btn(x,h,128,62,id==11&&!procaOpen(k)?'–':k+1+packStart(),function(){
      if(id==11&&!procaOpen(k))return
      L=k
    },L==k?gold:null);
    seq(save[key(id,D,k)]||0,function(j){
      sprite(14,x+35+28*j,h+82,23)
    })
  })
  playButton(126,839,516,83);
  var rec=save['t'+key(id,D,L)];
  txt(rec?'Rekord bez pomocy   '+rec+' s':'Każda podpowiedź kosztuje jedną gwiazdkę',384,965,20,mint)
}
function portraitHUD(){
  collect=false;
  transform(1,0,0,0);
  box(0,0,768,123,navy);
  btn(14,15,78,56,'II',pause);
  txt(names[id],110,43,24,white,'left',330)
  if(!g.online)btn(452,15,160,56,'Podpowiedź',gameHelp);
  if(!g.online)btn(624,15,131,56,g.menu?'Menu':'Od nowa',g.menu||start)
  txt(g.stageText||stageLabel(),26,100,20,mint,'left');
  if(hacketAdmin&&!g.online)hit(16,77,172,46,hacketAdvance);
  txt(g.info||'',743,100,21,gold,'right',570)
  if(full()){
    if(notice){box(24,140,720,62,'rgba(6,14,38,.92)',16,gold);txt(notice,384,171,24,gold,'center',690)}
    return
  }
  var sy=(square[id]?816:674)+phoneGameInset
  if(phonePads())sy=cv.height-226
  box(0,sy,768,cv.height-sy,'#101e33')
  if(side.length){
    var cols=side.length>6?6:M.min(4,side.length),w=732/cols;
    side.forEach(function(b,j){
      btn(22+w*(j%cols),sy+12+F(j/cols)*67,w-8,55,b[4],b[5],b[6])
    })
  }
  if(touchPanel[id]){
    paintTouchPanel(touchPanel[id])
  }else if(!square[id]&&[0,1,2,3,4,5,6,10,11,17,26,27,29,30].indexOf(id)>=0){
    if(id==4&&g.drawStick){
      g.drawStick(384,754+phoneGameInset,60)
    }else if(id==10||id==6||id==29){
      ['Lewo','Prawo','Skok'].forEach(function(q,i){
        box(22+i*246,700+phoneGameInset,231,123,i==2?gold:'#315778',20);
        txt(q,137+i*246,761+phoneGameInset,30,i==2?navy:white)
      })
    }
    else{
      box(27,701+phoneGameInset,714,115,'#213955',22);
      txt(id==11?'Odciągnij jajko na planszy  •  dotknij tutaj, by użyć mocy':id==1?'Przesuwaj w pionie':id==0||id==2||id==26?'Dotknij, aby zagrać':'Steruj palcem także tutaj',384,759+phoneGameInset,24,mint,'center',665)
    }
  }
  if(phonePads())return notice&&box(24,140,720,62,'rgba(6,14,38,.92)',16,gold)||notice&&txt(notice,384,171,24,gold,'center',690)
  var s='',y=(side.length?925:886)+phoneGameInset;
  if(side.length>6)y=sy+164
  ;
  tr(notice||g.footer||desc[id]).split(' ').forEach(function(q){
    if((s+q).length>55){
      txt(s,384,y,21,notice?gold:white);
      s='';
      y+=29
    }
    s+=q+' '
  });
  txt(s,384,y,21,notice?gold:white)
}
function paint(){
  transform(1,0,0,0);
  collect=false;
  side=[];
  buttons=[];
  dirty=false
  if(mode=='hacket')return paintHacket()
  if(mode=='tour')return paintTour()
  if(mode=='episode')return paintEpisode()
  if(mode=='loading')return paintLoading()
  if(mode=='settings')return paintSettings()
  if(mode=='lab')return paintLab()
  if(mode=='review')return paintReview()
  if(mode=='unlock')return paintUnlock()
  if(mode=='language')return paintLanguage()
  if(portrait&&mode=='select'){
    box(0,0,cv.width,cv.height,'#101f35')
    transform(1,0,phoneGameInset)
    return portraitSelect()
  }
  if(portrait&&mode!='home'){
    box(0,0,768,cv.height,navy);
    boardScale=square[id]?1:.75;
    boardX=384-(square[id]||512)*boardScale;
    boardY=full()?44:(square[id]?44:87)+phoneGameInset
    if(phonePads()){boardScale=1.15;boardX=384-512*boardScale;boardY=M.max(40,40+(cv.height-236-923)/2)}
    transform(boardScale,boardX,boardY);
    collect=true
  }else{
    boardScale=1;
    boardX=boardY=0
  }
  paintOld();
  collect=false
}
var paintScreen=paint
paint=function(){
  paintScreen()
  placeSearch()
  offerUpdate()
}
var hacketTitleTouch=null
function input(t,x,y,k){
  if(mode=='hacket'){
    var onTitle=x>=cv.width/2-164&&x<=cv.width/2+164&&y>=60&&y<=158
    if(t==0)hacketTitleTouch=onTitle?k:null
    if(t==2&&hacketTitleTouch===k){
      hacketTitleTouch=null
      if(onTitle)hitHacket()
      return
    }
    if(onTitle)return
  }
  if(mode=='home'){
    if(!t){
      searchField.blur()
      gesture=[x,y,pan,y,false];
      speedY=0;
      return
    }
    if(!gesture)return
    if(!gesture[4]&&A(x-gesture[0])>11&&A(x-gesture[0])>A(y-gesture[1])){
      rails.forEach(function(q){if(gesture[1]>=q[1]&&gesture[1]<q[2]&&gesture[1]>=(portrait?222:155))gesture.rail=[q[0],railPan[q[0]]]})
      if(gesture.rail)gesture[4]=true
    }
    if(gesture.rail){
      railPan[gesture.rail[0]]=gesture.rail[1]+gesture[0]-x
      dirty=true
      if(t==2)gesture=null
      return
    }
    if(A(y-gesture[1])>9||A(x-gesture[0])>13)gesture[4]=true
    if(gesture[4]&&gesture[1]>=(portrait?222:155)){
      if(t==1)speedY=limit(gesture[3]-y,-65,65);
      gesture[3]=y;
      pan=limit(gesture[2]+gesture[1]-y,0,maxPan);
      dirty=true
    }
    if(t==2){
      var tap=gesture;
      gesture=null;
      if(!tap[4]){
        oldInput(0,tap[0],tap[1],k);
        delete active[k]
      }
    }
    return
  }
  if(!t){
    for(var j=buttons.length-1;j>=0;j--){
      var b=buttons[j];
      if(x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3]){
        sound('tap');
        b[4]();
        dirty=true;
        return
      }
    }
  }
  if(mode!='play')return
  var X=(x-boardX)/boardScale,Y=(y-boardY)/boardScale
  var portraitStick=portrait&&id==4&&(!t?y>=674+phoneGameInset:active[k]&&active[k].portraitStick)
  if(portraitStick){
    X=132+(x-384)*.95
    Y=642+(y-754-phoneGameInset)*.95
  }
  if(portrait&&y>=(phonePads()?cv.height-226:674+phoneGameInset)&&!square[id]){
    if(id==10||id==6||id==29)X=x<264?87:x<510?214:890
    if(touchPanel[id])X=panelX(touchPanel[id],x)
    if(id==1||id==27)Y=limit((y-680-phoneGameInset)*4+80,82,750)
    if(id==11&&!g.flying&&!active[k])return
  }
  if(portrait&&!full()&&y>=816+phoneGameInset&&square[id]&&!active[k])return;
  roundTouched=true
  if(!t){active[k]=[X,Y];active[k].portraitStick=portraitStick}
  if(active[k]){
    g.input(t,X,Y,active[k],k);
    dirty=true
  }
  if(t==2)delete active[k]
}
resize()

function difficultyButtons(vertical){
  if(id==84)return puzzleButtons(vertical)
  if(difficultyCount(id)==1){
    if(!classic(id))txt('Wybierz planszę',vertical?384:512,vertical?475:395,25,gold)
    return
  }
  var options=packNames[id]?packNames[id].map(function(q,d){return [d,q]}):stagePacks[id]?seq(stagePacks[id],function(d){return [d,'Etapy '+(d*10+1)+'–'+(d*10+10)]}):id==14?[[3,'Bardzo prosty'],[0,'Łatwy'],[1,'Normalny'],[2,'Trudny']]:[[0,'Łatwy'],[1,'Normalny'],[2,'Trudny']]
  if(hasElo(id))options.push([3,'Własne Elo'])
  if(id==1)options.push([3,'Bardzo trudny'])
  if(masterGames.indexOf(id)>=0)options.push([4,'Mistrz'])
  var width=(vertical?700:840)/options.length
  options.forEach(function(option,i){
    btn((vertical?34:90)+width*i,vertical?449:371,width-10,vertical?64:54,option[1],function(){
      D=option[0]
      save['d'+id]=D
      L=save['l'+id+D]||0
      persist()
      dirty=true
    },D==option[0]?mint:null)
  })
}
