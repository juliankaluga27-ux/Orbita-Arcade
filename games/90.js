// A role-playing adventure: a world map, four towns, story tasks, a party of three, equipment and turn-based fights.
games[90]=function(o){
  liveSaves()
  // Online every device throws the same dice, so the whole journey needs only the orders of the players.
  var luck=o.net?o.net.seed:1,rand=o.net?function(n){luck=luck*16807%2147483647;return F(luck*n/2147483647)}:window.rand
  var W=32,H=24,T=32,lang=english()?1:0,map,places={},me,view='map',walk=[],fight=null,talk=null,tab='',pickFor=null,ani=0
  // Terrain: 0 water, 1 grass, 2 forest, 3 mountain, 4 sand, 5 snow, 6 road, 7 ash
  ;(function(){
    var R1=dice(2024)
    map=seq(W*H,function(i){
      var x=i%W,y=F(i/W),e=M.min(x,y,W-1-x,H-1-y)+sin(x*1.3)*.7+cos(y*1.7)*.7
      if(e<1)return 0
      var r=R1()
      if(y<7)return r<.12?3:r<.24?2:5
      if(x>20&&y>12)return r<.1?3:r<.15?2:4
      if(x>21&&y<=12)return r<.2?3:7
      return r<.1?3:r<.34?2:1
    })
    // A river with two crossings, then roads between the places.
    for(var x=2;x<20;x++)map[(11+R(sin(x*.6)))*W+x]=0
    var spots=[['t',4,18,0],['d',10,20,0],['t',14,15,1],['d',6,8,1],['t',11,4,2],['d',18,3,2],['t',25,17,3],['d',28,20,3],['d',27,8,4]]
    function road(a,b){
      var x=a[1],y=a[2]
      while(x!=b[1]||y!=b[2]){if(x!=b[1]&&(y==b[2]||R1()<.5))x+=x<b[1]?1:-1;else y+=y<b[2]?1:-1;map[y*W+x]=6}
    }
    road(spots[0],spots[1]);road(spots[0],spots[2]);road(spots[2],spots[3]);road(spots[3],spots[4]);road(spots[4],spots[5]);road(spots[2],spots[6]);road(spots[6],spots[7]);road(spots[6],spots[8])
    spots.forEach(function(q){places[q[2]*W+q[1]]={kind:q[0],n:q[3]};map[q[2]*W+q[1]]=6})
  })()
  var towns=[['Brzozowo','Birchfield'],['Mostowa','Bridgeton'],['Śnieżnik','Snowcap'],['Oaza','Oasis']],
    caves=[['Lisia Jama','Fox Hollow'],['Stara Kopalnia','Old Mine'],['Lodowa Wieża','Ice Tower'],['Zasypana Świątynia','Buried Temple'],['Wulkan Cienia','Shadow Volcano']]
  // name, colour, hp, attack, defence, speed, magic, and growth
  var heroes=[
    {n:['Runo','Runo'],k:'#f28a3c',hp:34,at:9,df:4,sp:8,mg:5,sk:[['Szybki cios','Quick Strike',3,'hit',1.6],['Podwójny atak','Double Attack',6,'two',1.1],['Wir ostrzy','Blade Whirl',10,'all',1.3]]},
    {n:['Mila','Mila'],k:'#8a6bff',hp:26,at:5,df:3,sp:6,mg:11,sk:[['Iskra','Spark',3,'magic',1.5],['Leczenie','Heal',4,'heal',2],['Burza','Storm',9,'allmagic',1.35]]},
    {n:['Bron','Bron'],k:'#4f9a6a',hp:44,at:8,df:7,sp:4,mg:3,sk:[['Tarcza drużyny','Team Shield',4,'guard',1],['Młot','Hammer',5,'stun',1.5],['Okrzyk','War Cry',7,'rage',1]]}]
  // name, hp, attack, defence, speed, gold, experience, colour, shape
  var beasts=[
    [['Śluz','Slime'],16,6,1,3,8,7,'#6fd06f',0],[['Nietoperz','Bat'],14,8,1,9,9,8,'#8b6fb0',1],[['Goblin','Goblin'],24,9,3,5,14,12,'#8aa34a',2],
    [['Pająk skalny','Rock Spider'],30,13,4,7,20,19,'#7d6a5a',3],[['Szkielet','Skeleton'],38,15,5,6,26,25,'#e4e0d0',2],[['Golem','Golem'],60,17,10,2,38,36,'#9a8f86',4],
    [['Lodowy wilk','Ice Wolf'],52,21,7,10,42,44,'#bfe4f7',5],[['Zamieć','Blizzard'],46,25,6,8,46,48,'#dff3ff',1],[['Skorpion','Scorpion'],70,27,11,8,60,66,'#d9933d',3],
    [['Mumia','Mummy'],84,29,10,4,70,78,'#d8c79a',2],[['Ognisty duch','Fire Spirit'],78,35,9,11,84,95,'#ff7a3c',1],[['Strażnik cienia','Shadow Guard'],110,38,14,7,110,120,'#5b4a78',4]]
  var bosses=[[['Król Goblinów','Goblin King'],80,12,4,6,120,60,'#c9a53a',2],[['Żelazny Kret','Iron Mole'],170,19,10,5,240,140,'#a0a6b4',4],[['Królowa Lodu','Ice Queen'],270,28,10,10,420,280,'#9fe0ff',2],[['Faraon Piasku','Sand Pharaoh'],400,37,14,8,700,480,'#ffd76a',2],[['Władca Cienia','Lord of Shadow'],680,47,18,11,1500,1200,'#8a3cff',5]]
  var gear=[[['Kij','Stick'],['Miecz','Sword'],['Stalowa klinga','Steel Blade'],['Lodowy kieł','Ice Fang'],['Ostrze słońca','Sun Edge']],[['Kubrak','Jerkin'],['Skórznia','Leather'],['Kolczuga','Chain Mail'],['Futro mrozu','Frost Fur'],['Zbroja gwiazd','Star Armour']]],gearCost=[0,90,280,720,1600]
  // Story: where to go, what to beat, the text before and after.
  var story=[
    ['cave',0,['Gobliny zabrały nam lampion, który chroni miasto. Znajdź Lisią Jamę na wschód od Brzozowa.','Goblins took the lantern that guards our town. Find Fox Hollow, east of Birchfield.']],
    ['town',1,['Lampion jest pęknięty! Kowal w Mostowej powie Ci, jak go naprawić. Idź drogą na północny wschód.','The lantern is cracked! The smith in Bridgeton knows how to mend it. Take the road north-east.']],
    ['cave',1,['Potrzebuję kryształu ze Starej Kopalni. Mila i Bron pójdą z Tobą, jeśli spotkasz ich w karczmie.','I need a crystal from the Old Mine. Mila and Bron will join you if you meet them in the inn.']],
    ['town',2,['Kryształ jest zimny jak lód. Mędrzec ze Śnieżnika na północy wie, skąd pochodzi.','The crystal is as cold as ice. The sage of Snowcap in the north knows where it comes from.']],
    ['cave',2,['Królowa Lodu uwięziła światło w Lodowej Wieży. Uwolnij je!','The Ice Queen locked the light in the Ice Tower. Set it free!']],
    ['town',3,['Światło ciągnie na południe, za pustynię. Kupcy z Oazy czekają na Ciebie.','The light pulls south, beyond the desert. The traders of Oasis are waiting for you.']],
    ['cave',3,['W Zasypanej Świątyni leży korona słońca. Bez niej nie pokonasz cienia.','The sun crown lies in the Buried Temple. Without it you cannot beat the shadow.']],
    ['cave',4,['Masz wszystko. Idź na północny wschód, do Wulkanu Cienia, i zakończ tę noc.','You have everything. Go north-east to the Shadow Volcano and end this night.']],
    ['end',0,['Lampion znów świeci nad całą krainą. Dziękujemy, bohaterowie! Możesz dalej zwiedzać świat.','The lantern shines over the whole land again. Thank you, heroes! You can keep exploring.']]]
  // Side tasks: kill a kind of beast for a reward.
  var hunts=[[0,0,4,60],[0,2,3,90],[1,3,4,150],[1,4,4,220],[2,6,4,420],[2,7,4,480],[3,8,4,700],[3,9,4,820],[0,1,5,80],[0,2,6,170],[1,3,6,230],[1,5,3,280],[2,6,6,580],[2,7,6,660],[3,10,4,980],[3,11,4,1250]]
  function hero(i,lv){var h=heroes[i];return {i:i,lv:1,xp:0,hp:h.hp,mp:12+h.mg,wp:0,ar:0}}
  function fresh(){return {at:18*W+4,party:[hero(0)],gold:60,potion:3,ether:1,step:0,hunt:{},done:{},chest:{},seen:{},time:0,steps:0,wins:0}}
  me=bigLoad(90)||fresh()
  function store(){bigSave(90,me)}
  function maxHp(q){return heroes[q.i].hp+(q.lv-1)*(heroes[q.i].i==1?5:7)}
  function maxMp(q){return 12+heroes[q.i].mg+(q.lv-1)*3}
  function attack(q){return heroes[q.i].at+(q.lv-1)*2+q.wp*6}
  function magic(q){return heroes[q.i].mg+(q.lv-1)*(q.i==1?2.6:1)+q.wp*(q.i==1?5:1)}
  function guard(q){return heroes[q.i].df+(q.lv-1)*1.1+q.ar*4}
  function need(q){return F(18*M.pow(q.lv,1.55))}
  function region(at){var t=map[at],x=at%W,y=F(at/W);return y<7?2:x>21&&y<=12?4:x>20&&y>12?3:y<13?1:0}
  function see(){var x=me.at%W,y=F(me.at/W);for(var j=-4;j<5;j++)for(var i=-5;i<6;i++)if(x+i>=0&&x+i<W&&y+j>=0&&y+j<H&&i*i+j*j<24)me.seen[(y+j)*W+x+i]=1}
  function open(t){return t!=0&&t!=3}
  function route(to){
    var from=seq(W*H,function(){return -1}),list=[me.at]
    from[me.at]=me.at
    for(var n=0;n<list.length&&from[to]<0;n++)[1,-1,W,-W].forEach(function(d){var q=list[n]+d;if(q>=0&&q<W*H&&from[q]<0&&open(map[q])&&!(A(d)==1&&F(q/W)!=F(list[n]/W))){from[q]=list[n];list.push(q)}})
    if(from[to]<0)return []
    var out=[to]
    while(from[out[0]]!=me.at&&out[0]!=me.at)out.unshift(from[out[0]])
    return out
  }
  function enemy(row,boss,scale){var s=scale||1;return {n:row[0],hp:R(row[1]*s),max:R(row[1]*s),at:row[2]*s,df:row[3],sp:row[4],gold:row[5],xp:row[6],k:row[7],shape:row[8],boss:boss,stun:0,hit:0}}
  function meet(reg,boss,wave){
    var foes
    if(boss)foes=[enemy(bosses[reg],1,o.net&&me.party.length<3?1:1.35)]
    else{
      var pool=[[0,1,2],[2,3,4,5],[5,6,7],[8,9,5],[10,11,9]][reg],n=1+rand(M.min(3,me.party.length+(me.party[0].lv>3?1:0)))
      foes=seq(n,function(){var b=pool[rand(pool.length)],q=enemy(beasts[b],0,o.net?1.15:1);q.b=b;return q})
    }
    fight={foes:foes,turn:null,order:[],log:duo('Uwaga!','Watch out!'),wait:14,pick:null,guard:0,rage:0,boss:boss?reg+1:0,cave:wave,pops:[],over:0}
    view='fight';o.live=true;walk=[]
    nextTurn()
  }
  function living(){return me.party.filter(function(q){return q.hp>0})}
  function nextTurn(){
    var f=fight
    if(!f||f.over)return
    if(!f.foes.some(function(q){return q.hp>0}))return wonFight()
    if(!living().length)return lostFight()
    if(!f.order.length){
      f.order=me.party.map(function(q,i){return {h:i,s:heroes[q.i].sp+q.lv*.4+rand(4)}}).concat(f.foes.map(function(q,i){return {f:i,s:q.sp+rand(4)}})).sort(function(a,b){return b.s-a.s})
      if(f.guard)f.guard--;if(f.rage)f.rage--
    }
    var t=f.order.shift(),who=t.h!==undefined?me.party[t.h]:f.foes[t.f]
    if(who.hp<=0)return nextTurn()
    if(t.h===undefined&&who.stun){who.stun--;f.log=who.n[lang]+duo(' jest ogłuszony.',' is stunned.');f.wait=18;f.turn=null;return}
    f.turn=t;f.pick=null
    if(t.h===undefined)f.wait=16
  }
  function pop(side,i,text,color){fight.pops.push({side:side,i:i,s:text,k:color,t:26})}
  function strike(i,power,isMagic){
    var q=fight.foes[i],v=M.max(1,R(power*(.9+rand(21)/100)-(isMagic?q.df*.4:q.df)))
    if(rand(14)==0){v=R(v*1.6);pop(1,i,duo('Mocno!','Critical!'),gold)}
    q.hp=M.max(0,q.hp-v);q.hit=8;pop(1,i,'-'+v,'#ff8a80')
  }
  function firstFoe(){for(var i=0;i<fight.foes.length;i++)if(fight.foes[i].hp>0)return i}
  function act(kind,target){
    var f=fight,t=f.turn,q=me.party[t.h],power=attack(q)*(f.rage?1.35:1),alive=f.foes.map(function(v,i){return v.hp>0?i:-1}).filter(function(i){return i>=0}),name=heroes[q.i].n[lang]
    if(kind=='attack'){strike(target,power);f.log=name+duo(' atakuje.',' attacks.');sound('tap')}
    else if(kind=='potion'){if(!me.potion)return;me.potion--;var w=me.party[target],v=45+me.party[0].lv*4;w.hp=M.min(maxHp(w),w.hp+v);pop(0,target,'+'+v,mint);f.log=name+duo(' podaje miksturę.',' uses a potion.')}
    else if(kind=='ether'){if(!me.ether)return;me.ether--;var e=me.party[target];e.mp=M.min(maxMp(e),e.mp+25);pop(0,target,'+25 MP','#8fb8ff');f.log=name+duo(' podaje eter.',' uses an ether.')}
    else if(kind=='run'){
      if(!f.boss&&rand(3)){view=f.cave?'map':'map';fight=null;o.live=false;say('Udało się uciec.');return}
      f.log=duo('Nie udało się uciec!','Could not escape!')
    }else{
      var s=heroes[q.i].sk[kind]
      q.mp-=s[2];f.log=name+': '+s[lang];sound('point')
      if(s[3]=='hit'||s[3]=='stun'){strike(target,power*s[4]);if(s[3]=='stun'&&!(f.foes[target].boss&&rand(2)))f.foes[target].stun=1}
      if(s[3]=='two'){strike(target,power*s[4]);var two=alive.filter(function(i){return i!=target&&f.foes[i].hp>0})[0];strike(f.foes[target].hp>0||two===undefined?target:two,power*s[4])}
      if(s[3]=='all')alive.forEach(function(i){strike(i,power*s[4])})
      if(s[3]=='magic')strike(target,magic(q)*s[4]*1.25,1)
      if(s[3]=='allmagic')alive.forEach(function(i){strike(i,magic(q)*s[4],1)})
      if(s[3]=='heal'){var z=me.party[target],h=R(14+magic(q)*s[4]);z.hp=M.min(maxHp(z),z.hp+h);pop(0,target,'+'+h,mint)}
      if(s[3]=='guard')f.guard=3
      if(s[3]=='rage')f.rage=3
    }
    f.turn=null;f.pick=null;f.wait=20
  }
  function foeActs(i){
    var f=fight,q=f.foes[i],list=me.party.map(function(v,i){return v.hp>0?i:-1}).filter(function(i){return i>=0}),t=list[rand(list.length)],all=q.boss&&rand(4)==0
    ;(all?list:[t]).forEach(function(j){
      var h=me.party[j],v=M.max(1,R(q.at*(all?.75:1)*(.88+rand(25)/100)-guard(h)*(f.guard?1.7:1)*.8))
      h.hp=M.max(0,h.hp-v);pop(0,j,'-'+v,'#ff8a80');if(!h.hp)pop(0,j,duo('Pada!','Down!'),red)
    })
    f.log=q.n[lang]+(all?duo(' uderza w całą drużynę!',' strikes the whole party!'):duo(' atakuje.',' attacks.'))
    sound('jump');ani=8
    f.turn=null;f.wait=20
  }
  function wonFight(){
    var f=fight,money=0,xp=0,up=[]
    f.foes.forEach(function(q){money+=q.gold;xp+=q.xp;if(q.b!==undefined)hunts.forEach(function(h,n){if(h[1]==q.b&&me.hunt[n]>0)me.hunt[n]--})})
    // The shared journey is short, so heroes learn faster.
    if(o.net){xp=R(xp*2);money=R(money*1.3)}
    me.gold+=money;me.wins++
    me.party.forEach(function(q){
      if(q.hp<=0)q.hp=1
      q.xp+=xp
      while(q.xp>=need(q)&&q.lv<30){q.xp-=need(q);q.lv++;q.hp=maxHp(q);q.mp=maxMp(q);up.push(heroes[q.i].n[lang]+duo(': poziom ',': level ')+q.lv)}
    })
    f.over=1;f.text=[duo('Zwycięstwo!','Victory!'),'+'+money+duo(' monet     +',' coins     +')+xp+duo(' dośw.',' exp.')].concat(up)
    if(!f.boss&&rand(4)==0){me.potion++;f.text.push(duo('Znaleziono miksturę.','Found a potion.'))}
    sound('win')
  }
  function lostFight(){
    fight.over=2;fight.text=[duo('Drużyna pada z sił','The party is exhausted'),duo('Budzicie się w ostatnim mieście. Tracisz część monet.','You wake up in the last town and lose some coins.')]
    sound('lose')
  }
  function endFight(){
    var f=fight
    fight=null;o.live=false
    if(f.over==2){me.gold=F(me.gold*.75);me.party.forEach(function(q){q.hp=maxHp(q);q.mp=maxMp(q)});me.at=+Object.keys(places).filter(function(p){return places[p].kind=='t'&&places[p].n==(me.town||0)})[0];me.cave=null;view='map';store();return}
    if(f.boss){
      var n=f.boss-1
      me.done[n]=1;me.cave=null
      if(story[me.step][0]=='cave'&&story[me.step][1]==n){me.step++;talk=story[me.step][2][lang]}
      view=talk?'talk':'map';store();return
    }
    if(f.cave){me.cave.room++;view='cave'}else view='map'
    store()
  }
  function enter(p){
    if(p.kind=='t'){
      me.town=p.n;view='town';tab=''
      if(story[me.step][0]=='town'&&story[me.step][1]==p.n){me.step++;talk=story[me.step][2][lang];view='talk'}
      if(p.n==1&&me.party.length<2){me.party.push(hero(1));raise(me.party[1]);talk=duo('W karczmie dołącza do Ciebie Mila, czarodziejka. ','Mila the mage joins you in the inn. ')+(talk||'');view='talk'}
      if(p.n==2&&me.party.length<3){me.party.push(hero(2));raise(me.party[2]);talk=duo('Bron, strażnik gór, dołącza do drużyny. ','Bron, guard of the mountains, joins the party. ')+(talk||'');view='talk'}
      store()
    }else{
      var first=story.map(function(s){return s[0]=='cave'?s[1]:-1}).indexOf(p.n)
      if(me.step<first)return say('Wejście jest zamknięte. Najpierw idź za głównym zadaniem.')
      me.cave={n:p.n,room:0,rooms:5+p.n,seed:rand(9999)};view='cave';store()
    }
  }
  function raise(q){q.lv=M.max(1,me.party[0].lv-1);q.hp=maxHp(q);q.mp=maxMp(q)}
  // Rooms of a cave: mostly fights, sometimes a chest or a spring, and the boss at the end.
  function roomKind(r){var v=me.cave;return r>=v.rooms?'boss':r==v.rooms-1?'spring':['fight','fight','chest','fight','spring','chest','fight'][(r*3+v.seed)%7]}
  function goRoom(){
    var v=me.cave,q=roomKind(v.room)
    if(q=='boss'){if(me.done[v.n])return say('Władca tego miejsca został już pokonany.');return meet(v.n,true,1)}
    if(q=='fight')return meet(v.n,false,1)
    if(q=='chest'){var g=30+v.n*45+rand(30+v.n*30);me.gold+=g;if(rand(2))me.potion++;else me.ether++;say(duo('Skrzynia: ','Chest: ')+g+duo(' monet i butelka.',' coins and a bottle.'));sound('point')}
    else{me.party.forEach(function(h){h.hp=M.min(maxHp(h),h.hp+R(maxHp(h)*.5));h.mp=M.min(maxMp(h),h.mp+R(maxMp(h)*.5))});say('Źródło odnawia siły drużyny.');sound('win')}
    v.room++;store()
  }
  see()
  if(me.cave)view='cave'
  if(!me.time){talk=story[0][2][lang];view='talk';me.time=1}
  // ---- Online: two or three friends go through five caves, each with an own hero. ----
  var real={act:act,end:endFight,buy:buy,room:goRoom},shownTurn=null,since=0
  function order(type,d){if(!o.net.over)o.net.send(type,d,true)}
  function owner(h){if(o.net.stays(h))return h;for(var i=0;i<o.net.count;i++)if(o.net.stays(i))return i;return h}
  // Somebody who thinks for too long can be helped by the others.
  function canAct(){return !o.net||owner(fight.turn.h)===o.net.side||Date.now()-since>45000}
  function cave(n){me.cave={n:n,room:0,rooms:5,seed:rand(9999)};view='cave'}
  function refresh(){me.party.forEach(function(q){q.hp=maxHp(q);q.mp=maxMp(q)})}
  function finale(won){
    view='done';me.won=won
    o.net.places(me.party.map(function(){return [1,me.cleared]}))
    sound(won?'win':'lose');say(won?duo('Cień pokonany! Brawo, drużyno!','The shadow is beaten! Well done, team!'):duo('Koniec wyprawy.','The journey ends.'))
  }
  function afterFight(){
    var f=fight
    fight=null;o.live=false
    if(f.over==2){me.losses++;refresh();if(me.losses>2)return finale(false);me.cave.room=0;view='cave';return}
    if(!f.boss){me.cave.room++;view='cave';return}
    me.cleared++;refresh()
    if(me.cleared>4)return finale(true)
    me.town=M.min(3,me.cleared);view='town'
  }
  function drink(){var t=me.party.slice().sort(function(a,b){return a.hp/maxHp(a)-b.hp/maxHp(b)})[0];if(!me.potion||t.hp>=maxHp(t))return say('Nie potrzeba teraz mikstury.');me.potion--;t.hp=M.min(maxHp(t),t.hp+45+me.party[0].lv*4);sound('point');store()}
  if(o.net){
    me=fresh();me.time=1;me.no=me.losses=me.cleared=0;me.gold=150;me.potion=4;me.ether=2
    me.party=seq(o.net.count,function(i){var q=hero(i);q.lv=3;q.wp=q.ar=1;return q})
    refresh();cave(0);talk=null
    act=function(k,t){fight.pick=null;order('act',{k:k,t:t,n:me.no})}
    endFight=function(){order('end',{n:me.no})}
    buy=function(k,i){order('buy',{k:k,i:i})}
    goRoom=function(){order('room',{r:me.cave.room,n:me.cleared,l:me.losses})}
    o.netReady=function(){return !(view=='fight'&&fight&&!fight.over&&(fight.wait||!fight.turn||fight.turn.h===undefined))}
    o.netEvent=function(type,d){
      if(type=='act'&&view=='fight'&&!fight.over&&d.n==me.no){me.no++;real.act(d.k,d.t)}
      if(type=='end'&&view=='fight'&&fight.over&&d.n==me.no){me.no++;afterFight()}
      if(type=='room'&&view=='cave'&&d.r==me.cave.room&&d.n==me.cleared&&d.l==me.losses)real.room()
      if(type=='buy'&&view=='town')real.buy(d.k,d.i)
      if(type=='drink'&&view=='cave')drink()
      if(type=='go'&&view=='town'&&d.n==me.cleared)cave(me.cleared)
    }
  }
  o.probe=function(){return {canAct:canAct,order:order,me:me,view:view,fight:fight,places:places,map:map,route:route,act:act,end:endFight,enter:enter,room:goRoom,story:story,talk:function(){talk=null;view=me.cave?'cave':places[me.at]&&places[me.at].kind=='t'&&me.town==places[me.at].n?'town':'map'},skills:function(i){return heroes[i].sk},buy:buy,W:W,store:store,out:function(){view='map'}}}
  function buy(kind,i){
    if(kind=='potion'||kind=='ether'){var v=kind=='potion'?15+me.town*8:25+me.town*10;if(me.gold<v)return say('Za mało monet.');me.gold-=v;me[kind]++}
    else if(kind=='inn'){var s=8+me.town*12;if(me.gold<s)return say('Za mało monet.');me.gold-=s;me.party.forEach(function(q){q.hp=maxHp(q);q.mp=maxMp(q)});say('Drużyna jest wypoczęta.')}
    else{var q=me.party[i],lv=q[kind]+1;if(lv>M.min(4,me.town+1))return;if(me.gold<gearCost[lv])return say('Za mało monet.');me.gold-=gearCost[lv];q[kind]=lv}
    sound('point');store()
  }
  o.menu=function(){askAgain('Zacząć nową grę? Obecny postęp zniknie.',function(){me=fresh();bigSave(90,me);fight=null;walk=[];talk=story[0][2][lang];me.time=1;view='talk';o.live=false;see()})}
  o.hint=function(){say(view=='fight'?'Mila leczy, Bron osłania całą drużynę. Na bossa odłóż mikstury.':'Idź za złotą strzałką na mapie. Lepszy ekwipunek kupisz w następnych miastach.')}
  o.step=function(){
    if(ani)ani--
    if(fight&&fight.turn!==shownTurn){shownTurn=fight.turn;since=Date.now()}
    if(view=='fight'&&fight){
      var f=fight
      f.pops=f.pops.filter(function(q){return --q.t>0})
      f.foes.forEach(function(q){if(q.hit)q.hit--})
      if(f.over)return
      if(f.wait){f.wait--;return}
      if(!f.turn)nextTurn()
      else if(f.turn.h===undefined)foeActs(f.turn.f)
      return
    }
    if(view=='map'&&walk.length&&tick%4==0){
      me.at=walk.shift();me.steps++;see();dirty=true
      var p=places[me.at]
      if(p&&!walk.length)return enter(p)
      if(!p&&map[me.at]!=6&&rand(map[me.at]==2?9:14)==0)return meet(region(me.at),false)
      if(!p&&map[me.at]==6&&rand(40)==0)return meet(region(me.at),false)
      if(!walk.length)store()
    }
  }
  function look(){var h=boardEnd()-176,k=full()?M.max(1.25,h/(H*T)):1;return {k:k,w:24/k,h:(full()?h:592)/T/k}}
  function camera(){var q=look();return [limit(me.at%W-q.w/2+.5,0,W-q.w),limit(F(me.at/W)-q.h/2+.25,0,M.max(0,H-q.h))]}
  o.input=function(t,x,y){
    if(t||view!='map')return
    if(y<84||y>676+extra()||x<128||x>896)return
    var v=look();x=128+(x-128)/v.k;y=84+(y-84)/v.k
    var q=camera(),i=F((x-128)/T+q[0]),j=F((y-84)/T+q[1]),to=j*W+i
    if(!me.seen[to])return say('Tam jeszcze nie byliście.')
    if(to==me.at&&places[to])return enter(places[to])
    walk=route(to)
    if(!walk.length&&to!=me.at)say('Tam nie ma drogi.')
  }
  function face(i,x,y,s,down){
    var h=heroes[i]
    c.save();c.translate(x,y);c.scale(s,s);if(down)c.rotate(PI/2)
    box(-15,2,30,30,h.k,9);dot(0,-10,16,i==0?'#f6a45a':i==1?'#ffd9b8':'#e9bf95')
    if(i==0){arrow(-11,-27,-PI/2,'#f28a3c',9);arrow(11,-27,-PI/2,'#f28a3c',9);dot(0,-4,8,'#fff3e2');dot(0,-7,2.6,navy)}
    if(i==1){c.fillStyle='#5b3cc4';c.beginPath();c.moveTo(-20,-17);c.lineTo(3,-46);c.lineTo(20,-17);c.fill();dot(3,-44,4,gold)}
    if(i==2){box(-17,-27,34,13,'#9aa5b5',6);box(-10,0,20,10,'#8a5a34',5)}
    dot(-6,-12,2.6,navy);dot(6,-12,2.6,navy)
    c.restore()
  }
  function beast(q,x,y,s){
    c.save();c.translate(x+(q.hit?(q.hit%2?5:-5):0),y+sin(tick*.12+x)*3);c.scale(s,s)
    var k=q.hit?'#ffffff':q.k
    if(q.shape==0){c.fillStyle=k;c.beginPath();c.arc(0,8,26,PI,TA);c.lineTo(26,24);c.lineTo(-26,24);c.fill()}
    if(q.shape==1){c.fillStyle=k;c.beginPath();c.moveTo(0,-6);c.lineTo(-40,-24);c.lineTo(-26,14);c.lineTo(0,10);c.lineTo(26,14);c.lineTo(40,-24);c.fill();dot(0,4,18,k)}
    if(q.shape==2){box(-17,-2,34,34,k,8);dot(0,-16,19,k);line(24,-26,24,26,'#c8ced8',5)}
    if(q.shape==3){for(var i=0;i<4;i++){line(0,6,-36,-12+i*13,k,5);line(0,6,36,-12+i*13,k,5)}dot(0,8,22,k)}
    if(q.shape==4){box(-30,-26,60,54,k,10);box(-42,-14,14,36,k,6);box(28,-14,14,36,k,6)}
    if(q.shape==5){box(-30,-4,56,26,k,12);dot(26,-10,17,k);arrow(18,-28,-PI/2,k,9);arrow(32,-28,-PI/2,k,9);line(-28,0,-44,-16,k,8)}
    var e=q.shape==5?24:0,f=q.shape==2?-18:q.shape==5?-12:2
    dot(e-7,f,4.5,q.boss?gold:red);dot(e+7,f,4.5,q.boss?gold:red)
    if(q.boss){c.fillStyle=gold;c.beginPath();var t=q.shape==4?-28:q.shape==5?-32:-36;[[-18,0],[-18,-16],[-9,-7],[0,-19],[9,-7],[18,-16],[18,0]].forEach(function(p){c.lineTo(e+p[0],t+p[1])});c.fill()}
    c.restore()
  }
  function status(y){
    me.party.forEach(function(q,i){
      var x=140+i*250
      box(x,y,242,78,'rgba(14,24,44,.88)',12);face(q.i,x+30,y+44,.85)
      txt((o.net?o.net.names[i]:heroes[q.i].n[lang])+'  '+duo('poz. ','lv. ')+q.lv,x+62,y+18,17,o.net&&i==o.net.side?gold:white,'left',174)
      meter(x+62,y+32,166,13,q.hp/maxHp(q),q.hp<maxHp(q)*.3?red:'#43c77a');txt(q.hp+' / '+maxHp(q),x+145,y+39,12)
      meter(x+62,y+52,166,13,q.mp/maxMp(q),'#4a8cff');txt(q.mp+' / '+maxMp(q)+' MP',x+145,y+59,12)
    })
  }
  function drawMap(){
    var v=look()
    zone(128,84,v.k,128,84,function(){land(v)})
    status(682+extra())
  }
  function land(v){
    var q=camera(),vw=v.w*T,vh=v.h*T,cols=['#2b62a8','#5fa854','#3f8a45','#8a8f99','#dcc27a','#e8f1f8','#c9a877','#5a5260'],ground=function(i){var r=region(i);return r==2?'#e8f1f8':r==3?'#dcc27a':r==4?'#5a5260':'#5fa854'}
    c.save();c.beginPath();c.rect(128,84,vw,vh);c.clip()
    for(var j=F(q[1]);j<q[1]+v.h;j++)for(var i=F(q[0]);i<q[0]+v.w+1;i++){
      var at=j*W+i,x=128+(i-q[0])*T,y=84+(j-q[1])*T,t=map[at]
      if(i>=W||j>=H)continue
      if(!me.seen[at]){box(x,y,T+1,T+1,'#16233c');continue}
      box(x,y,T+1,T+1,t==2||t==3?ground(at):cols[t])
      if(t==0&&(i+j)%3==0)line(x+8,y+16,x+22,y+16,'rgba(255,255,255,.25)',2)
      if(t==2){dot(x+10,y+15,9,'#2c6e3a');dot(x+22,y+12,10,'#358046');line(x+16,y+20,x+16,y+29,'#6b4a2e',4)}
      if(t==3){c.fillStyle='#7c828e';c.beginPath();c.moveTo(x+1,y+30);c.lineTo(x+16,y+2);c.lineTo(x+31,y+30);c.fill();c.fillStyle='#f4f8fc';c.beginPath();c.moveTo(x+11,y+11);c.lineTo(x+16,y+2);c.lineTo(x+21,y+11);c.fill()}
      var p=places[at]
      if(p&&p.kind=='t'){box(x-6,y+4,19,24,'#f4dfbd',2);box(x+17,y+4,20,24,'#f4dfbd',2);c.fillStyle='#c8503f';[[-8,15],[15,39]].forEach(function(r){c.beginPath();c.moveTo(x+r[0],y+6);c.lineTo(x+(r[0]+r[1])/2,y-9);c.lineTo(x+r[1],y+6);c.fill()})}
      if(p&&p.kind=='d'){dot(x+16,y+17,17,'#6a6470');dot(x+16,y+21,10,me.done[p.n]?'#3b6b52':'#14101c')}
    }
    var s=story[me.step],goal=s[0]=='end'?null:Object.keys(places).filter(function(p){return places[p].kind==(s[0]=='town'?'t':'d')&&places[p].n==s[1]})[0]
    walk.forEach(function(w){dot(128+(w%W-q[0]+.5)*T,84+(F(w/W)-q[1]+.5)*T,4,gold)})
    var mx=128+(me.at%W-q[0]+.5)*T,my=84+(F(me.at/W)-q[1]+.5)*T
    face(0,mx,my-5,.72)
    if(goal){
      var gx=128+(goal%W-q[0]+.5)*T,gy=84+(F(goal/W)-q[1]+.5)*T
      if(gx>140&&gx<116+vw&&gy>110&&gy<72+vh)arrow(gx,gy-40+sin(tick*.1)*4,PI/2,gold,15)
      else{var a=M.atan2(gy-my,gx-mx);arrow(mx+cos(a)*62,my+sin(a)*62,a,gold,15)}
    }
    c.restore()
  }
  function shade(x,y,r){c.save();c.translate(x,y);c.scale(1,.3);dot(0,0,r,'rgba(0,0,0,.25)');c.restore()}
  function drawFight(){
    var f=fight,reg=f.boss?f.boss-1:region(me.at),sky=[['#8fd0f0','#5fa854'],['#5a5068','#3c3548'],['#c4def2','#e8f1f8'],['#f3d99a','#d3b56a'],['#3a1f34','#5a3a44']][f.cave?M.max(1,me.cave.n):reg]
    var E=extra(),up=E*.22,low=E*.42,y0=276+up
    box(128,78,768,690+E,sky[0]);box(128,y0+54,768,436+E-up,sky[1])
    if(E){c.fillStyle='rgba(255,255,255,.12)';[[230,190,70],[300,170,90],[740,240,80],[680,262,60]].forEach(function(q){c.beginPath();c.arc(q[0],q[1],q[2]*.6,0,TA);c.fill()})}
    f.foes.forEach(function(q,i){
      var x=512+(i-(f.foes.length-1)/2)*(E?235:210),y=270+up
      if(q.hp<=0)return
      shade(x,y+(q.boss?64:46),q.boss?62:42);beast(q,x,y,(q.boss?2.1:1.5)*(E?1.15:1))
      box(x-86,y-110-(q.boss?34:0),172,46,'rgba(10,18,34,.72)',10);txt(q.n[lang],x,y-96-(q.boss?34:0),19,white,'center',160);meter(x-62,y-82-(q.boss?34:0),124,11,q.hp/q.max,red)
      if(f.turn&&f.pick&&f.pick.foe){c.strokeStyle=gold;c.lineWidth=4;c.beginPath();c.arc(x,y,76,0,TA);c.stroke();hit(x-90,y-110,180,210,function(){act(f.pick.k,i)})}
    })
    me.party.forEach(function(q,i){
      var x=512+(i-(me.party.length-1)/2)*200,y=456+low+(f.turn&&f.turn.h==i?-14:0)+(ani&&ani%2?4:0)
      shade(x,y+44,30);face(q.i,x,y,E?1.7:1.35,q.hp<=0)
      if(f.turn&&f.pick&&!f.pick.foe){c.strokeStyle=mint;c.lineWidth=4;c.beginPath();c.arc(x,y,58,0,TA);c.stroke();hit(x-80,y-70,160,140,function(){act(f.pick.k,i)})}
    })
    f.pops.forEach(function(q){var n=q.side?f.foes.length:me.party.length;txt(q.s,512+(q.i-(n-1)/2)*(q.side?E?235:210:200),(q.side?230+up:420+low)-(26-q.t)*1.8,28,q.k)})
    var ly=E?boardEnd()-92-3*92-56:518
    box(140,ly,744,E?46:36,'rgba(10,18,34,.75)',10);txt(o.net&&f.turn&&f.turn.h!==undefined&&!f.over&&!f.pick?f.log+'   '+(canAct()?duo('Twoja kolej!','Your turn!'):duo('Kolej: ','Turn: ')+o.net.names[f.turn.h]):f.pick?(f.pick.foe?duo('Wybierz przeciwnika','Choose an enemy'):duo('Wybierz bohatera','Choose a hero')):f.log,512,ly+(E?24:19),E?25:20,white,'center',720)
    if(f.turn&&f.turn.h!==undefined&&!f.over&&canAct()){
      var q=me.party[f.turn.h],list=[[duo('Atak','Attack'),'',function(){choose2('attack',1)},gold]]
      heroes[q.i].sk.forEach(function(s,n){var can=q.lv>=[1,3,6][n];list.push([can?s[lang]:duo('Poziom ','Level ')+[1,3,6][n],can?s[2]+' MP':'',can&&q.mp>=s[2]?function(){if('hit two stun magic'.indexOf(s[3])>=0)choose2(n,1);else if(s[3]=='heal')choose2(n,0);else act(n)}:null,can&&q.mp>=s[2]?mint:'#2a3346'])})
      list.push([duo('Mikstura','Potion'),'×'+me.potion,me.potion?function(){choose2('potion',0)}:null,me.potion?null:'#2a3346'],[duo('Eter','Ether'),'×'+me.ether,me.ether?function(){choose2('ether',0)}:null,me.ether?null:'#2a3346'],[duo('Ucieczka','Run'),'',f.boss||o.net?null:function(){act('run')},f.boss||o.net?'#2a3346':null])
      if(f.pick)list[7]=[duo('Cofnij','Back'),'',function(){f.pick=null},null]
      if(E)keyRows(list.map(function(b){return [b[0],b[2],b[3],b[1]||undefined]}),3,ly+54,boardEnd()-90)
      else list.forEach(function(b,i){slab(140+i%4*187,560+F(i/4)*56,180,50,b[0],b[2],b[3],b[1]||undefined)})
    }
    status(682+E)
    if(f.over)middle(220,520,function(){
      box(218,220,588,300,fade,26,'#8894bb');f.text.slice(0,6).forEach(function(s,i){txt(s,512,264+i*36,i?21:34,i?white:f.over==1?gold:red,'center',550)})
      slab(402,456,220,54,duo('Dalej','Next'),endFight,gold)
    })
  }
  function choose2(k,foe){
    var alive=fight.foes.map(function(v,i){return v.hp>0?i:-1}).filter(function(i){return i>=0})
    if(foe&&alive.length==1)return act(k,alive[0])
    if(!foe&&me.party.length==1)return act(k,0)
    fight.pick={k:k,foe:foe}
  }
  function drawTown(){
    var n=me.town,E=extra(),s=E*.4
    box(128,78,768,690+E,'#22314f')
    zone(128,78+s,1,128,78,function(){town(n,s)})
    status(682+E)
  }
  function town(n,s){
    box(128,78-s,768,132+s,['#6fb7d8','#7fa9c8','#bcd9ee','#efcf8a'][n]);for(var i=0;i<7;i++){var x=150+i*108;box(x,140,76,70,'#f4dfbd',3);c.fillStyle=['#c8503f','#8a5a9a','#4f7fae','#d9893a'][n];c.beginPath();c.moveTo(x-8,144);c.lineTo(x+38,104);c.lineTo(x+84,144);c.fill();box(x+28,172,20,38,'#7a4a2e',3)}
    txt(towns[n][lang],512,240,34,gold)
    lines(o.net?duo('Wspólne monety: kupcie lepszy ekwipunek i idźcie do następnej jaskini: ','Shared coins: buy better gear and go to the next cave: ')+caves[M.min(4,me.cleared)][lang]:duo('Zadanie: ','Task: ')+story[me.step][2][lang],512,276,720,18,'#dbe6f5')
    slab(140,338,240,62,duo('Nocleg','Inn'),function(){buy('inn')},mint,(8+n*12)+duo(' monet',' coins'))
    slab(392,338,240,62,duo('Mikstura','Potion')+' ('+me.potion+')',function(){buy('potion')},null,(15+n*8)+duo(' monet',' coins'))
    slab(644,338,240,62,duo('Eter','Ether')+' ('+me.ether+')',function(){buy('ether')},null,(25+n*10)+duo(' monet',' coins'))
    me.party.forEach(function(q,i){
      var x=140+i*250
      box(x,412,242,142,'#1a2740',12);txt(heroes[q.i].n[lang],x+121,430,18,gold)
      ;['wp','ar'].forEach(function(k,j){var lv=q[k]+1,can=lv<=M.min(4,n+1);slab(x+8,446+j*52,226,46,can?gear[j][lv][lang]:gear[j][q[k]][lang],can?function(){buy(k,i)}:null,can&&me.gold>=gearCost[lv]?mint:'#2a3a58',can?gearCost[lv]+duo(' monet',' coins'):duo('masz','yours'))})
    })
    if(o.net)return slab(262,576,500,84,duo('W drogę','Leave'),function(){order('go',{n:me.cleared})},gold)
    var here=hunts.map(function(h,k){return k}).filter(function(k){return hunts[k][0]==n}),open=here.filter(function(k){return !me.done['h'+k]})
    ;(open.length>1?open.slice(0,2):here.slice(-2)).forEach(function(k,row){
      var h=hunts[k],y=566+row*54,b=beasts[h[1]][0][lang],left=me.hunt[k]
      var s=b+': '+(left===undefined?h[2]:h[2]-left+' / '+h[2])
      slab(140,y,490,48,me.done['h'+k]?b+duo(' – wykonane',' – done'):left===undefined?duo('Polowanie: ','Hunt: ')+s:left>0?duo('W toku: ','In progress: ')+s:duo('Odbierz nagrodę: ','Claim the reward: ')+h[3],me.done['h'+k]||left>0?null:function(){if(left===undefined)me.hunt[k]=h[2];else{me.gold+=h[3];me.done['h'+k]=1;sound('win')}store()},left===0&&!me.done['h'+k]?gold:null)
    })
    slab(644,566,240,102,duo('W drogę','Leave'),function(){view='map';store()},gold)
  }
  function drawCave(){
    var v=me.cave,tint=['#4a3a2e','#3f4452','#5f86a8','#9a7a42','#4a2436'][v.n]
    var E=extra()
    box(128,78,768,690+E,'#0f1420')
    zone(128,78+E/2,1,128,78,function(){chamber(v,tint)})
    status(682+E)
  }
  function chamber(v,tint){
    for(var i=0;i<9;i++)dot(150+i*92,100+(i*37)%30,54,tint);for(i=0;i<9;i++)dot(140+i*94,690+(i*29)%30,58,tint)
    txt(caves[v.n][lang],512,212,38,gold);txt(duo('Komnata ','Chamber ')+M.min(v.room+1,v.rooms+1)+' / '+(v.rooms+1),512,258,22)
    for(i=0;i<=v.rooms;i++){var x=512+(i-v.rooms/2)*62;if(i)line(x-62,350,x,350,'#566480',5);dot(x,350,i==v.room?25:19,i<v.room?'#3b6b52':i==v.room?gold:'#33405a');txt(i==v.rooms?'♛':i<v.room?'✓':i==v.room?'!':'?',x,351,20,i==v.room?navy:white)}
    me.party.forEach(function(q,i){face(q.i,512+(i-(me.party.length-1)/2)*96,470,1.5)})
    slab(262,560,300,76,v.room>=v.rooms?duo('Walcz z bossem','Fight the boss'):duo('Dalej w głąb','Go deeper'),goRoom,gold)
    if(o.net)txt(duo('Porażki ','Defeats ')+me.losses+' / 3',672,598,24);else slab(582,560,180,76,duo('Wyjdź','Leave'),function(){me.cave=null;view='map';store()})
    slab(262,500-80,120,48,duo('Mikstura','Potion'),function(){if(o.net)order('drink',{});else drink()},me.potion?mint:null,'×'+me.potion)
  }
  o.draw=function(){
    o.info=duo('Monety  ','Coins  ')+me.gold
    if(o.net&&view=='done'){box(128,78,768,690+extra(),'#22314f');status(682+extra());return middle(220,540,function(){txt(me.won?duo('Zwycięstwo!','Victory!'):duo('Koniec wyprawy','The journey ends'),512,320,44,gold);txt(duo('Jaskinie: ','Caves: ')+me.cleared+' / 5',512,390,28)})}
    if(view=='talk'){
      drawMap()
      middle(250,540,function(){
        box(168,250,688,290,fade,26,'#8894bb');face(0,232,370,1.9)
        lines(talk||'',306,312,520,24,white,'left',33)
        slab(402,470,220,54,duo('Dalej','Next'),function(){o.probe().talk();store()},gold)
      })
    }else if(view=='fight'&&fight)drawFight()
    else if(view=='town')drawTown()
    else if(view=='cave')drawCave()
    else drawMap()
  }
}
