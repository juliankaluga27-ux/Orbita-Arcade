// A city builder: zones, roads, power and water, services, taxes, mood and disasters.
games[93]=function(o){
  var W=20,H=14,T=38,X0=132,Y0=86,lang=english()?1:0,me,tool='look',speed=1,drag=null,info=null,page=0,net=null,flash={}
  // name, cost, upkeep, colour, population that unlocks it
  var kinds={
    road:[['Droga','Road'],10,.1,'#59647a',0],home:[['Domy','Homes'],30,0,'#4fae6b',0],shop:[['Sklepy','Shops'],40,0,'#4a8fd8',0],work:[['Przemysł','Industry'],50,0,'#d99a3a',0],
    coal:[['Elektrownia','Power plant'],350,12,'#6a6f7c',0],water:[['Wieża wodna','Water tower'],180,5,'#4fc0e0',0],park:[['Park','Park'],70,2,'#2f9a4f',0],fire:[['Straż pożarna','Fire station'],260,9,'#e0503c',40],
    school:[['Szkoła','School'],320,11,'#c06ad0',80],wind:[['Wiatraki','Wind farm'],520,6,'#e4ecf5',150],clinic:[['Szpital','Hospital'],600,16,'#f4f4f8',220],police:[['Policja','Police'],480,13,'#3a5ab8',300],stadium:[['Stadion','Stadium'],1600,30,'#8ad06a',600],solar:[['Słoneczna','Solar farm'],820,5,'#2f5f9a',180],library:[['Biblioteka','Library'],430,9,'#b0784a',120],zoo:[['Zoo','Zoo'],1100,18,'#7ab04a',400],airport:[['Lotnisko','Airport'],3200,40,'#9fb0c8',900],tower:[['Wieża Orbity','Orbita Tower'],6000,60,'#ffd24a',1200]}
  var order=['road','home','shop','work','coal','water','park','fire','school','wind','clinic','police','stadium','tower','library','solar','zoo','airport']
  var goals=[[20,300],[60,400],[150,700],[300,1200],[600,2500],[1200,5000],[2000,8000]]
  function fresh(){
    var R1=dice(1+rand(9999)),land=seq(W*H,function(){return 0}),x=R1(8)+4
    // A river from the top to the bottom, and some woods.
    for(var y=0;y<H;y++){land[y*W+x]=1;if(x+1<W)land[y*W+x+1]=1;x=limit(x+R1(3)-1,1,W-3)}
    for(var i=0;i<26;i++){var q=R1(W*H);if(!land[q])land[q]=2}
    return {land:land,b:{},cash:2500,tax:9,month:0,pop:0,mood:60,goal:0,log:'',best:0}
  }
  liveSaves()
  me=bigLoad(93)||fresh()
  // Online: everybody builds on the same map, and the first one to reach the goal wins.
  function report(now,goal){
    live.mine={p:limit(now/goal*100,0,100)}
    o.net.live({p:R(live.mine.p)})
    if(now>=goal)o.net.finish(tick)
  }
  function store(){bigSave(93,me)}
  function near(i){var x=i%W,y=F(i/W),out=[];if(x)out.push(i-1);if(x<W-1)out.push(i+1);if(y)out.push(i-W);if(y<H-1)out.push(i+W);return out}
  function within(i,r,k){var x=i%W,y=F(i/W);for(var q in me.b)if(me.b[q].k==k&&!me.b[q].fire&&dist(q%W-x,F(q/W)-y)<=r&&me.b[q].on!==0)return true;return false}
  // Roads join buildings into networks that share power, water and jobs.
  function connect(){
    var id={},n=0,nets=[]
    Object.keys(me.b).forEach(function(q){
      if(me.b[q].k!='road'||id[q]!==undefined)return
      var list=[+q];id[q]=n
      for(var i=0;i<list.length;i++)near(list[i]).forEach(function(p){if(me.b[p]&&me.b[p].k=='road'&&id[p]===undefined){id[p]=n;list.push(p)}})
      nets.push({power:0,use:0,water:0,drink:0,jobs:0,people:0,goods:0});n++
    })
    Object.keys(me.b).forEach(function(q){
      var b=me.b[q]
      if(b.k=='road')return
      b.net=-1
      near(+q).forEach(function(p){if(id[p]!==undefined&&b.net<0)b.net=id[p]})
      if(b.net<0||b.fire)return
      var v=nets[b.net],l=b.lv||0
      if(b.k=='coal')v.power+=90;if(b.k=='wind')v.power+=70;if(b.k=='solar')v.power+=110;if(b.k=='water')v.water+=80
      if(b.k=='home'){v.people+=homes[l];v.use+=l;v.drink+=l}
      if(b.k=='shop'){v.jobs+=[0,4,9,18][l];v.goods+=[0,8,18,36][l];v.use+=l;v.drink+=l*.5}
      if(b.k=='work'){v.jobs+=[0,8,18,34][l];v.use+=l*2;v.drink+=l}
      if(['school','clinic','police','fire','stadium','tower','library','zoo','airport'].indexOf(b.k)>=0){v.use+=3;v.drink+=2;v.jobs+=5}
    })
    nets.forEach(function(v){v.lit=v.power>=v.use&&v.power>0;v.wet=v.water>=v.drink&&v.water>0})
    net=nets
    Object.keys(me.b).forEach(function(q){var b=me.b[q];if(b.k!='road')b.on=b.net>=0&&(nets[b.net].lit||b.k=='coal'||b.k=='wind'||b.k=='solar'||b.k=='park')?1:0})
  }
  var homes=[0,4,12,30]
  function dirt(i){var x=i%W,y=F(i/W),v=0;for(var q in me.b){var b=me.b[q],d;if(b.k=='work'&&b.lv||b.k=='coal'){d=dist(q%W-x,F(q/W)-y);if(d<4)v+=(4-d)*(b.k=='coal'?5:2+b.lv)}}return v}
  function moodAt(i){
    var b=me.b[i],v=net[b.net]
    if(!v)return 0
    var m=52+(v.lit?6:-26)+(v.wet?6:-26)-(me.tax-9)*3.4-dirt(i)
    if(within(i,4,'park'))m+=10;if(within(i,6,'school'))m+=9;if(within(i,7,'clinic'))m+=9;if(within(i,7,'police'))m+=6;if(within(i,9,'stadium'))m+=7;if(within(i,6,'library'))m+=5;if(within(i,8,'zoo'))m+=7
    if(me.pop>120&&!within(i,6,'school'))m-=5;if(me.pop>300&&!within(i,7,'clinic'))m-=6;if(me.pop>420&&!within(i,7,'police'))m-=6
    if(v.people>v.jobs*1.35+12)m-=10
    if(v.people>20&&v.goods<v.people*.3)m-=6
    return limit(m,0,100)
  }
  function news(s){me.log=s;say(s)}
  function month(){
    connect()
    me.month++
    var income=0,cost=0,people=0,mood=0,count=0
    Object.keys(me.b).forEach(function(q){
      var b=me.b[q],i=+q
      cost+=kinds[b.k][2]
      if(b.fire||b.net===undefined||b.net<0)return
      var v=net[b.net],l=b.lv||0
      if(b.k=='home'){
        var m=moodAt(i);b.m=m
        // Homes grow when people are happy and can find work.
        if(l==0&&v.jobs+18>v.people&&rand(2))b.lv=1
        else if(l&&l<3&&m>50+l*9&&v.jobs*1.35+10>v.people&&v.lit&&v.wet&&rand(5-(m>75?2:0))==0)b.lv++
        else if(l&&m<22&&rand(4)==0)b.lv--
        people+=homes[b.lv||0];if(b.lv){mood+=m*homes[b.lv];count+=homes[b.lv]}
        income+=homes[b.lv||0]*me.tax*.075
      }
      if(b.k=='shop'){
        var need=v.people*.42-v.goods
        if(l==0&&v.people>3&&rand(2))b.lv=1;else if(l&&l<3&&need>4&&v.lit&&rand(4)==0)b.lv++;else if(l>1&&need<-50&&rand(5)==0)b.lv--
        income+=v.lit?[0,4,9,18][b.lv||0]*me.tax*.11*M.min(1,v.people/(v.jobs+1)+.2):0
      }
      if(b.k=='work'){
        if(l==0&&rand(2))b.lv=1;else if(l&&l<3&&v.people>v.jobs*.92&&v.lit&&v.wet&&rand(4)==0)b.lv++
        income+=v.lit&&v.wet?[0,8,18,34][b.lv||0]*me.tax*.085*M.min(1,v.people/(v.jobs+1)+.1):0
      }
    })
    // Visitors from the airport spend money in the city.
    Object.keys(me.b).forEach(function(q){var b=me.b[q];if(b.k=='airport'&&b.on&&!b.fire)income+=M.min(160,people*.12)})
    // A large city costs more to run.
    cost+=people*people/1800
    me.pop=people;me.mood=count?R(mood/count):60;me.net=R(income-cost);me.cash+=me.net;me.best=M.max(me.best,people)
    // Disasters come only to towns that have grown a little.
    if(people>70&&rand(26)==0){
      var list=Object.keys(me.b).filter(function(q){return me.b[q].k!='road'&&me.b[q].k!='water'&&me.b[q].k!='park'})
      var at=list[rand(list.length)];if(at!==undefined){me.b[at].fire=1;news(within(+at,6,'fire')?'Pożar! Straż już jedzie.':'Pożar! W pobliżu nie ma straży pożarnej.');sound('lose')}
    }else if(people>200&&rand(60)==0){
      var col=rand(W),broken=0;for(var y=0;y<H;y++){var z=me.b[y*W+col];if(z&&z.k!='road'&&rand(3)==0){if(z.lv>1)z.lv--;else if(z.lv===undefined||rand(2)){delete me.b[y*W+col]}broken++;flash[y*W+col]=20}}
      if(broken){news('Trąba powietrzna uszkodziła budynki!');sound('lose')}
    }
    Object.keys(me.b).forEach(function(q){
      var b=me.b[q]
      if(!b||!b.fire)return
      if(within(+q,6,'fire')){delete b.fire;flash[q]=16;return}
      b.fire++
      near(+q).forEach(function(p){var z=me.b[p];if(z&&!z.fire&&z.k!='road'&&z.k!='water'&&rand(4)==0)z.fire=1})
      if(b.fire>4)delete me.b[q]
    })
    if(me.goal<goals.length&&people>=goals[me.goal][0]){me.cash+=goals[me.goal][1];news(duo('Cel osiągnięty! Premia ','Goal reached! Bonus ')+goals[me.goal][1]);me.goal++;sound('win')}
    if(me.cash<-500&&!me.loan){me.loan=1;me.cash+=2000;news('Bank ratuje miasto: 2000. Następnej pożyczki nie będzie.')}
    else if(me.cash<-1500){news('Miasto zbankrutowało. Nowa burmistrzyni zaczyna z małą dotacją.');me.cash=300;me.tax=9;me.loan=0;Object.keys(me.b).forEach(function(q){if(['stadium','tower','police'].indexOf(me.b[q].k)>=0)delete me.b[q]})}
    connect();store();dirty=true
  }
  function build(i,k){
    var b=me.b[i]
    if(k=='clear'){if(b){delete me.b[i];me.cash-=5;sound('tap');connect()}else if(me.land[i]==2){me.land[i]=0;me.cash-=5}return true}
    var q=kinds[k]
    if(b||me.land[i]==1&&k!='road')return false
    var v=q[1]*(me.land[i]==1?4:1)
    if(me.cash<v){say('Za mało pieniędzy.');return false}
    me.cash-=v;me.b[i]={k:k};if(k=='home'||k=='shop'||k=='work')me.b[i].lv=0
    if(me.land[i]==2)me.land[i]=0
    sound('tap');connect();return true
  }
  connect()
  o.probe=function(){return {me:me,net:net,build:build,month:month,W:W,H:H,moodAt:moodAt,speed:function(v){speed=v},tool:function(v){tool=v}}}
  o.menu=function(){askAgain('Zbudować miasto od nowa? Obecne zniknie.',function(){me=fresh();connect();store();info=null})}
  o.hint=function(){
    var v=net[0]
    say(!v?'Zacznij od drogi. Domy, sklepy i przemysł muszą jej dotykać.':!v.lit?'Brakuje prądu. Postaw elektrownię przy drodze.':!v.wet?'Brakuje wody. Postaw wieżę wodną przy drodze.':v.people>v.jobs?'Ludzie szukają pracy. Dodaj sklepy albo przemysł.':me.mood<50?'Mieszkańcy są niezadowoleni. Obniż podatki albo zbuduj park i szkołę.':'Dodaj domy, bo pracy jest więcej niż ludzi.')
  }
  o.step=function(){
    for(var q in flash)if(!--flash[q])delete flash[q]
    if(o.net){speed=2;report(me.pop,120)}
    if(speed&&tick%(speed==1?75:22)==0)month()
    if(tick%10==0)dirty=true
  }
  // On an upright phone the map is turned, so its long side fills the screen.
  function col(i){return full()?F(i/W):i%W}
  function row(i){return full()?i%W:F(i/W)}
  function spread(){return mapZone(X0,Y0,H*T,W*T,384)}
  function field(x,y){
    if(full()){var p=unzone(spread(),x,y);x=p[0];y=p[1]}
    var i=F((x-X0)/T),j=F((y-Y0)/T)
    if(full()){var z=i;i=j;j=z}
    return i<0||j<0||i>=W||j>=H?-1:j*W+i
  }
  o.input=function(t,x,y){
    var i=field(x,y)
    if(t==0)drag=i
    if(t==2){drag=null;store();return}
    if(i<0||drag===null||drag<0)return
    if(tool=='look'){if(!t)info=me.b[i]?i:null;return}
    // Roads and zones can be drawn with one move of the finger.
    if(t&&['road','home','shop','work','clear','park'].indexOf(tool)<0)return
    if(!t||i!=drag){drag=i;build(i,tool)}
  }
  function house(k,l,x,y,i,b){
    var s=T,on=b.on
    if(k=='home'){if(!l){box(x+5,y+5,28,28,'rgba(79,174,107,.45)',4,'#4fae6b');return}var h=[0,13,20,29][l],w=[0,20,24,26][l];box(x+19-w/2,y+34-h,w,h,['','#f4dfbd','#e8b98a','#cfd8e6'][l],2);if(l<3){c.fillStyle=['','#c8503f','#a8483a'][l];c.beginPath();c.moveTo(x+15-w/2,y+35-h);c.lineTo(x+19,y+24-h);c.lineTo(x+23+w/2,y+35-h);c.fill()}for(var a=0;a<l*2;a++)box(x+22-w/2+a%2*(w/2)+1,y+38-h+F(a/2)*8,4,5,on?'#ffdf6a':'#5a6478')}
    else if(k=='shop'){if(!l){box(x+5,y+5,28,28,'rgba(74,143,216,.45)',4,'#4a8fd8');return}h=10+l*6;box(x+5,y+34-h,28,h,'#7fb4ea',2);box(x+4,y+32-h,30,6,l>1?'#ffcf50':'#ff8a80',2);box(x+9,y+26,20,7,on?'#fff3b0':'#46526a',1)}
    else if(k=='work'){if(!l){box(x+5,y+5,28,28,'rgba(217,154,58,.45)',4,'#d99a3a');return}box(x+4,y+18,30,16,'#b98a4a',2);for(a=0;a<l;a++){box(x+7+a*9,y+18-7-l*2,5,9+l*2,'#8a5f34');if(on&&speed)dot(x+9+a*9+sin(tick*.05+a)*3,y+8-l*2-(tick+a*9)%14*.4,4,'rgba(220,220,225,.6)')}}
    else if(k=='coal'){box(x+3,y+18,32,17,'#6a6f7c',2);box(x+6,y+5,9,16,'#8a90a0',2);box(x+20,y+5,9,16,'#8a90a0',2);txt('⚡',x+19,y+27,14,gold)}
    else if(k=='water'){line(x+11,y+35,x+14,y+18,'#8fa0b8',3);line(x+27,y+35,x+24,y+18,'#8fa0b8',3);dot(x+19,y+13,11,'#4fc0e0')}
    else if(k=='park'){box(x+2,y+2,34,34,'#3fae5a',6);dot(x+12,y+13,8,'#2b7d3f');dot(x+26,y+22,9,'#2f8a45');dot(x+12,y+28,4,'#ff9ac0')}
    else if(k=='wind'){line(x+19,y+36,x+19,y+13,'#dfe8f5',4);for(a=0;a<3;a++){var g=tick*.03*(speed?1:0)+a*TA/3;line(x+19,y+13,x+19+cos(g)*14,y+13+sin(g)*14,white,3)}}
    else if(k=='tower'){box(x+14,y-14,10,50,gold,3);dot(x+19,y-16,9,mint);box(x+7,y+26,24,10,'#c99a2c',3)}
    else if(k=='stadium'){c.fillStyle='#e4ecf5';c.beginPath();c.arc(x+19,y+20,17,0,TA);c.fill();c.fillStyle='#4fae6b';c.beginPath();c.arc(x+19,y+20,11,0,TA);c.fill();line(x+19,y+10,x+19,y+30,white,2)}
    else{box(x+4,y+10,30,25,kinds[k][3],3,'rgba(0,0,0,.25)');var m={fire:'🔥',school:'A',clinic:'+',police:'★',library:'B',solar:'PV',zoo:'Z',airport:'✈'}[k];if(k=='fire'){box(x+10,y+20,18,15,'#7a1f14',2);box(x+4,y+8,30,5,white)}else txt(m,x+19,y+23,21,k=='clinic'?red:white)}
    if(!on&&k!='park'&&tick%40<24)txt('!',x+31,y+9,18,gold)
  }
  o.draw=function(){
    var tall=full(),end=boardEnd()
    o.info=duo('Mieszkańcy ','People ')+me.pop+duo('    Budżet ','    Budget ')+R(me.cash)+(me.net?' ('+(me.net>0?'+':'')+me.net+')':'')
    box(128,78,768,end-74,'#16233a')
    if(tall){var z=spread();zone(z.x,z.y,z.k,z.sx,z.sy,map);return panel(z.end+6,end)}
    map()
    panel()
  }
  function map(){
    var i,b,q
    box(X0-2,Y0-2,(full()?H:W)*T+4,(full()?W:H)*T+4,'#4d8f4a')
    for(i=0;i<W*H;i++){
      var x=X0+col(i)*T,y=Y0+row(i)*T
      b=me.b[i]
      box(x,y,T,T,me.land[i]==1?'#3f8ad0':(i+F(i/W))%2?'#6ab560':'#64ad5b')
      if(me.land[i]==2&&!b){dot(x+13,y+16,9,'#2f7a3c');dot(x+25,y+21,10,'#37884a')}
      if(b&&b.k=='road'){
        box(x,y,T,T,me.land[i]==1?'#8a7a5a':'#59647a')
        near(i).forEach(function(p){if(me.b[p]&&me.b[p].k=='road')line(x+19,y+19,x+19+(col(p)-col(i))*19,y+19+(row(p)-row(i))*19,'#d9d2a8',2)})
      }
    }
    for(i=0;i<W*H;i++){
      b=me.b[i];x=X0+col(i)*T;y=Y0+row(i)*T
      if(b&&b.k!='road')house(b.k,b.lv,x,y,i,b)
      if(b&&b.fire){c.fillStyle=tick%8<4?'#ff7a2c':'#ffc53a';c.beginPath();c.moveTo(x+4,y+36);c.quadraticCurveTo(x+6,y+14,x+19,y+2);c.quadraticCurveTo(x+32,y+14,x+34,y+36);c.fill()}
      if(flash[i])box(x,y,T,T,'rgba(255,255,255,.5)')
    }
    if(info!==null&&me.b[info]){x=X0+col(info)*T;y=Y0+row(info)*T;c.strokeStyle=white;c.lineWidth=3;c.strokeRect(x,y,T,T)}
  }
  function panel(top,end){
    var g=goals[me.goal],b=me.b[info]
    if(info!==null&&b){
      var q=net[b.net],s=[kinds[b.k][0][lang]+(b.lv?duo('  poziom ','  level ')+b.lv:'')]
      if(b.k!='road')s.push(q?(q.lit?duo('prąd jest','power on'):duo('brak prądu','no power'))+', '+(q.wet?duo('woda jest','water on'):duo('brak wody','no water')):duo('nie dotyka drogi','no road next to it'))
      if(b.k=='home'&&q)s.push(duo('zadowolenie ','mood ')+R(moodAt(info))+'%')
      box(252,92,520,34,'rgba(10,18,34,.85)',10);txt(s.join('   •   '),512,110,18,white,'center',500)
    }
    var toolKeys=[[duo('Sprawdź','Inspect'),function(){tool='look'},tool=='look'?gold:null],[duo('Wyburz','Bulldoze'),function(){tool='clear';info=null},tool=='clear'?gold:null]].concat(order.map(function(k){
      var open=me.best>=kinds[k][4]
      return [open?kinds[k][0][lang]:'• '+kinds[k][4],function(){if(!open)return say(duo('Potrzeba mieszkańców: ','People needed: ')+kinds[k][4]);tool=k;info=null},tool==k?gold:open?null:'#232c3e',open?kinds[k][1]+'':duo('mieszk.','people')]
    }))
    if(top){
      txt(g?duo('Cel: ','Goal: ')+g[0]+duo(' mieszkańców, premia ',' people, bonus ')+g[1]:duo('Wszystkie cele osiągnięte. Buduj dalej!','All goals reached. Keep building!'),140,top+18,23,gold,'left',520)
      txt(duo('Nastrój ','Mood ')+me.mood+'%',884,top+18,23,me.mood<45?red:mint,'right',220)
      slab(132,top+38,90,54,'−',function(){me.tax=M.max(3,me.tax-1)});txt(duo('Podatek ','Tax ')+me.tax+'%',320,top+66,25,white,'center',186);slab(418,top+38,90,54,'+',function(){me.tax=M.min(18,me.tax+1)})
      slab(620,top+38,265,54,speed==0?duo('Pauza','Paused'):speed==1?'▶':'▶▶',function(){speed=(speed+1)%3},speed?mint:null)
      return keyRows(toolKeys,4,top+100,end)
    }
    box(132,622,760,30,'rgba(0,0,0,.35)',8)
    txt(g?duo('Cel: ','Goal: ')+g[0]+duo(' mieszkańców, premia ',' people, bonus ')+g[1]:duo('Wszystkie cele osiągnięte. Buduj dalej!','All goals reached. Keep building!'),142,638,17,gold,'left',330)
    txt(duo('Zadowolenie ','Mood ')+me.mood+'%',545,638,17,me.mood<45?red:mint);slab(636,620,44,34,'−',function(){me.tax=M.max(3,me.tax-1)});txt(duo('Podatek ','Tax ')+me.tax+'%',725,638,16,white,'center',86);slab(770,620,44,34,'+',function(){me.tax=M.min(18,me.tax+1)})
    slab(820,620,72,34,speed==0?'II':speed==1?'▶':'▶▶',function(){speed=(speed+1)%3},speed?mint:null)
    toolKeys.forEach(function(q,n){if(n<2)return slab(132,656+n*55,78,50,q[0],q[1],q[2]);n-=2;slab(214+n%9*75.5,656+F(n/9)*55,72,50,q[0],q[1],q[2],q[3])})
  }
}
