// A deck-building adventure: three heroes, a branching map, fights with cards, relics, shops and three bosses.
games[91]=function(o){
  liveSaves()
  var lang=english()?1:0,run=null,all=bigLoad(91)||{wins:[0,0,0],best:0},view='hero',fight=null,choice=null,zoom=-1,note='',pops=[],hurt=0
  run=all.run||null
  // id:[name pl,en,cost,hero(-1 any),kind a attack s skill p power, rarity, effects, upgraded effects]
  // effects: d damage, n times, all every enemy, b block, w weak, v vulnerable, p poison, c cards, e energy, s strength, h heal, k burn up, t thorns, r block each turn, q poison each turn
  var cards={
    hit:['Cios','Strike',1,-1,'a',0,{d:6},{d:9}],def:['Osłona','Guard',1,-1,'s',0,{b:5},{b:8}],
    bash:['Taran','Bash',2,0,'a',0,{d:8,v:2},{d:10,v:3}],whirl:['Wir','Whirl',1,0,'a',1,{d:8,all:1},{d:11,all:1}],wall:['Mur','Wall',2,0,'s',1,{b:14},{b:19}],shout:['Okrzyk','War Cry',1,0,'p',2,{s:2},{s:3}],
    double:['Dwa cięcia','Twin Cut',1,0,'a',1,{d:5,n:2},{d:7,n:2}],revenge:['Odwet','Payback',1,0,'s',1,{b:6,t:3},{b:8,t:4}],crush:['Zmiażdżenie','Crush',3,0,'a',2,{d:26},{d:34}],armour:['Żywa zbroja','Living Armour',2,0,'p',2,{r:4},{r:6}],slam:['Uderzenie tarczą','Shield Slam',1,0,'a',2,{d:0,x:1},{d:4,x:1}],
    dart:['Zatruta strzałka','Poison Dart',1,1,'a',0,{d:3,p:3},{d:4,p:5}],mist:['Trująca mgła','Toxic Mist',2,1,'s',1,{p:5,all:1},{p:7,all:1}],roll:['Unik','Dodge',0,1,'s',1,{b:4},{b:6}],knives:['Grad noży','Knife Rain',1,1,'a',1,{d:3,n:3},{d:3,n:4}],plan:['Plan','Plan',1,1,'s',1,{c:3},{c:4}],
    fang:['Kieł','Fang',1,1,'a',1,{d:7,w:1},{d:9,w:2}],venom:['Jadowity oddech','Venom Breath',2,1,'p',2,{q:3},{q:4}],boost:['Katalizator','Catalyst',1,1,'s',2,{y:2,k:1},{y:3,k:1}],storm:['Burza ostrzy','Blade Storm',2,1,'a',2,{d:4,n:5},{d:5,n:5}],
    bolt:['Piorun','Bolt',1,2,'a',0,{d:9},{d:12}],ice:['Lodowa tarcza','Ice Shield',1,2,'s',0,{b:7,w:1},{b:9,w:2}],nova:['Nova','Nova',2,2,'a',1,{d:13,all:1},{d:18,all:1}],focus:['Skupienie','Focus',0,2,'s',1,{e:1,c:1,k:1},{e:2,c:1,k:1}],drain:['Wyssanie','Drain',2,2,'a',1,{d:10,h:4},{d:14,h:6}],
    meteor:['Meteor','Meteor',3,2,'a',2,{d:32,k:1},{d:42,k:1}],mirror:['Lustro','Mirror',1,2,'s',1,{b:5,c:1},{b:7,c:2}],wisdom:['Mądrość','Wisdom',1,2,'p',2,{g:1},{g:1,c:2}],frost:['Zamarznięcie','Deep Freeze',2,2,'s',2,{w:3,v:3,all:1},{w:4,v:4,all:1}],
    bandage:['Bandaż','Bandage',1,-1,'s',1,{h:6,k:1},{h:9,k:1}],charge:['Szarża','Charge',1,-1,'a',1,{d:9,c:1},{d:12,c:1}],breath:['Oddech','Breather',0,-1,'s',1,{c:2,k:1},{c:3,k:1}],trap:['Pułapka','Trap',1,-1,'s',1,{v:2,w:2},{v:3,w:3}],last:['Ostatni cios','Final Blow',2,-1,'a',2,{d:16,v:1},{d:21,v:2}],
    bastion:['Bastion','Bastion',2,0,'s',2,{b:18,t:2},{b:23,t:3}],fury:['Furia','Fury',1,0,'a',1,{d:4,n:3},{d:5,n:3}],net:['Sieć','Net',1,1,'s',1,{w:2,p:2},{w:3,p:4}],aim:['Celny strzał','Aimed Shot',2,1,'a',1,{d:17},{d:23}],
    sparks:['Iskry','Sparks',1,2,'a',1,{d:3,n:3},{d:4,n:3}],stars:['Tarcza gwiazd','Star Shield',2,2,'s',1,{b:12,c:1},{b:16,c:2}],sip:['Łyk zdrowia','Healing Sip',0,-1,'s',1,{h:4,k:1},{h:7,k:1}],rush:['Zryw','Rush',0,-1,'s',2,{e:1,k:1},{e:2,k:1}]}
  var heroes=[[duo('Strażniczka','Guardian'),80,'#e0654c',['hit','hit','hit','hit','def','def','def','def','bash','double'],duo('Mocne ciosy i gruby pancerz.','Heavy blows and thick armour.')],[duo('Tropiciel','Ranger'),70,'#4fae6b',['hit','hit','hit','def','def','def','def','dart','dart','roll'],duo('Trucizna i wiele szybkich ataków.','Poison and many quick attacks.')],[duo('Zaklinaczka','Spellbinder'),64,'#7a7cff',['bolt','hit','hit','hit','def','def','def','ice','ice','focus'],duo('Potężna magia i dobieranie kart.','Mighty magic and drawing cards.')]]
  var relics=[[duo('Podkowa','Horseshoe'),duo('Na początku walki 6 osłony.','6 block at the start of a fight.')],[duo('Stary miecz','Old Sword'),duo('Na początku walki 1 siły.','1 strength at the start of a fight.')],[duo('Latarnia','Lantern'),duo('W pierwszej turze 1 energii więcej.','1 more energy in the first turn.')],[duo('Ciepły chleb','Warm Bread'),duo('Po walce leczysz 6.','Heal 6 after a fight.')],[duo('Worek kupca','Trader Bag'),duo('Więcej monet za walki.','More coins from fights.')],[duo('Jadowity kolec','Venom Spike'),duo('Wrogowie zaczynają z 2 trucizny.','Enemies start with 2 poison.')],[duo('Lupa','Magnifier'),duo('W pierwszej turze 2 karty więcej.','2 more cards in the first turn.')],[duo('Kamienne serce','Stone Heart'),duo('12 zdrowia więcej na stałe.','12 more health for good.')],[duo('Srebrny dzwonek','Silver Bell'),duo('Co 3. tura: 1 energii więcej.','Every 3rd turn: 1 more energy.')],[duo('Kolczuga jeża','Hedgehog Mail'),duo('Atakujący dostaje 2 obrażeń.','Attackers take 2 damage.')],[duo('Zwój','Scroll'),duo('W nagrodę 4 karty do wyboru.','4 reward cards to choose from.')],[duo('Gwiazda','Star'),duo('Pierwszy atak w walce zadaje 8 więcej.','The first attack of a fight deals 8 more.')],[duo('Rubin','Ruby'),duo('Co turę 2 osłony.','2 block every turn.')],[duo('Skarbonka','Coin Jar'),duo('Od razu 90 monet.','90 coins at once.')],[duo('Róg','Horn'),duo('Wrogowie zaczynają osłabieni.','Enemies start weakened.')]]
  // name, health, pattern of [kind, value, times], colour, shape
  var foes=[
    [[duo('Grzybek','Mushroom'),22,[['a',6],['b',5],['a',8]],'#d97a5a',0],[duo('Wrona','Crow'),19,[['a',3,2],['w',1],['a',7]],'#4a5470',1],[duo('Dzik','Boar'),34,[['a',7],['a',10],['b',7]],'#8a6a4a',2],[duo('Ślimak','Snail'),28,[['b',8],['a',9]],'#8fae5a',0],[duo('Jeż','Hedgehog'),25,[['a',5],['s',1],['a',5,2]],'#a08a6a',0]],
    [[duo('Harpia','Harpy'),44,[['a',6,2],['w',2],['a',14]],'#b06fa0',1],[duo('Kamienny brat','Stone Brother'),58,[['b',12],['a',15],['s',2]],'#8f959f',2],[duo('Zielarz','Herbalist'),42,[['v',2],['a',12],['h',9]],'#5aa08a',0],[duo('Nietoperze','Bats'),38,[['a',4,3],['a',5,3]],'#5d4a78',1],[duo('Kozioł','Goat'),50,[['s',1],['a',11],['b',9],['a',13]],'#b8a890',2]],
    [[duo('Rycerz cienia','Shadow Knight'),78,[['a',18],['b',16],['a',9,2],['s',3]],'#5a5078',2],[duo('Płomień','Flame'),64,[['a',7,3],['v',2],['a',22]],'#ff7a3c',0],[duo('Oko','Eye'),70,[['w',2],['v',2],['a',24]],'#d8d2f0',1],[duo('Cień','Shade'),68,[['b',14],['a',10,2],['w',1],['a',19]],'#3f3a5a',0]]]
  var elites=[[duo('Stary Niedźwiedź','Old Bear'),74,[['a',11],['s',2],['a',8,2],['b',10]],'#7a5436',2],[duo('Wiedźma','Witch'),112,[['v',2],['a',20],['w',2],['a',8,3]],'#8a4a9a',0],[duo('Kat','Executioner'),160,[['a',26],['s',4],['a',12,2],['b',20]],'#8a2f3a',2]]
  var bosses=[[duo('Król Puszczy','Forest King'),140,[['s',2],['a',15],['a',6,3],['b',16],['v',2]],'#4f8a3c',2],[duo('Smok Skał','Rock Dragon'),170,[['v',1],['a',20],['b',16],['a',6,3],['s',2]],'#c0643a',1],[duo('Pani Nocy','Lady of Night'),235,[['w',2],['a',26],['a',8,4],['b',24],['s',4],['v',3]],'#6a3cc4',0]]
  function store(){all.run=run;bigSave(91,all)}
  function card(q){return cards[q.replace('+','')]}
  function up(q){return q.slice(-1)=='+'}
  function fx(q){return card(q)[up(q)?7:6]}
  function title(q){return card(q)[lang]+(up(q)?'+':'')}
  function has(n){return run&&run.relics.indexOf(n)>=0}
  // The map: rows of nodes with links to the next row.
  function newMap(act){
    var rows=[],r,i
    for(r=0;r<8;r++){
      var n=r==7?1:2+rand(3),row=[]
      for(i=0;i<n;i++)row.push({k:r==7?'boss':r==0?'fight':r==6?'rest':r==3&&i==0?'shop':['fight','fight','fight','event','event','elite','shop','rest'][rand(r<2?5:8)],to:[]})
      if(r==2&&!row.some(function(q){return q.k=='event'}))row[0].k='event'
      rows.push(row)
    }
    for(r=0;r<7;r++){
      var a=rows[r],b=rows[r+1]
      a.forEach(function(q,i){var t=a.length==1?rand(b.length):R(i*(b.length-1)/(a.length-1));q.to.push(t);if(rand(2)&&t+1<b.length)q.to.push(t+1)})
      b.forEach(function(q,j){if(!a.some(function(p){return p.to.indexOf(j)>=0})){var i=b.length==1?0:R(j*(a.length-1)/(b.length-1));a[i].to.push(j)}})
    }
    return rows
  }
  function begin(h){
    if(o.net)return startDraft(h)
    run={h:h,hp:heroes[h][1],max:heroes[h][1],gold:60,deck:heroes[h][3].slice(),relics:[],act:0,map:newMap(0),row:-1,col:0,floor:0};view='map';store()}
  function targets(){return run.row<0?run.map[0].map(function(q,i){return i}):run.map[run.row][run.col].to}
  function visit(i){
    run.row++;run.col=i;run.floor++
    var k=run.map[run.row][i].k
    if(k=='fight'||k=='elite'||k=='boss')return startFight(k)
    if(k=='rest')view='rest'
    if(k=='shop'){choice={cards:offer(4,1),relic:newRelic(),sold:[]};view='shop'}
    if(k=='event'){choice={n:rand(events.length)};view='event'}
    run.stay=view;run.choice=choice;store()
  }
  function foe(row){var s=1+run.act*.02;return {n:row[0],hp:R(row[1]*s),max:R(row[1]*s),plan:row[2],k:row[3],shape:row[4],at:rand(row[2].length),b:0,w:0,v:0,p:0,s:0,hit:0}}
  function startFight(k){
    var list=k=='boss'?[foe(bosses[run.act])]:k=='elite'?[foe(elites[run.act])]:seq(run.floor<2?1:1+rand(run.act?2:3),function(){return foe(foes[run.act][rand(foes[run.act].length)])})
    if(list.length>2&&run.act==0)list.forEach(function(q){q.hp=q.max=R(q.max*.7)})
    if(k=='boss')list[0].at=0
    fight={kind:k,foes:list,draw:shuffle(run.deck.slice()),hand:[],drop:[],e:0,b:0,s:0,w:0,v:0,t:has(9)?2:0,r:0,q:0,g:0,turn:0,sel:-1,wait:0,first:has(11)}
    if(has(1))fight.s=1
    if(has(5))list.forEach(function(q){q.p=2})
    if(has(14))list.forEach(function(q){q.w=2})
    view='fight';run.stay=null;store();newTurn()
  }
  function take(n){while(n--){if(!fight.draw.length){fight.draw=shuffle(fight.drop);fight.drop=[]}if(!fight.draw.length||fight.hand.length>=9)return;fight.hand.push(fight.draw.pop())}}
  function newTurn(){
    var f=fight
    f.turn++
    f.e=3+(f.turn==1&&has(2)?1:0)+(has(8)&&f.turn%3==0?1:0)
    f.b=(f.turn==1&&has(0)?6:0)+(has(12)?2:0)+f.r
    if(f.q)f.foes.forEach(function(q){if(q.hp>0)q.p+=f.q})
    take(5+f.g+(f.turn==1&&has(6)?2:0));f.sel=-1
  }
  function pop(x,y,s,k){pops.push({x:x,y:y,s:s,k:k,t:26})}
  function px(i){return o.net?724:512+(i-(fight.foes.length-1)/2)*220}
  function wound(q,v,i){
    var d=M.max(0,v-q.b);q.b=M.max(0,q.b-v);q.hp=M.max(0,q.hp-d);q.hit=7;pop(px(i),200,'-'+d,'#ff8a80')
  }
  function power(v,q){var f=fight;return M.max(0,F((v+f.s)*(f.w?.75:1)*(q&&q.v?1.5:1)))}
  o.play=function(n,t){
    var f=fight,id=f.hand[n],e=fx(id),k=card(id)
    if(!id||k[2]>f.e||f.wait)return false
    var list=f.foes.map(function(q,i){return q.hp>0?i:-1}).filter(function(i){return i>=0})
    if(!e.all){if(list.indexOf(t)<0)t=list[0];list=[t]}
    f.e-=k[2];f.hand.splice(n,1);f.sel=-1
    if(k[4]=='a')for(var r=0;r<(e.n||1);r++)list.forEach(function(i){var q=f.foes[i];if(q.hp>0)wound(q,power(e.d+(e.x?f.b:0)+(f.first?8:0),q),i)})
    if(k[4]=='a')f.first=false
    list.forEach(function(i){var q=f.foes[i];if(e.w)q.w+=e.w;if(e.v)q.v+=e.v;if(e.p){q.p+=e.p;pop(px(i),170,'+'+e.p,'#8fe06a')}if(e.y)q.p*=e.y})
    if(e.b){f.b+=e.b;pop(230,440,'+'+e.b,'#8fc4ff')}
    if(e.h){run.hp=M.min(run.max,run.hp+e.h);pop(230,400,'+'+e.h,mint)}
    ;['s','t','r','q','g','e'].forEach(function(z){if(e[z])f[z]+=e[z]})
    if(!e.k&&k[4]!='p')f.drop.push(id)
    if(e.c)take(e.c)
    sound(k[4]=='a'?'tap':'point')
    if(f.foes.every(function(q){return q.hp<=0}))f.wait=16
    return true
  }
  function foeTurn(){
    var f=fight
    f.drop=f.drop.concat(f.hand);f.hand=[]
    f.foes.forEach(function(q,i){
      if(q.hp<=0)return
      q.b=0
      if(q.p){q.hp=M.max(0,q.hp-q.p);pop(px(i),200,'-'+q.p,'#8fe06a');q.p--;if(!q.hp)return}
      var m=q.plan[q.at]
      if(m[0]=='a')for(var r=0;r<(m[2]||1);r++){
        var v=intent(q),d=M.max(0,v-f.b);f.b=M.max(0,f.b-v);run.hp=M.max(0,run.hp-d);if(d)hurt=9;pop(230+r*26,430-r*16,d?'-'+d:duo('blok','block'),d?'#ff8a80':'#8fc4ff')
        if(f.t){q.hp=M.max(0,q.hp-f.t);pop(px(i),220,'-'+f.t,'#ffb0a0')}
      }
      if(m[0]=='b')q.b=m[1]
      if(m[0]=='s')q.s+=m[1]
      if(m[0]=='w')f.w+=m[1]+1
      if(m[0]=='v')f.v+=m[1]+1
      if(m[0]=='h')f.foes.forEach(function(z){if(z.hp>0)z.hp=M.min(z.max,z.hp+m[1])})
      q.at=(q.at+1)%q.plan.length
      if(q.w)q.w--;if(q.v)q.v--
    })
    if(f.w)f.w--;if(f.v)f.v--
    sound('jump')
    if(run.hp<=0){over(false);return}
    if(f.foes.every(function(q){return q.hp<=0})){f.wait=16;return}
    newTurn()
  }
  function intent(q){return F((q.plan[q.at][1]+q.s)*(q.w?.75:1)*(fight.v?1.5:1))}
  function offer(n,shop){
    var pool=Object.keys(cards).filter(function(k){return k!='hit'&&k!='def'&&(cards[k][3]==run.h||cards[k][3]<0)}),out=[]
    while(out.length<n){var q=pool[rand(pool.length)];if(out.indexOf(q)<0&&(cards[q][5]<2||rand(shop?2:3)==0))out.push(q)}
    return out.map(function(q){return rand(8-run.act*2)==0?q+'+':q})
  }
  function newRelic(){var left=relics.map(function(q,i){return i}).filter(function(i){return !has(i)});return left.length?left[rand(left.length)]:-1}
  function gainRelic(n){if(n<0)return;run.relics.push(n);if(n==7){run.max+=12;run.hp+=12}if(n==13)run.gold+=90;note=duo('Artefakt: ','Relic: ')+relics[n][0]+'. '+relics[n][1]}
  function wonFight(){
    var k=fight.kind,g=(k=='boss'?90:k=='elite'?45:16)+rand(12)+(has(4)?12:0)
    note='';run.gold+=g
    if(has(3))run.hp=M.min(run.max,run.hp+6)
    if(k!='fight')gainRelic(newRelic())
    sound('win');fight=null
    if(k=='boss'&&run.act==2)return over(true)
    choice={cards:offer(has(10)?4:3),gold:g,boss:k=='boss'};view='reward';run.stay='reward';run.choice=choice;run.note=note;store()
  }
  function over(won){
    if(won)all.wins[run.h]++
    all.best=M.max(all.best,run.floor)
    choice={won:won,floor:run.floor};run=null;fight=null;view='over';store();sound(won?'win':'lose')
  }
  function onward(){
    run.stay=null;run.choice=null
    if(run.row==7){run.act++;run.map=newMap(run.act);run.row=-1;run.hp=M.min(run.max,run.hp+F(run.max*.6))}
    view='map';note='';store()
  }
  var events=[
    [duo('Spotykasz wędrowca przy ognisku. Częstuje Cię zupą albo uczy ruchu.','You meet a traveller by a fire. They offer soup or a lesson.'),[duo('Zjedz zupę: +15 zdrowia','Eat soup: +15 health'),function(){run.hp=M.min(run.max,run.hp+15)}],[duo('Ucz się: ulepsz kartę','Learn: upgrade a card'),function(){return 'upgrade'}]],
    [duo('Stara studnia błyszczy od monet. Woda jest lodowata.','An old well glitters with coins. The water is ice cold.'),[duo('Sięgnij: +70 monet, −9 zdrowia','Reach in: +70 coins, −9 health'),function(){run.gold+=70;run.hp=M.max(1,run.hp-9)}],[duo('Odejdź','Walk away'),function(){}]],
    [duo('Kapliczka w lesie prosi o dar.','A forest shrine asks for a gift.'),[duo('Oddaj kartę na zawsze','Give a card for good'),function(){return 'remove'}],[duo('Zostaw 30 monet: +6 zdrowia na stałe','Leave 30 coins: +6 health for good'),function(){if(run.gold<30){say('Za mało monet.');return 'stay'}run.gold-=30;run.max+=6;run.hp+=6}]],
    [duo('Na drodze leży skrzynia. Coś w niej tyka.','A chest lies on the road. Something ticks inside.'),[duo('Otwórz: artefakt, −12 zdrowia','Open: a relic, −12 health'),function(){run.hp=M.max(1,run.hp-12);gainRelic(newRelic());say(note)}],[duo('Nie ryzykuj','Do not risk it'),function(){}]],
    [duo('Mistrz szermierki proponuje trening.','A fencing master offers training.'),[duo('Trenuj: ulepsz kartę za 25 monet','Train: upgrade a card for 25 coins'),function(){if(run.gold<25){say('Za mało monet.');return 'stay'}run.gold-=25;return 'upgrade'}],[duo('Odpocznij: +8 zdrowia','Rest: +8 health'),function(){run.hp=M.min(run.max,run.hp+8)}]],
    [duo('Zagubiony jeżyk nie może znaleźć domu.','A lost little hedgehog cannot find its home.'),[duo('Pomóż: +40 monet od rodziny','Help: +40 coins from the family'),function(){run.gold+=40}],[duo('Daj mu jeść: +4 zdrowia na stałe','Feed it: +4 health for good'),function(){run.max+=4;run.hp+=4}]],
    [duo('Stary most trzeszczy. Obok jest długa ścieżka.','An old bridge creaks. There is a long path next to it.'),[duo('Biegnij mostem: artefakt, −16 zdrowia','Run across: a relic, −16 health'),function(){run.hp=M.max(1,run.hp-16);gainRelic(newRelic());say(note)}],[duo('Ścieżką: znajdujesz 20 monet','Take the path: you find 20 coins'),function(){run.gold+=20}]]]
  function pickCard(kind){choice={pick:kind,page:0};view='deck';run.stay='deck';run.choice=choice;store()}
  function takeCard(i){
    var q=run.deck[i]
    if(choice.pick=='upgrade'){if(up(q))return say('Ta karta jest już ulepszona.');run.deck[i]=q+'+'}
    else if(choice.pick=='remove')run.deck.splice(i,1)
    sound('point')
    if(choice.back){var b=choice.back;choice=b;view='shop';run.stay='shop';run.choice=b;return store()}
    onward()
  }
  // ---- Online duel: both choose a hero, add six cards, and then play in turns. The whole duel travels after every card. ----
  var duel=null,decks=[null,null],picks=0,me=o.net?o.net.side:0,parts=['h','hp','max','draw','hand','drop','e','b','s','w','v','p','t','r','q','g']
  function startDraft(h){
    seed=(seed+977*(me+1)+Date.now()%9999)%2000000000
    run={h:h,act:1,relics:[],hp:heroes[h][1],max:heroes[h][1],gold:0,deck:heroes[h][3].slice()}
    picks=0;choice={cards:offer(3)};view='draft'
  }
  function pickDraft(q){
    run.deck.push(q);sound('point')
    if(++picks<6)choice={cards:offer(3)}
    else{view='wait';o.net.send('deck',{h:run.h,deck:run.deck},true)}
  }
  function fighter(d){return {h:d.h,hp:heroes[d.h][1],max:heroes[d.h][1],draw:shuffle(d.deck.slice()),hand:[],drop:[],e:0,b:0,s:0,w:0,v:0,p:0,t:0,r:0,q:0,g:0}}
  function dress(){
    duel.p.forEach(function(q,i){q.foes=[duel.p[1-i]];q.relics=[];q.sel=-1;q.wait=0;q.hit=q.hit||0;q.act=0;q.kind='boss'})
    fight=run=duel.p[me];view='fight'
  }
  function startTurn(i){
    var q=duel.p[i],z=duel.p[1-i]
    if(q.p){q.hp=M.max(0,q.hp-q.p);q.p--}
    // A long duel ends by itself.
    if(duel.n>24)q.hp=M.max(0,q.hp-(duel.n-24)*2)
    q.b=q.r
    if(q.q)z.p+=q.q
    q.e=duel.n?3:2
    fight=q;take(5+q.g);fight=duel.p[me]
    duel.turn=i;duel.n++
  }
  function endTurn(){
    if(!o.net)return foeTurn()
    if(!duel||duel.win!==undefined||duel.turn!=me||!o.net.mine())return
    var q=duel.p[me],z=duel.p[1-me]
    q.drop=q.drop.concat(q.hand);q.hand=[];q.sel=-1
    if(q.w)q.w--;if(z.v)z.v--
    duel.last=''
    startTurn(1-me);sound('jump');ship()
  }
  function ship(){
    var a=duel.p[me],b=duel.p[1-me]
    if(b.hp<=0)duel.win=me;else if(a.hp<=0)duel.win=1-me
    var s={turn:duel.turn,n:duel.n,last:duel.last,win:duel.win,p:duel.p.map(function(q){var z={};parts.forEach(function(k){z[k]=q[k]});return z})}
    o.net.done({s:s},duel.win!==undefined?me:duel.turn)
    closing()
  }
  function closing(){
    if(duel.win===undefined||o.net.over)return
    o.winner=duel.win
    o.net.places([0,1].map(function(i){return [i==duel.win?1:2]}))
    sound(duel.win==me?'win':'lose');say(duel.win==me?duo('Wygrywasz!','You win!'):duo('Wygrywa ','The winner is ')+o.net.names[duel.win])
  }
  if(o.net){
    o.netTurn=function(){return duel?duel.win===undefined?duel.turn:null:0}
    o.netFree=function(){return !duel}
    o.netEvent=function(type,d,i,own){if(type=='deck'){decks[i]=d;if(own)view='wait'}}
    o.netMove=function(d){
      var old=duel;duel=JSON.parse(JSON.stringify(d.s));dress()
      if(old)duel.p.forEach(function(q,i){var v=q.hp-old.p[i].hp;if(!v)return;if(v<0){q.hit=7;if(i==me)hurt=9}pop(i==me?300:724,i==me?400:200,(v>0?'+':'')+v,v>0?mint:'#ff8a80')})
      if(duel.turn==me&&(!old||old.turn!=me))sound('point')
      closing()
    }
    var playAlone=o.play
    o.play=function(n,t){
      if(!duel||duel.win!==undefined||duel.turn!=me||!o.net.mine())return false
      var id=fight.hand[n]
      if(!playAlone(n,0))return false
      fight.wait=0;duel.last=id
      var z=duel.p[1-me]
      if(z.t&&card(id)[4]=='a'){fight.hp=M.max(0,fight.hp-z.t);pop(300,400,'-'+z.t,'#ffb0a0')}
      ship()
      return true
    }
  }
  function person(q,x,name,turn){
    var k=heroes[q.h][2],dx=q.hit?(q.hit%2?6:-6):0
    if(turn)dot(x,300,96,'rgba(255,207,80,.22)')
    box(x-46+dx,290,92,92,k,30);dot(x+dx,262,42,'#ffdfc0');c.fillStyle=k;c.beginPath();c.arc(x+dx,252,45,PI,TA);c.fill();dot(x-12+dx,266,5,navy);dot(x+12+dx,266,5,navy)
    txt(name,x,164,26,turn?gold:white,'center',300);txt(heroes[q.h][0],x,189,17,'#c9d6ea')
    meter(x-90,396,180,20,q.hp/q.max,red);txt(q.hp+' / '+q.max,x,406,15)
    var st=[];if(q.b)st.push(duo('osł. ','blk ')+q.b);if(q.p)st.push(duo('truc. ','psn ')+q.p);if(q.w)st.push(duo('słaby ','weak ')+q.w);if(q.v)st.push(duo('podat. ','vuln ')+q.v);if(q.s)st.push(duo('siła ','str ')+q.s);if(q.t)st.push(duo('kolce ','thorns ')+q.t)
    txt(st.join('  '),x,436,17,gold,'center',340)
  }
  function duelDraw(){
    var E=extra(),end=boardEnd()
    box(128,78,768,690+E,'#1a2136')
    if(view=='draft')return middle(190,560,function(){
      txt(duo('Wybierz kartę do talii','Choose a card for your deck')+'  '+(picks+1)+' / 6',512,232,30,gold)
      choice.cards.forEach(function(q,i){var x=512+(i-1)*236-106;face(q,x,272,212);hit(x,272,212,292,function(){pickDraft(q)})})
    })
    if(!duel)return middle(260,470,function(){txt(duo('Talia gotowa!','Your deck is ready!'),512,320,36,gold);txt(duo('Czekam na drugiego gracza…','Waiting for the other player…'),512,380,25)})
    var f=fight,hand=E?M.min(500,(end-78)*.42):0,dy=E?(end-hand-478)*.55:0
    box(128,78,768,690+E,'#4a4570');box(128,330+dy,768,440+E-dy,'#332f55')
    zone(128,78+dy,1,128,78,function(){
      person(duel.p[me],300,o.net.names[me],duel.turn==me);person(duel.p[1-me],724,o.net.names[1-me],duel.turn!=me)
      txt('VS',512,310,44,'rgba(255,255,255,.35)')
      txt(duel.last?duo('Zagrana karta: ','Card played: ')+title(duel.last):duo('Kart w ręce rywala: ','Cards in the other hand: ')+duel.p[1-me].hand.length,512,118,22,white,'center',700)
      if(f.sel>=0){c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(594,166,260,290)}
      hit(594,166,260,290,function(){if(f.sel>=0)o.play(f.sel,0)})
    })
    if(hurt)box(128,78,768,690+E,'rgba(255,50,50,'+hurt/40+')')
    if(E)handTall(f,end-hand-84,end);else handWide(f)
    zone(128,78+dy,1,128,78,function(){pops.forEach(function(q){txt(q.s,q.x,q.y-(26-q.t)*1.6,30,q.k)})})
  }
  o.probe=function(){return {run:run,view:view,fight:fight,duel:duel,pickDraft:pickDraft,endTurn:endTurn,choice:choice,begin:begin,visit:visit,targets:targets,turn:foeTurn,won:wonFight,next:onward,takeCard:takeCard,fx:fx,card:card,intent:intent,event:function(i){return doEvent(i)},rest:rest,all:all}}
  function rest(n){if(n==0){run.hp=M.min(run.max,run.hp+F(run.max*.3));sound('win');onward()}else pickCard('upgrade')}
  function doEvent(i){var r=events[choice.n][i+1][1]();if(r=='stay')return;if(r)return pickCard(r);onward()}
  if(run){
    // A fight starts again after the app was closed in the middle of it.
    if(run.stay){view=run.stay;choice=run.choice;note=run.note||''}
    else if(run.row>=0&&run.inFight){}
    view=run.stay||'map'
    if(!run.stay&&run.row>=0&&['fight','elite','boss'].indexOf(run.map[run.row][run.col].k)>=0&&run.fighting==run.floor)startFight(run.map[run.row][run.col].k)
  }
  o.menu=function(){if(!run){view='hero';return dirty=true}askAgain('Porzucić wyprawę i wybrać bohatera od nowa?',function(){run=null;fight=null;view='hero';store()})}
  o.hint=function(){say(view=='fight'?'Ikona nad wrogiem pokazuje, co zrobi. Jeśli atakuje mocno, użyj osłony.':'Mniejsza talia jest lepsza: dobre karty częściej trafiają do ręki.')}
  o.step=function(){
    if(hurt)hurt--
    if(o.net){
      if(pops.length||hurt)dirty=true
      pops=pops.filter(function(q){return --q.t>0})
      if(duel)duel.p.forEach(function(q){if(q.hit)q.hit--})
      else if(decks[0]&&decks[1]&&me==0&&!o.net.queued()){duel={turn:0,n:0,last:'',p:decks.map(fighter)};dress();startTurn(0);dress();ship()}
      return
    }
    if(pops.length)dirty=true
    pops=pops.filter(function(q){return --q.t>0})
    if(run&&view=='fight'&&run.fighting!=run.floor){run.fighting=run.floor;store()}
    if(run&&view!='fight'&&run.fighting){run.fighting=0;store()}
    if(!fight)return
    fight.foes.forEach(function(q){if(q.hit){q.hit--;dirty=true}})
    if(fight.wait&&!--fight.wait)wonFight()
  }
  function text(q){
    var e=fx(q),s=[]
    if(e.d!==undefined)s.push((e.x?duo('Obrażenia równe osłonie','Damage equal to block')+(e.d?' +'+e.d:''):duo('Zadaj ','Deal ')+e.d+(e.n?' ×'+e.n:''))+(e.all?duo(' wszystkim',' to all'):''))
    if(e.b)s.push(duo('Osłona ','Block ')+e.b)
    if(e.p)s.push(duo('Trucizna ','Poison ')+e.p+(e.all&&e.d===undefined?duo(' dla wszystkich',' to all'):''))
    if(e.y)s.push(duo('Trucizna wroga ×','Enemy poison ×')+e.y)
    if(e.w)s.push(duo('Osłabienie ','Weak ')+e.w)
    if(e.v)s.push(duo('Podatność ','Vulnerable ')+e.v)
    if(e.s)s.push(duo('Siła +','Strength +')+e.s)
    if(e.t)s.push(duo('Kolce ','Thorns ')+e.t)
    if(e.r)s.push(duo('Co turę osłona ','Each turn block ')+e.r)
    if(e.q)s.push(duo('Co turę trucizna ','Each turn poison ')+e.q)
    if(e.g)s.push(duo('Co turę karta więcej','Each turn one more card'))
    if(e.h)s.push(duo('Lecz ','Heal ')+e.h)
    if(e.e)s.push(duo('Energia +','Energy +')+e.e)
    if(e.c)s.push(duo('Dobierz ','Draw ')+e.c)
    if(e.k)s.push(duo('Znika po użyciu','Gone after use'))
    return s
  }
  function face(q,x,y,w,on,dim){
    var k=card(q),h=w*1.38,col={a:'#a8433c',s:'#2f6a9e',p:'#8a6a1e'}[k[4]]
    box(x,y,w,h,on?gold:'#f3e6cc',10);box(x+4,y+4,w-8,h-8,dim?'#444d5e':col,8);box(x+8,y+h*.4,w-16,h*.55,'#f8efdc',6)
    dot(x+17,y+17,15,'#12203a');txt(k[2]+'',x+17,y+18,18,gold)
    txt(title(q),x+w/2+12,y+18,15,up(q)?'#9dffb9':white,'center',w-46)
    // A simple sign for the kind of card.
    c.save();c.translate(x+w/2,y+h*.27);c.scale(w/130,w/130)
    if(k[4]=='a'){line(-16,14,14,-14,'#f4f6fa',7);line(-16,2,-5,13,gold,5)}
    else if(k[4]=='s'){c.fillStyle='#d8e8f8';c.beginPath();c.moveTo(-15,-15);c.lineTo(15,-15);c.lineTo(13,5);c.lineTo(0,18);c.lineTo(-13,5);c.closePath();c.fill()}
    else txt('★',0,0,34,gold)
    c.restore()
    text(q).slice(0,4).forEach(function(s,i,a){txt(s,x+w/2,y+h*.675+(i-(a.length-1)/2)*w*.13,w*.108,navy,'center',w-20)})
  }
  function shapeFoe(q,x,y,s){
    c.save();c.translate(x+(q.hit?(q.hit%2?6:-6):0),y);c.scale(s,s)
    var k=q.hit?'#ffffff':q.k
    if(q.shape==0){c.fillStyle=k;c.beginPath();c.arc(0,-8,34,PI,TA);c.fill();box(-15,-10,30,42,'#f2e3c8',10);dot(-8,4,4,navy);dot(8,4,4,navy)}
    if(q.shape==1){c.fillStyle=k;c.beginPath();c.moveTo(0,0);c.lineTo(-52,-30);c.lineTo(-34,18);c.lineTo(0,16);c.lineTo(34,18);c.lineTo(52,-30);c.fill();dot(0,2,24,k);dot(-8,-2,6,white);dot(8,-2,6,white);dot(-7,-1,3,navy);dot(9,-1,3,navy);arrow(0,14,PI/2,gold,8)}
    if(q.shape==2){box(-32,-26,64,60,k,16);dot(0,-32,22,k);dot(-8,-34,4,'#ffe28a');dot(8,-34,4,'#ffe28a');line(-38,-10,-38,26,k,14);line(38,-10,38,26,k,14)}
    c.restore()
  }
  // Signs on the map, drawn by hand so that every device shows the same.
  function mark(k,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s)
    if(k=='fight'){line(-9,9,9,-9,white,4);line(-9,-9,9,9,white,4);line(-11,3,-3,11,gold,3);line(11,3,3,11,gold,3)}
    if(k=='elite'){dot(0,-3,10,white);box(-6,4,12,8,white,2);dot(-4,-3,3,navy);dot(4,-3,3,navy)}
    if(k=='boss'){c.fillStyle=gold;c.beginPath();[[-15,11],[-15,-9],[-6,-1],[0,-13],[6,-1],[15,-9],[15,11]].forEach(function(p){c.lineTo(p[0],p[1])});c.fill()}
    if(k=='rest'){c.fillStyle=gold;c.beginPath();c.moveTo(-9,7);c.quadraticCurveTo(-9,-3,0,-13);c.quadraticCurveTo(9,-3,9,7);c.fill();line(-11,10,11,10,white,4)}
    if(k=='shop')txt('$',0,1,22,white)
    if(k=='event')txt('?',0,1,22,white)
    c.restore()
  }
  function bar(){
    txt('❤ '+run.hp+' / '+run.max,148,104,24,'#ff8f8a','left');txt(duo('Monety ','Coins ')+run.gold,330,104,22,gold,'left')
    slab(716,84,168,42,duo('Talia ','Deck ')+run.deck.length,function(){if(view=='deck'||view=='fight')return;choice={look:1,page:0,was:view,old:choice};view='deck'})
    run.relics.forEach(function(n,i){var x=152+i*36;dot(x,146,15,palette[n%6]);txt(relics[n][0].charAt(0),x,147,17,gold);hit(x-18,128,36,36,function(){say(relics[n][0]+': '+relics[n][1])})})
  }
  o.draw=function(){
    var i,f=fight
    if(o.net&&view!='hero')return duelDraw()
    o.info=run?duo('Akt ','Act ')+(run.act+1)+duo('   Piętro ','   Floor ')+run.floor:duo('Najdalej: ','Furthest: ')+all.best
    var E=extra(),end=boardEnd()
    box(128,78,768,690+E,'#1a2136')
    if(view=='hero'&&E){
      txt(duo('Wybierz bohatera','Choose a hero'),512,126,42,gold)
      heroes.forEach(function(q,i){
        var h=M.min(400,(end-290)/3),y=170+i*h,m=y+(h-18)/2
        box(144,y,736,h-18,'#243150',24,q[2]);dot(256,m,84,q[2]);dot(256,m-14,48,'#ffdfc0');c.fillStyle=q[2];c.beginPath();c.arc(256,m-26,52,PI,TA);c.fill();dot(241,m-8,5.5,navy);dot(271,m-8,5.5,navy)
        txt(q[0],376,m-h*.3,38,white,'left',300);txt('❤ '+q[1],856,m-h*.3,28,'#ff8f8a','right');lines(q[4],376,m-h*.13,470,25,'#c9d6ea','left')
        txt(duo('Wygrane: ','Wins: ')+all.wins[i],376,m+h*.27,25,mint,'left');slab(640,m+h*.27-36,216,72,duo('Graj','Play'),function(){begin(i)},gold)
      })
      lines(duo('Przejdź trzy akty. Po każdej walce dokładasz kartę do talii. Zapis robi się sam.','Get through three acts. After every fight you add a card to your deck. Progress saves itself.'),512,end-84,720,24,'#afc3dc')
      return
    }
    if(view=='hero'){
      txt(duo('Wybierz bohatera','Choose a hero'),512,130,36,gold)
      heroes.forEach(function(q,i){
        var x=144+i*250
        box(x,170,236,440,'#243150',20,q[2]);dot(x+118,270,62,q[2]);dot(x+118,258,34,'#ffdfc0');c.fillStyle=q[2];c.beginPath();c.arc(x+118,250,37,PI,TA);c.fill();dot(x+107,262,4,navy);dot(x+129,262,4,navy)
        txt(q[0],x+118,366,27,white,'center',220);txt('❤ '+q[1],x+118,402,21,'#ff8f8a');lines(q[4],x+118,438,206,18,'#c9d6ea')
        txt(duo('Wygrane: ','Wins: ')+all.wins[i],x+118,520,18,mint)
        slab(x+24,544,188,54,duo('Graj','Play'),function(){begin(i)},gold)
      })
      lines(duo('Przejdź trzy akty. Po każdej walce dokładasz kartę do talii. Zapis robi się sam.','Get through three acts. After every fight you add a card to your deck. Progress saves itself.'),512,660,700,20,'#afc3dc')
      return
    }
    if(view=='over')return middle(210,540,function(){
      box(198,210,628,330,fade,26,'#8894bb');txt(choice.won?duo('Świt wrócił do krainy!','Dawn returns to the land!'):duo('Koniec wyprawy','The journey ends'),512,290,38,choice.won?gold:white,'center',590);txt(duo('Piętra: ','Floors: ')+choice.floor+duo('     Rekord: ','     Best: ')+all.best,512,352,25)
      slab(372,430,280,66,duo('Nowa wyprawa','New journey'),function(){view='hero'},gold)
    })
    if(view=='fight'&&f){
      // On a phone the battlefield is taller and the hand lies in two rows of larger cards.
      var hand=E?M.min(500,(end-78)*.42):0,dy=E?(end-hand-478)*.55:0
      box(128,78,768,690+E,['#4f7f5a','#6a5a50','#3a2f58'][run.act]);box(128,330+dy,768,440+E-dy,['#3d6646','#50443c','#2a2244'][run.act])
      bar()
      zone(128,78+dy,1,128,78,function(){field(f)})
      if(hurt)box(128,78,768,690+E,'rgba(255,50,50,'+hurt/40+')')
      if(E)handTall(f,end-hand-84,end);else handWide(f)
      zone(128,78+dy,1,128,78,function(){pops.forEach(function(q){txt(q.s,q.x,q.y-(26-q.t)*1.6,30,q.k)})})
      return
    }
    bar()
    if(view=='map')return path(end)
    if(view=='reward')middle(200,690,screens);else if(view=='deck')middle(170,730,screens);else middle(190,720,screens)
  }
  function handTall(f,top,end){
    box(128,top,768,end-top+6,'#141b2d')
    dot(178,top+42,34,'#e0a52c');txt(f.e+'',178,top+43,32,navy)
    txt(duo('Dobieranie ','Draw ')+f.draw.length+duo('   Odrzucone ','   Discard ')+f.drop.length,228,top+26,20,'#8fa6c2','left',380)
    txt(f.sel>=0?duo('Dotknij wroga albo karty jeszcze raz.','Tap an enemy or the card again.'):duo('Wybierz kartę.','Choose a card.'),228,top+58,21,white,'left',390)
    slab(634,top+10,250,66,duo('Koniec tury','End turn'),function(){if(!f.wait)endTurn()},f.e&&f.hand.some(function(q){return card(q)[2]<=f.e})?null:gold)
    var n=f.hand.length,per=n>6?5:3,rows=n>per?2:1,space=(end-top-96)/rows,w=M.min(736/per-10,(space-10)/1.38)
    f.hand.forEach(function(q,i){
      var r=F(i/per),count=M.min(per,n-r*per),x=512+(i%per-(count-1)/2)*(w+10)-w/2,y=top+90+r*space,on=i==f.sel
      face(q,x,y-(on?8:0),w,on,!on&&card(q)[2]>f.e)
      hit(x,y,w,w*1.38,function(){if(on)return useCard(f,i);if(card(q)[2]>f.e)return say('Za mało energii.');f.sel=i})
    })
  }
  // A second tap plays the card, unless it still needs a target.
  function useCard(f,s){var e=fx(f.hand[s]),alive=f.foes.filter(function(q){return q.hp>0}).length;if(alive==1||e.all||card(f.hand[s])[4]!='a'&&!e.w&&!e.v&&!e.p&&!e.y)o.play(s);else f.sel=-1}
  function field(f){
      f.foes.forEach(function(q,i){
        var x=px(i),m=q.plan[q.at],big=f.kind!='fight'
        if(q.hp<=0)return
        shapeFoe(q,x+20,300,(big?1.7:1.25)*(extra()?1.2:1))
        var label=m[0]=='a'?intent(q)+(m[2]?'×'+m[2]:''):m[0]=='b'?m[1]+'':m[0]=='h'?'+'+m[1]:m[0]=='s'?'↑':'↓'
        box(x-26,172,92,34,m[0]=='a'?'#a8342c':m[0]=='b'?'#2f6a9e':'#6a4aa0',10);txt((m[0]=='a'?duo('atak ','hits '):m[0]=='b'?duo('blok ','block '):m[0]=='h'?duo('leczy ','heals '):m[0]=='s'?duo('siła ','power '):duo('czar ','curse '))+label,x+20,190,16,white,'center',86)
        txt(q.n,x+20,222,17,white,'center',200)
        meter(x-44,386,128,16,q.hp/q.max,red);txt(q.hp+' / '+q.max,x+20,394,13)
        var st=[];if(q.b)st.push(duo('osł. ','blk ')+q.b);if(q.p)st.push(duo('truc. ','psn ')+q.p);if(q.w)st.push(duo('słaby ','weak ')+q.w);if(q.v)st.push(duo('podat. ','vuln ')+q.v);if(q.s)st.push(duo('siła ','str ')+q.s)
        txt(st.join('  '),x+20,416,15,gold,'center',210)
        if(f.sel>=0){c.strokeStyle=gold;c.lineWidth=3;c.strokeRect(x-70,168,180,262)}
        hit(x-80,166,200,270,function(){if(f.sel>=0)o.play(f.sel,i)})
      })
      // The hero with health, block and lasting effects.
      if(f.foes.length<3){box(184,322,56,50,heroes[run.h][2],20);dot(212,302,22,'#ffdfc0');c.fillStyle=heroes[run.h][2];c.beginPath();c.arc(212,298,24,PI,TA);c.fill();dot(206,305,3,navy);dot(220,305,3,navy);line(246,352,262,306,'#dfe6f2',6)}
      if(f.b){box(150,386,66,34,'#2f6a9e',10);txt(f.b+'',183,404,22)}
      var own=[];if(f.s)own.push(duo('siła ','strength ')+f.s);if(f.t)own.push(duo('kolce ','thorns ')+f.t);if(f.r)own.push(duo('pancerz ','armour ')+f.r);if(f.w)own.push(duo('osłabienie ','weak ')+f.w);if(f.v)own.push(duo('podatność ','vulnerable ')+f.v)
      txt(own.join('   '),144,452,17,gold,'left',520)
  }
  function handWide(f){
      box(128,478,768,290,'#141b2d')
      dot(178,522,34,'#e0a52c');txt(f.e+'',178,523,32,navy)
      txt(duo('Dobieranie ','Draw ')+f.draw.length+duo('   Odrzucone ','   Discard ')+f.drop.length,232,512,17,'#8fa6c2','left')
      txt(f.sel>=0?duo('Dotknij wroga albo karty jeszcze raz.','Tap an enemy or the card again.'):duo('Wybierz kartę.','Choose a card.'),232,538,17,white,'left')
      slab(694,494,190,56,duo('Koniec tury','End turn'),function(){if(!f.wait)endTurn()},f.e&&f.hand.some(function(q){return card(q)[2]<=f.e})?null:gold)
      var n=f.hand.length,w=n>6?118:124,gap=n>1?M.min(w+6,(744-w)/(n-1)):0
      f.hand.forEach(function(q,i){
        var x=512-(gap*(n-1)+w)/2+i*gap,y=i==f.sel?572:590
        if(i==f.sel)return
        face(q,x,y,w,false,card(q)[2]>f.e);hit(x,y,gap&&i<n-1?gap:w,178,function(){if(card(q)[2]>f.e)return say('Za mało energii.');f.sel=i})
      })
      if(f.sel>=0){var x=512-(gap*(n-1)+w)/2+f.sel*gap,s=f.sel;face(f.hand[s],x-6,560,w+12,true);hit(x-6,560,w+12,200,function(){useCard(f,s)})}
  }
  function path(end){
      var big=end>764,step=big?M.min(150,(end-375)/(run.map.length-1)):68,size=big?1.35:1
      txt([duo('Puszcza','The Forest'),duo('Góry','The Mountains'),duo('Zamek Nocy','Night Castle')][run.act],512,big?200:190,big?34:28,gold)
      var open=targets(),pos=function(r,i){return [512+(i-(run.map[r].length-1)/2)*(big?185:150)+(r%2?18:-18),end-(big?90:48)-r*step]}
      run.map.forEach(function(row,r){row.forEach(function(q,i){var a=pos(r,i);q.to.forEach(function(t){var b=pos(r+1,t),on=run.row==r&&run.col==i;line(a[0],a[1],b[0],b[1],on?gold:'#3d4c6e',on?5:3)})})})
      run.map.forEach(function(row,r){row.forEach(function(q,i){
        var a=pos(r,i),can=r==run.row+1&&open.indexOf(i)>=0,here=r==run.row&&i==run.col,k={fight:'#a8433c',elite:'#c4702c',boss:'#8a2fb0',rest:'#2f8a5a',shop:'#b08a1e',event:'#3a6ab0'}[q.k]
        if(can)dot(a[0],a[1],30*size+sin(tick*.15)*2,gold)
        dot(a[0],a[1],(q.k=='boss'?30:24)*size,r<run.row?'#39435c':k);if(here)dot(a[0],a[1],12,white)
        else mark(q.k,a[0],a[1],size)
        if(can)hit(a[0]-38*size,a[1]-34*size,76*size,68*size,function(){visit(i)})
      })})
      ;[['fight',duo('walka','fight')],['elite',duo('trudna','hard')],['rest',duo('odpoczynek','rest')],['shop',duo('sklep','shop')],['event',duo('przygoda','event')]].forEach(function(q,i){var x=166+i*148;mark(q[0],x,end-(big?24:9),big?.8:.62);txt(q[1],x+16,end-(big?23:8),big?21:16,'#afc3dc','left',124)})
  }
  function screens(){
    var i
    if(view=='reward'){
      txt(duo('Zwycięstwo!  +','Victory!  +')+choice.gold+duo(' monet',' coins'),512,214,34,gold);if(note)lines(note,512,258,700,20,mint)
      txt(duo('Dobierz jedną kartę do talii','Add one card to your deck'),512,318,23)
      choice.cards.forEach(function(q,i){var n=choice.cards.length,x=512+(i-(n-1)/2)*184-84;face(q,x,350,168);hit(x,350,168,232,function(){run.deck.push(q);sound('point');onward()})})
      slab(402,628,220,56,duo('Pomiń','Skip'),onward)
    }else if(view=='rest'){
      txt(duo('Ognisko','Campfire'),512,230,38,gold);[[0,40,'#ff8a2c'],[0,54,'#ffc53a']].forEach(function(q,i){c.fillStyle=q[2];c.beginPath();c.moveTo(512-46+i*18,440);c.quadraticCurveTo(512-30,360,512,300+i*36);c.quadraticCurveTo(512+30,360,512+46-i*18,440);c.fill()});line(450,452,574,436,'#7a4a2e',14);line(450,436,574,452,'#6a3e24',14)
      slab(212,520,280,86,duo('Odpocznij','Rest'),function(){rest(0)},mint,'+'+F(run.max*.3)+duo(' zdrowia',' health'));slab(532,520,280,86,duo('Ćwicz','Practise'),function(){rest(1)},gold,duo('ulepsz jedną kartę','upgrade one card'))
    }else if(view=='event'){
      var e=events[choice.n]
      box(168,200,688,420,'#243150',22);txt('?',512,270,70,gold);lines(e[0],512,350,620,24,white)
      ;[0,1].forEach(function(i){slab(212,456+i*74,600,62,e[i+1][0],function(){doEvent(i)},i?null:mint)})
    }else if(view=='shop'){
      txt(duo('Kupiec','Trader'),512,206,34,gold)
      choice.cards.forEach(function(q,i){
        var x=150+i*184,v=45+card(q)[5]*25+(up(q)?25:0),sold=choice.sold.indexOf(i)>=0
        if(sold)return
        face(q,x,236,168);slab(x,476,168,48,v+duo(' monet',' coins'),function(){if(run.gold<v)return say('Za mało monet.');run.gold-=v;run.deck.push(q);choice.sold.push(i);sound('point');store()},run.gold>=v?mint:null)
      })
      if(choice.relic>=0&&choice.sold.indexOf('r')<0)slab(150,546,352,66,relics[choice.relic][0]+': 130',function(){if(run.gold<130)return say('Za mało monet.');run.gold-=130;gainRelic(choice.relic);choice.sold.push('r');sound('win');store()},run.gold>=130?mint:null,relics[choice.relic][1])
      if(choice.sold.indexOf('x')<0)slab(518,546,352,66,duo('Usuń kartę: 60','Remove a card: 60'),function(){if(run.gold<60)return say('Za mało monet.');run.gold-=60;choice.sold.push('x');choice={pick:'remove',page:0,back:choice};view='deck'},run.gold>=60?mint:null,duo('mniejsza talia jest lepsza','a smaller deck is better'))
      slab(402,650,220,60,duo('Idź dalej','Move on'),onward,gold)
    }else if(view=='deck'){
      txt(choice.pick=='upgrade'?duo('Wybierz kartę do ulepszenia','Choose a card to upgrade'):choice.pick=='remove'?duo('Wybierz kartę do usunięcia','Choose a card to remove'):duo('Twoja talia','Your deck'),512,190,27,gold)
      var from=choice.page*10
      run.deck.slice(from,from+10).forEach(function(q,i){var x=146+i%5*149,y=216+F(i/5)*216;face(q,x,y,138,false,choice.pick=='upgrade'&&up(q));if(choice.pick)hit(x,y,138,190,function(){takeCard(from+i)})})
      if(choice.page)slab(146,668,150,56,'‹',function(){choice.page--})
      if(run.deck.length>from+10)slab(736,668,150,56,'›',function(){choice.page++})
      if(choice.look)slab(402,668,220,56,duo('Wróć','Back'),function(){view=choice.was;choice=choice.old},gold)
    }
  }
}
