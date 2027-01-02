// A turn-based strategy on hexes: towns, research, armies and diplomacy. Against bots or for two.
games[95]=function(o){
  liveSaves()
  var W=13,H=11,S=31,lang=english()?1:0,me=bigLoad(95),view='new',sel=null,city=null,moves={},hits={},setup={bots:2,level:1},wait=0,pops=[],note='',pass=false
  // name, cost, attack, defence, health, steps, range, needed research
  var units={war:[['Wojownik','Warrior'],30,6,5,20,1,1,null],bow:[['Łucznik','Archer'],40,7,3,16,1,2,'bow'],rider:[['Jeździec','Rider'],55,8,4,20,3,1,'horse'],knight:[['Rycerz','Knight'],90,12,9,30,2,1,'iron'],cannon:[['Armata','Cannon'],110,16,3,20,1,2,'powder'],shield:[['Tarczownik','Shieldbearer'],45,5,11,26,1,1,'wall'],catapult:[['Katapulta','Catapult'],80,12,2,16,1,3,'school'],settler:[['Osadnicy','Settlers'],60,0,1,10,2,0,null]}
  var techs={farm:[['Rolnictwo','Farming'],18,null,['+1 monety w każdym mieście','+1 coin in every town']],bow:[['Łucznictwo','Archery'],20,null,['Łucznicy','Archers']],horse:[['Jeździectwo','Riding'],30,null,['Jeźdźcy','Riders']],writing:[['Pismo','Writing'],28,null,['+1 nauki w każdym mieście','+1 science in every town']],wall:[['Murarstwo','Masonry'],34,'farm',['Lepsza obrona, tarczownicy','Better defence, shieldbearers']],iron:[['Żelazo','Iron'],55,'bow',['Rycerze','Knights']],trade:[['Handel','Trade'],50,'writing',['Umowy dają 2 razy więcej','Pacts pay double']],school:[['Szkoły','Schools'],70,'writing',['+2 nauki, katapulty','+2 science, catapults']],powder:[['Proch','Gunpowder'],100,'iron',['Armaty','Cannons']],bank:[['Banki','Banks'],90,'trade',['+3 monety w każdym mieście','+3 coins in every town']]}
  var colors=['#ff6a5a','#4a9cff','#ffc53a','#b06ae0'],people=[['Czerwone Królestwo','Red Kingdom'],['Błękitny Ród','Blue House'],['Złote Plemię','Golden Tribe'],['Fioletowy Dwór','Violet Court']]
  if(o.net)people=o.net.names.map(function(s){return [s,s]})
  var townNames=[['Orlin','Eagleton'],['Brzeg','Shoreham'],['Warta','Watch'],['Lisów','Foxley'],['Kłos','Wheaton'],['Skała','Rockford'],['Jawor','Mapleton'],['Sosna','Pinehurst'],['Młyn','Milton'],['Most','Bridgend'],['Gaj','Groveton'],['Zorza','Dawnford']]
  function around(i){var x=i%W,y=F(i/W),s=y%2,out=[];[[1,0],[-1,0],[s?0:-1,-1],[s?1:0,-1],[s?0:-1,1],[s?1:0,1]].forEach(function(d){var u=x+d[0],v=y+d[1];if(u>=0&&v>=0&&u<W&&v<H)out.push(v*W+u)});return out}
  function cube(i){var y=F(i/W),q=i%W-(y-(y&1))/2;return [q,y,-q-y]}
  function far(a,b){a=cube(a);b=cube(b);return M.max(A(a[0]-b[0]),A(a[1]-b[1]),A(a[2]-b[2]))}
  // Land: 0 water, 1 plains, 2 forest, 3 hills, 4 mountains, 5 wheat, 6 gold
  function create(n,level,pair){
    var R1=dice(1+(o.net?o.net.seed%99999:rand(99999))),land,starts,guard=0
    do{
      land=seq(W*H,function(){var r=R1();return r<.09?4:r<.27?2:r<.4?3:r<.46?5:r<.5?6:1})
      for(var k=0;k<5;k++){var p=R1(W*H);land[p]=0;around(p).forEach(function(q){if(R1()<.55)land[q]=0})}
      starts=[2*W+2,(H-3)*W+W-3,2*W+W-3,(H-3)*W+2].slice(0,n)
      if(n==2)starts=[F(H/2)*W+1,F(H/2)*W+W-2]
      starts.forEach(function(s){land[s]=1;around(s).forEach(function(q,i){if(land[q]==0||land[q]==4)land[q]=i%3?1:5})})
      var seen={},list=[starts[0]];seen[starts[0]]=1
      for(var z=0;z<list.length;z++)around(list[z]).forEach(function(q){if(!seen[q]&&land[q]&&land[q]!=4){seen[q]=1;list.push(q)}})
    }while((!starts.every(function(s){return seen[s]})||list.length<85)&&guard++<200)
    var g={land:land,turn:1,who:0,n:n,level:level,pair:pair,players:seq(n,function(i){return {gold:40,sci:0,tech:{},aim:null,alive:1,bot:o.net?false:pair?i>1:i>0}}),towns:[],units:[],peace:{},pact:{},named:0,id:1,over:null}
    me=g
    starts.forEach(function(s,i){found(s,i);g.units.push(make('war',i,s))})
    for(var a=0;a<n;a++)for(var b=a+1;b<n;b++)g.peace[a+'-'+b]=pair&&a==0&&b==1?0:g.turn+6
    return g
  }
  function found(at,p){var c={at:at,p:p,hp:24,n:me.named++%townNames.length,size:1,food:0,used:0,cap:me.towns.every(function(t){return t.p!=p})?1:0};me.towns.push(c);if(me.land[at]==4)me.land[at]=3;return c}
  function make(k,p,at){return {k:k,p:p,at:at,hp:units[k][4],steps:0,hit:0,id:me.id++}}
  function store(){if(o.net)share();else bigSave(95,me)}
  // ---- Online: after every order the player sends the whole game except the land, which everybody makes from the same seed. ----
  function share(){
    if(o.net.over)return
    var s=JSON.parse(JSON.stringify(me))
    delete s.land
    o.net.done({s:s},me.over?o.net.side:me.who)
    closing()
  }
  function closing(){
    if(!me.over||o.net.over)return
    var win=me.over.win,all=me.players.map(function(q,i){return i==win?1e6:score(i)})
    o.net.places(all.map(function(v,i){return [1+all.filter(function(w){return w>v}).length,score(i)]}))
    say(win==o.net.side?duo('Zwycięstwo!','Victory!'):people[win][lang]+duo(' wygrywa.',' wins.'))
  }
  o.netTurn=function(){return me.over?null:me.who}
  o.netMove=function(d){
    var land=me.land,before=me
    me=d.s;me.land=land;sel=city=null;moves={};hits={}
    me.units.forEach(function(u){before.units.forEach(function(q){if(q.id==u.id&&q.hp>u.hp)pop(u.at,'-'+(q.hp-u.hp),'#ffb0a0')})})
    if(me.who==o.net.side&&!me.over&&before.who!=me.who){
      view='map';sound('point')
      for(var k in me.asks||{}){var i=me.asks[k];if(i!=me.who&&k.indexOf(key(i,me.who))>=0)say(people[i][lang]+(k.charAt(1)=='e'?duo(' proponuje pokój. Otwórz Dyplomację.',' offers peace. Open Diplomacy.'):duo(' proponuje umowę. Otwórz Dyplomację.',' offers a pact. Open Diplomacy.')))}
    }
    closing()
  }
  // Peace and pacts between people need both sides.
  function asked(kind,i){return o.net&&me.asks&&me.asks[kind+key(me.who,i)]===i}
  function ask(kind,i){
    var k=key(me.who,i),a=me.asks=me.asks||{}
    if(a[kind+k]===i){delete a[kind+k];if(kind=='peace')me.peace[k]=me.turn+10;else me.pact[k]=1;news(duo('Umowa zawarta!','Agreed!'))}
    else{a[kind+k]=me.who;say(duo('Propozycja wysłana.','Offer sent.'))}
    store()
  }
  function key(a,b){return M.min(a,b)+'-'+M.max(a,b)}
  function war(a,b){return a!=b&&!(me.peace[key(a,b)]>me.turn)}
  function unitAt(i){return me.units.filter(function(u){return u.at==i})[0]}
  function townAt(i){return me.towns.filter(function(t){return t.at==i})[0]}
  function has(p,t){return me.players[p].tech[t]}
  function income(p){
    var g=0,s=0,l=me.players[p]
    me.towns.forEach(function(t){
      if(t.p!=p)return
      g+=3+t.size+(t.cap?2:0)+(l.tech.farm?1:0)+(l.tech.bank?3:0);s+=1+F(t.size/2)+(l.tech.writing?1:0)+(l.tech.school?2:0)
      around(t.at).forEach(function(q){if(me.land[q]==6)g+=2;if(me.land[q]==3)g+=.5;if(me.land[q]==2)s+=.34})
    })
    for(var i=0;i<me.n;i++)if(i!=p&&me.pact[key(i,p)]&&!war(i,p)&&me.players[i].alive)g+=l.tech.trade?4:2
    g-=me.units.filter(function(u){return u.p==p}).length*.5
    return [M.round(g),M.round(s)]
  }
  function cost(i){var v=me.land[i];return v==2||v==3?2:1}
  // Fields that a unit can reach this turn.
  function reach(u){
    var best={},list=[[u.at,0]],max=units[u.k][5]-u.steps
    best[u.at]=0
    if(max<=0)return {}
    for(var n=0;n<list.length;n++){
      var q=list[n]
      if(q[1]>=max)continue
      around(q[0]).forEach(function(p){
        var v=me.land[p],other=unitAt(p),t=townAt(p)
        if(!v||v==4||other||t&&t.p!=u.p)return
        var d=q[1]+(max==1?1:cost(p))
        if(d>max&&!(q[1]==0))return
        if(best[p]===undefined||d<best[p]){best[p]=M.min(d,max);list.push([p,best[p]])}
      })
    }
    delete best[u.at]
    return best
  }
  function prey(u){
    var out={},r=units[u.k][6]
    if(u.hit||!r)return out
    me.units.forEach(function(q){if(q.p!=u.p&&war(u.p,q.p)&&far(u.at,q.at)<=r)out[q.at]=1})
    me.towns.forEach(function(t){if(t.p!=u.p&&war(u.p,t.p)&&far(u.at,t.at)<=r)out[t.at]=1})
    return out
  }
  function guard(u){var v=me.land[u.at],t=townAt(u.at);return units[u.k][3]*(t?1.5:v==2||v==3?1.25:1)}
  function pop(at,s,k){pops.push({at:at,s:s,k:k,t:26})}
  function strike(u,at){
    var q=unitAt(at),t=townAt(at),a=units[u.k][2]*(.6+u.hp/units[u.k][4]*.4),ranged=units[u.k][6]>1
    u.hit=1;u.steps=9
    sound('jump')
    if(q){
      var d=M.max(2,R(a*a/(a+guard(q))*1.55+rand(3)-1))
      q.hp-=d;pop(at,'-'+d,'#ffb0a0')
      if(q.hp>0&&!ranged&&far(u.at,at)<2){var b=units[q.k][2]*.75*(.6+q.hp/units[q.k][4]*.4),e=M.max(1,R(b*b/(b+units[u.k][3])*1.3));u.hp-=e;pop(u.at,'-'+e,'#ffb0a0')}
      if(q.hp<=0){me.units.splice(me.units.indexOf(q),1);if(!ranged&&!t&&u.hp>0)u.at=at}
      if(u.hp<=0)me.units.splice(me.units.indexOf(u),1)
      if(q.hp>0||t&&q.hp<=0&&ranged)return
    }
    if(t&&!unitAt(at)){
      var w=has(t.p,'wall')?1.6:1
      if(!q){d=M.max(2,R((u.k=='cannon'?a*1.5:a)/w+rand(3)-1));t.hp-=d;pop(at,'-'+d,'#ffb0a0');if(!ranged&&t.hp>0){e=M.max(1,R(4*w-units[u.k][3]*.2));u.hp-=e;pop(u.at,'-'+e,'#ffb0a0');if(u.hp<=0){me.units.splice(me.units.indexOf(u),1);return}}}
      if(t.hp<=0){
        if(ranged){t.hp=1;return}
        var old=t.p
        t.p=u.p;t.hp=10;t.size=M.max(1,t.size-1);t.used=1;u.at=at;t.cap=0
        sound('win')
        news(townNames[t.n][lang]+duo(' zdobyte przez: ',' taken by: ')+people[u.p][lang])
        if(!me.towns.some(function(q){return q.p==old})){me.players[old].alive=0;me.units=me.units.filter(function(q){return q.p!=old});news(people[old][lang]+duo(' odpada z gry.',' is out of the game.'))}
      }
    }
    finish()
  }
  function news(s){note=s;say(s)}
  function score(p){return me.towns.reduce(function(s,t){return s+(t.p==p?10+t.size*4:0)},0)+Object.keys(me.players[p].tech).length*5+me.units.filter(function(u){return u.p==p}).length*2}
  function finish(){
    if(me.over)return
    var live=me.players.map(function(q,i){return q.alive?i:-1}).filter(function(i){return i>=0}),humans=live.filter(function(i){return !me.players[i].bot})
    if(live.length==1)me.over={win:live[0]}
    else if(!humans.length)me.over={win:live[0]}
    else if(me.turn>60){var best=live.sort(function(a,b){return score(b)-score(a)})[0];me.over={win:best,time:1}}
    if(me.over){sound((o.net?me.over.win!=o.net.side:me.players[me.over.win].bot)?'lose':'win');store()}
  }
  function begin(p){
    var l=me.players[p],v=income(p)
    l.gold+=v[0];if(l.gold<0)l.gold=0
    if(l.aim){l.sci+=v[1];if(l.sci>=techs[l.aim][1]){l.sci-=techs[l.aim][1];l.tech[l.aim]=1;if(!l.bot)news(duo('Odkrycie: ','Discovered: ')+techs[l.aim][0][lang]);l.aim=null}}else l.sci=M.min(l.sci+v[1],20)
    me.units.forEach(function(u){if(u.p!=p)return;if(!u.hit&&!u.steps)u.hp=M.min(units[u.k][4],u.hp+(townAt(u.at)?6:3));u.steps=0;u.hit=0})
    me.towns.forEach(function(t){if(t.p!=p)return;t.used=0;t.hp=M.min(24+t.size*3,t.hp+3);t.food+=2+around(t.at).filter(function(q){return me.land[q]==5}).length*2;if(t.food>=12+t.size*9&&t.size<6){t.food=0;t.size++}})
  }
  function nextPlayer(){
    sel=null;city=null;moves={};hits={}
    do{me.who++;if(me.who>=me.n){me.who=0;me.turn++}}while(!me.players[me.who].alive)
    // The kingdom of a player who has left is ruled by a bot, moved by the one who ends the turn.
    if(o.net&&!o.net.stays(me.who))me.players[me.who].bot=true
    finish()
    if(me.over)return
    begin(me.who)
    if(o.net&&me.players[me.who].bot){botTurn();finish();if(!me.over)nextPlayer();return}
    if(me.players[me.who].bot)wait=14
    else{if(me.pair)pass=true;store()}
  }
  function canBuy(t,k){var q=units[k],l=me.players[t.p];return !t.used&&l.gold>=q[1]&&(!q[7]||l.tech[q[7]])&&!unitAt(t.at)}
  function buy(t,k){if(!canBuy(t,k))return false;me.players[t.p].gold-=units[k][1];t.used=1;var u=make(k,t.p,t.at);u.steps=9;u.hit=1;me.units.push(u);sound('tap');return true}
  function goodSpot(i){return me.land[i]&&me.land[i]!=4&&me.towns.every(function(t){return far(t.at,i)>=3})}
  function settle(u){if(!goodSpot(u.at))return false;me.units.splice(me.units.indexOf(u),1);found(u.at,u.p);sound('win');return true}
  function pathStep(u,goal){
    // The first field on the way, as far as this unit can go now.
    var from={},list=[u.at];from[u.at]=-1
    for(var n=0;n<list.length&&from[goal]===undefined;n++)around(list[n]).forEach(function(q){var v=me.land[q],z=unitAt(q);if(from[q]!==undefined||!v||v==4)return;if(q!=goal&&(z&&z.p!=u.p||townAt(q)&&townAt(q).p!=u.p))return;from[q]=list[n];list.push(q)})
    if(from[goal]===undefined)return null
    var way=[goal];while(from[way[0]]!=-1)way.unshift(from[way[0]])
    return way
  }
  function botTurn(){
    var p=me.who,l=me.players[p],mine=me.towns.filter(function(t){return t.p==p}),enemies=seq(me.n,function(i){return i}).filter(function(i){return i!=p&&me.players[i].alive})
    if(!l.aim){var left=['farm','bow','writing','horse','iron','wall','trade','school','powder','bank'].filter(function(t){return !l.tech[t]&&(!techs[t][2]||l.tech[techs[t][2]])});if(left.length)l.aim=left[rand(M.min(2,left.length))]}
    // War is declared on the weakest neighbour when the army is big enough.
    var army=me.units.filter(function(u){return u.p==p&&u.k!='settler'}),foes=enemies.filter(function(i){return war(p,i)})
    var threat=function(t){return me.units.some(function(u){return war(p,u.p)&&far(u.at,t.at)<4})}
    me.units.filter(function(u){return u.p==p}).forEach(function(u){
      if(me.units.indexOf(u)<0||me.over)return
      if(u.k=='settler'){
        if(goodSpot(u.at)&&(u.age||0)>1)return settle(u)
        u.age=(u.age||0)+1
        var best=null,bv=-99
        me.land.forEach(function(v,i){if(!goodSpot(i)||unitAt(i)&&unitAt(i)!==u)return;var d=far(i,u.at);if(d>6)return;var s=around(i).reduce(function(s,q){return s+[-.5,.6,.6,.8,-.5,2,2][me.land[q]]},0)-d*.9;if(s>bv){bv=s;best=i}})
        if(best===null)return
        if(best==u.at)return settle(u)
        walkTo(u,best)
        if(u.at==best)settle(u)
        return
      }
      attackBest(u)
      if(u.hit||me.units.indexOf(u)<0)return
      // Guards stay at home when the town is in danger.
      var home=mine.filter(threat)[0],goal=null,near=99
      foes.forEach(function(f){me.towns.forEach(function(t){if(t.p==f){var d=far(u.at,t.at);if(d<near){near=d;goal=t.at}}})})
      if(home&&far(u.at,home.at)<4){var z=me.units.filter(function(q){return war(p,q.p)&&far(q.at,home.at)<4})[0];if(z)goal=z.at}
      if(goal!==null&&(army.length>2+rand(2)||home||near<4))walkTo(u,goal)
      else if(mine[0]&&far(u.at,mine[0].at)>3)walkTo(u,mine[rand(mine.length)].at)
      attackBest(u)
    })
    // Nobody can be trained while a unit stands in the town.
    mine.forEach(function(t){var u=unitAt(t.at);if(!u||u.hit||threat(t))return;var can=Object.keys(reach(u));if(can.length){var to=+can[rand(can.length)];u.steps+=1;u.at=to}})
    mine.forEach(function(t){
      var spots=mine.length<3+me.level&&me.turn<40&&!me.units.some(function(u){return u.p==p&&u.k=='settler'})&&army.length>0&&!threat(t)
      if(spots&&me.land.some(function(v,i){return goodSpot(i)&&far(i,t.at)<6})){if(canBuy(t,'settler'))buy(t,'settler');return}
      var list=['cannon','knight','rider','bow','war'].filter(function(k){return canBuy(t,k)})
      if(list.length&&(army.length<2+me.turn/7+me.level*1.5||threat(t)))buy(t,list[rand(M.min(2,list.length))])
    })
    enemies.forEach(function(i){
      if(!war(p,i)){
        if(me.peace[key(p,i)]>900)return
        if(!me.pact[key(p,i)]&&me.players[i].bot&&rand(8)==0)me.pact[key(p,i)]=1
      }else if(me.players[i].bot&&rand(14+me.level*10)==0)me.peace[key(p,i)]=me.turn+8
    })
  }
  function attackBest(u){
    var list=Object.keys(prey(u)).map(Number),best=null,bv=-99
    list.forEach(function(at){
      var q=unitAt(at),t=townAt(at),a=units[u.k][2],s
      if(q){s=(a*a/(a+guard(q))*1.55>=q.hp?12:3)-(units[u.k][6]>1?0:units[q.k][2]*.35)+(u.hp<8&&units[u.k][6]<2?-8:0)}else s=6-(u.hp<9&&units[u.k][6]<2?9:0)+(t.hp<12?6:0)
      if(s>bv){bv=s;best=at}
    })
    if(best!==null&&bv>-(me.level))strike(u,best)
  }
  function walkTo(u,goal){
    var way=pathStep(u,goal),can=reach(u)
    if(!way)return
    for(var n=way.length-1;n>0;n--)if(can[way[n]]!==undefined){u.steps+=can[way[n]];u.at=way[n];return}
  }
  function mark(u){sel=u;city=null;moves=reach(u);hits=prey(u)}
  o.probe=function(){return {me:me,view:view,create:function(n,l,p){create(n,l,p);view='map';pass=false;store()},end:nextPlayer,bot:botTurn,units:units,reach:reach,prey:prey,strike:strike,buy:buy,settle:settle,techs:techs,income:income,finish:finish,mark:mark,walk:walkTo,best:attackBest,show:function(v){view=v}}}
  if(o.net){create(o.net.count,1,false);view='map'}
  else if(me&&!me.over)view='map'
  else me=null
  o.menu=function(){view=view=='new'&&me?'map':'new';sel=city=null}
  o.hint=function(){say(view!='map'?'Wybierz liczbę rywali i zacznij.':sel?'Zielone pola: ruch. Czerwone: atak. Las i wzgórza dają lepszą obronę.':'Zbuduj osadników, załóż drugie miasto, a potem wybierz badania.')}
  o.step=function(){
    if(pops.length){pops=pops.filter(function(q){return --q.t>0});dirty=true}
    if(o.net){
      if(!me.over&&!o.net.queued()&&!o.net.stays(me.who)&&o.net.turnNow()===o.net.side){me.players[me.who].bot=true;botTurn();finish();if(!me.over)nextPlayer();dirty=true}
      return
    }
    if(view=='map'&&me&&!me.over&&me.players[me.who].bot&&!--wait){botTurn();finish();if(!me.over)nextPlayer();dirty=true}
  }
  // On an upright phone the map is turned, so its long side fills the screen.
  function px(i){var y=F(i/W),a=(i%W+(y%2)*.5)*53.6,b=y*46.4;return full()?[176+b,122+a]:[176+a,122+b]}
  function spread(){return mapZone(140,84,536,746,300)}
  o.input=function(t,x,y){
    if(t||view!='map'||!me||me.over||pass||me.players[me.who].bot)return
    if(full()){var z=spread();if(y>z.end)return;var f=unzone(z,x,y);x=f[0];y=f[1]}else if(y>612)return
    var best=null,bd=31
    me.land.forEach(function(v,i){var p=px(i),d=dist(p[0]-x,p[1]-y);if(d<bd){bd=d;best=i}})
    if(best===null)return
    var u=unitAt(best),w=townAt(best)
    if(sel){
      if(hits[best]){var s=sel;strike(s,best);if(me.units.indexOf(s)>=0)mark(s);else sel=null;store();return}
      if(moves[best]!==undefined){sel.steps+=moves[best];sel.at=best;sound('tap');mark(sel);store();return}
    }
    if(u&&u.p==me.who&&sel!==u)return mark(u)
    sel=null;moves={};hits={}
    city=w&&w.p==me.who?w:null
    if(u&&u.p!=me.who)say(people[u.p][lang]+': '+units[u.k][0][lang]+', '+u.hp+' / '+units[u.k][4])
    else if(w&&w.p!=me.who)say(people[w.p][lang]+': '+townNames[w.n][lang])
  }
  function hex(x,y,r,k,edge){c.beginPath();for(var i=0;i<6;i++){var a=(full()?0:PI/6)+i*PI/3;c.lineTo(x+cos(a)*r,y+sin(a)*r)}c.closePath();c.fillStyle=k;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=3;c.stroke()}}
  function figure(u,x,y){
    var k=colors[u.p]
    dot(x,y+10,15,'rgba(0,0,0,.25)');dot(x,y,15,u.steps||u.hit?'#8a93a5':white);dot(x,y,12.5,k)
    c.save();c.translate(x,y)
    if(u.k=='war'){line(-5,6,6,-7,white,4);line(-7,1,-1,7,white,3)}
    if(u.k=='bow'){c.strokeStyle=white;c.lineWidth=3;c.beginPath();c.arc(-3,0,8,-1.2,1.2);c.stroke();line(-7,0,8,0,white,2)}
    if(u.k=='rider'){box(-7,-2,12,7,white,3);line(4,-2,7,-8,white,4);line(-5,4,-5,9,white,2);line(3,4,3,9,white,2)}
    if(u.k=='knight'){c.fillStyle=white;c.beginPath();c.moveTo(-7,-7);c.lineTo(7,-7);c.lineTo(6,3);c.lineTo(0,9);c.lineTo(-6,3);c.fill()}
    if(u.k=='cannon'){line(-4,2,8,-5,white,6);dot(-3,5,4,navy)}
    if(u.k=='shield'){c.fillStyle=white;c.beginPath();c.arc(0,0,8,0,TA);c.fill();dot(0,0,3.5,k)}
    if(u.k=='catapult'){line(-8,6,8,6,white,4);line(-4,5,6,-7,white,3);dot(6,-7,3.5,gold)}
    if(u.k=='settler'){c.fillStyle=white;c.beginPath();c.moveTo(-9,6);c.lineTo(0,-8);c.lineTo(9,6);c.fill()}
    c.restore()
    meter(x-14,y+15,28,5,u.hp/units[u.k][4],u.hp<units[u.k][4]*.4?red:'#5fe08a')
  }
  o.draw=function(){
    var end=boardEnd()
    box(128,78,768,end-74,'#16233a')
    if(view=='new'||!me)return middle(110,730,setupView)
    var p=me.who,l=me.players[p]
    o.info=duo('Tura ','Turn ')+me.turn+' / 60    '+people[p][lang]
    if(full()){var z=spread();zone(z.x,z.y,z.k,z.sx,z.sy,map);status(z.end+8)}else{map();status(616)}
    if(me.over)return middle(220,520,ending)
    if(l.bot||o.net&&p!=o.net.side)return txt(duo('Ruch: ','Moving: ')+people[p][lang]+'…',512,full()?end-110:706,26)
    if(pass)return middle(250,480,handOver)
    if(view=='tech')return middle(92,672,research)
    if(view=='talk')return middle(92,582,talk)
    orders(full()?z.end+66:0,end)
  }
  function setupView(){
      o.info=duo('Nowa gra','New game')
      txt(duo('Królestwa','Kingdoms'),512,140,42,gold);lines(duo('Zakładaj miasta, badaj, handluj i walcz. Wygrywa ten, kto zdobędzie wszystkie miasta rywali albo ma najwięcej punktów po 60 turach.','Found towns, research, trade and fight. Win by taking every rival town or by having the most points after 60 turns.'),512,196,680,21,white)
      txt(duo('Rywale','Rivals'),512,318,22,mint);[1,2,3].forEach(function(n,i){slab(262+i*170,338,160,60,n+'',function(){setup.bots=n},setup.bots==n?gold:null)})
      txt(duo('Siła botów','Bot strength'),512,430,22,mint);[duo('Łatwa','Easy'),duo('Normalna','Normal'),duo('Trudna','Hard')].forEach(function(s,i){slab(262+i*170,450,160,60,s,function(){setup.level=i},setup.level==i?gold:null)})
      slab(222,560,280,80,duo('Graj z botami','Play against bots'),function(){create(setup.bots+1,setup.level,false);view='map';pass=false;store()},mint)
      slab(522,560,280,80,duo('2 osoby','2 players'),function(){create(M.min(4,setup.bots==1?2:setup.bots+1),setup.level,true);view='map';pass=false;store()},mint,setup.bots>1?duo('i boty: ','and bots: ')+(setup.bots-1):duo('na jednym urządzeniu','on one device'))
      if(me)slab(402,664,220,58,duo('Wróć do gry','Back to game'),function(){view='map'},gold)
  }
  function map(){
    me.land.forEach(function(t,i){
      var q=px(i),x=q[0],y=q[1],own=null
      me.towns.forEach(function(w){if(far(w.at,i)<2)own=w.p})
      hex(x,y,S-1,['#2f74b8','#8cc46a','#5fa854','#b9b06a','#8a8f99','#d8cf6a','#9cbf6a'][t])
      if(own!==null){c.globalAlpha=.24;hex(x,y,S-1,colors[own]);c.globalAlpha=1}
      if(t==2){dot(x-9,y+2,8,'#2f7a3c');dot(x+3,y-5,9,'#37884a');dot(x+12,y+5,7,'#2f7a3c')}
      if(t==3){c.fillStyle='#98904e';c.beginPath();c.arc(x-7,y+10,12,PI,TA);c.arc(x+9,y+10,10,PI,TA);c.fill()}
      if(t==4){c.fillStyle='#5f646e';c.beginPath();c.moveTo(x-20,y+14);c.lineTo(x-2,y-18);c.lineTo(x+20,y+14);c.fill();c.fillStyle=white;c.beginPath();c.moveTo(x-8,y-7);c.lineTo(x-2,y-18);c.lineTo(x+6,y-7);c.fill()}
      if(t==5)for(var n=0;n<4;n++)line(x-12+n*8,y+10,x-9+n*8,y-7,'#a8862a',3)
      if(t==6){dot(x-5,y+2,6,gold);dot(x+7,y+5,5,gold);dot(x+3,y-7,4,gold)}
      if(moves[i]!==undefined&&sel)dot(x,y,8,mint)
      if(hits[i]&&sel){c.strokeStyle=red;c.lineWidth=4;c.beginPath();c.arc(x,y,23,0,TA);c.stroke()}
    })
    me.towns.forEach(function(t){
      var q=px(t.at),x=q[0],y=q[1]
      if(city===t)hex(x,y,S-2,'rgba(255,207,80,.35)',gold)
      seq(M.min(4,1+t.size),function(n){box(x-18+n*9,y-8-(n%2)*6,10,15+(n%2)*6,'#f4dfbd',1);c.fillStyle=colors[t.p];c.beginPath();c.moveTo(x-20+n*9,y-7-(n%2)*6);c.lineTo(x-13+n*9,y-16-(n%2)*6);c.lineTo(x-6+n*9,y-7-(n%2)*6);c.fill()})
      if(t.cap)txt('★',x+19,y-16,16,gold)
      box(x-25,y+12,50,15,'rgba(10,18,34,.8)',5);txt(townNames[t.n][lang],x,y+20,11,white,'center',47);meter(x-20,y+27,40,4,t.hp/(24+t.size*3),mint)
    })
    me.units.forEach(function(u){var q=px(u.at),t=townAt(u.at);if(u===sel)hex(q[0],q[1],S-2,'rgba(255,255,255,.25)',white);figure(u,q[0]+(t?15:0),q[1]-(t?10:0))})
    pops.forEach(function(q){var z=px(q.at);txt(q.s,z[0],z[1]-20-(26-q.t),24,q.k)})
  }
  function status(y){
    var p=o.net?o.net.side:me.who,l=me.players[p],v=income(p),big=full(),s=big?24:20
    box(132,y,760,big?54:146,'#1a2740',12)
    y+=big?27:24
    dot(156,y,13,colors[p]);txt(duo('Monety ','Coins ')+l.gold+' (+'+v[0]+')',178,y+1,s,gold,'left',185);txt(duo('Nauka +','Science +')+v[1],370,y+1,s,'#8fc4ff','left',125)
    txt(l.aim?techs[l.aim][0][lang]+' '+l.sci+' / '+techs[l.aim][1]:duo('Wybierz badania!','Choose research!'),500,y+1,big?22:18,l.aim?white:red,'left',big?380:230)
  }
  function ending(){
      box(208,220,608,300,fade,26,'#8894bb')
      var win=me.over.win;txt((o.net?win!=o.net.side:me.players[win].bot)?duo('Przegrana','Defeat'):duo('Zwycięstwo!','Victory!'),512,276,44,colors[win]);txt(people[win][lang]+(me.over.time?duo(' ma najwięcej punktów: ',' has the most points: ')+score(win):duo(' rządzi krainą.',' rules the land.')),512,336,23,white,'center',570)
      if(!o.net)slab(372,420,280,66,duo('Nowa gra','New game'),function(){me=null;bigSave(95,null);view='new'},gold)
  }
  function handOver(){var p=me.who;box(208,250,608,230,fade,26,colors[p]);txt(duo('Podaj urządzenie','Pass the device'),512,304,30);txt(people[p][lang],512,350,26,colors[p]);slab(402,396,220,60,duo('Gotowe','Ready'),function(){pass=false},gold)}
  function research(){
      var l=me.players[me.who]
      box(148,92,728,580,fade,24,'#8894bb');txt(duo('Badania','Research'),512,126,30,gold)
      Object.keys(techs).forEach(function(k,i){var q=techs[k],done=l.tech[k],can=!q[2]||l.tech[q[2]];slab(168+i%2*348,152+F(i/2)*86,340,78,q[0][lang]+(done?'  ✓':'  ('+q[1]+')'),done||!can?null:function(){l.aim=k;view='map';store()},done?'#2f6a4a':l.aim==k?gold:can?null:'#232c3e',can||done?q[3][lang]:duo('najpierw: ','first: ')+techs[q[2]][0][lang])})
      slab(402,596,220,58,duo('Zamknij','Close'),function(){view='map'},gold)
  }
  function talk(){
      var p=me.who,l=me.players[p]
      box(148,92,728,490,fade,24,'#8894bb');txt(duo('Dyplomacja','Diplomacy'),512,126,30,gold)
      var row=0
      me.players.forEach(function(q,i){
        if(i==p||!q.alive)return
        var y=154+row++*118,k=key(p,i),w=war(p,i)
        box(168,y,688,108,'#22314f',12);dot(192,y+30,13,colors[i]);txt(people[i][lang],214,y+30,22,white,'left',260);txt((w?duo('Wojna','War'):duo('Pokój','Peace')+(me.peace[k]<900?duo(' do tury ',' until turn ')+me.peace[k]:''))+(me.pact[k]&&!w?duo(', umowa handlowa',', trade pact'):'')+duo('   punkty ','   points ')+score(i),214,y+66,17,w?red:mint,'left',300)
        if(w)slab(530,y+12,310,40,asked('peace',i)?duo('Przyjmij pokój','Accept peace'):duo('Poproś o pokój (30 monet)','Ask for peace (30 coins)').slice(0,o.net&&!q.bot?-11:99),function(){if(o.net&&!q.bot)return ask('peace',i);if(l.gold<30)return say('Za mało monet.');if(q.bot&&score(i)>score(p)*1.5&&rand(3))return say('Odmawiają. Spróbuj później.');l.gold-=30;q.gold+=30;me.peace[k]=me.turn+10;news('Zawarto pokój na 10 tur.');store()})
        else{
          if(!me.pact[k])slab(530,y+12,310,40,asked('pact',i)?duo('Przyjmij umowę','Accept the pact'):duo('Umowa handlowa (20 monet)','Trade pact (20 coins)').slice(0,o.net&&!q.bot?-11:99),function(){if(o.net&&!q.bot)return ask('pact',i);if(l.gold<20)return say('Za mało monet.');l.gold-=20;me.pact[k]=1;news('Umowa daje obu stronom monety co turę.');store()},mint)
          slab(530,y+58,310,40,duo('Wypowiedz wojnę','Declare war'),function(){me.peace[k]=0;me.pact[k]=0;news('Wojna! Bądź gotowy na atak.');store()},red)
        }
      })
      slab(402,514,220,54,duo('Zamknij','Close'),function(){view='map'},gold)
  }
  function orders(top,end){
    var p=me.who,l=me.players[p],big=top>0,y=big?top:664,h=big?M.min(104,(end-top)/2-8):88
    if(city&&me.towns.indexOf(city)>=0){
      Object.keys(units).forEach(function(k,i){var q=units[k],open=!q[7]||l.tech[q[7]];slab(big?132+i%4*190:138+i*75.5,big?y+F(i/4)*(h*.66+6):664,big?184:72,big?h*.66:88,open?q[0][lang]:'?',function(){if(!open)return say(duo('Najpierw odkryj: ','Discover first: ')+techs[q[7]][0][lang]);if(unitAt(city.at))return say('Najpierw przesuń jednostkę z miasta.');if(city.used)return say('To miasto już coś zbudowało w tej turze.');if(!buy(city,k))return say('Za mało monet.');store()},canBuy(city,k)?mint:null,open?q[1]+'':duo('badania','research'))})
    }else{
      slab(big?132:140,y,big?250:140,h,duo('Badania','Research'),function(){view='tech'},l.aim?null:gold)
      slab(big?388:286,y,big?250:140,h,duo('Dyplomacja','Diplomacy'),function(){view='talk'})
      if(sel&&me.units.indexOf(sel)>=0){
        var q=units[sel.k]
        var tx=big?400:586,ty=big?y+h+32:682
        txt(q[0][lang]+'  ❤ '+sel.hp+' / '+q[4],tx,ty,big?26:19,white,'center',big?520:300);txt(duo('atak ','attack ')+q[2]+duo('   obrona ','   defence ')+q[3]+duo('   ruch ','   moves ')+M.max(0,q[5]-sel.steps),tx,ty+(big?34:30),big?22:17,'#afc3dc')
        if(sel.k=='settler')slab(big?644:482,big?y+h+8:726,big?248:210,big?h:34,duo('Załóż miasto','Found a town'),function(){var u=sel;if(!settle(u))return say('Za blisko innego miasta. Potrzeba 3 pól odstępu.');sel=null;moves={};store()},goodSpot(sel.at)?mint:null)
      }else txt(duo('Dotknij miasta albo jednostki.','Tap a town or a unit.'),big?512:586,big?y+h+46:706,big?24:18,white,'center',big?740:290)
    }
    if(big&&city&&me.towns.indexOf(city)>=0)slab(132,y+2*(h*.66+6),760,M.min(64,end-y-2*(h*.66+6)),duo('Koniec tury','End turn'),function(){nextPlayer()},gold)
    else slab(big?644:744,y,big?248:140,h,duo('Koniec tury','End turn'),function(){nextPlayer()},gold)
  }
}
