// A railway empire: lay tracks with junctions, buy trains, carry people and goods, and open new lines.
games[94]=function(o){
  var W=24,H=16,T=32,X0=128,Y0=84,lang=english()?1:0,me,tool='rail',sel=null,drag=null,view='map',plan={a:null,b:null,loco:0},speed=1,pops=[]
  // cargo: name, colour, value of one unit per field
  var cargo={people:[['Pasażerowie','Passengers'],'#ffd24a',1.1],mail:[['Poczta','Mail'],'#ffffff',1.5],coal:[['Węgiel','Coal'],'#3a3f4a',1],iron:[['Ruda','Iron ore'],'#b0603a',1.1],wood:[['Drewno','Wood'],'#9a6a3a',1],steel:[['Stal','Steel'],'#9fb4cc',2.1],goods:[['Towary','Goods'],'#c06ad0',3.2]}
  var types={
    city:{n:['Miasto','Town'],gives:['people','mail'],takes:['people','mail','goods']},coal:{n:['Kopalnia węgla','Coal mine'],gives:['coal'],takes:[]},iron:{n:['Kopalnia rudy','Iron mine'],gives:['iron'],takes:[]},
    wood:{n:['Tartak','Sawmill'],gives:['wood'],takes:[]},steel:{n:['Huta','Steelworks'],gives:['steel'],takes:['coal','iron']},plant:{n:['Fabryka','Factory'],gives:['goods'],takes:['steel','wood']}}
  var locos=[{n:['Parowóz','Steam engine'],v:.055,cap:12,cost:500,keep:6,year:1900,k:'#3a4254'},{n:['Spalinowóz','Diesel engine'],v:.085,cap:20,cost:1300,keep:12,year:1930,k:'#c0503a'},{n:['Elektrowóz','Electric engine'],v:.125,cap:28,cost:2800,keep:18,year:1955,k:'#2f7ad0'},{n:['Szybka kolej','High-speed train'],v:.19,cap:36,cost:6000,keep:32,year:1985,k:'#e8edf5'},{n:['Kolej magnetyczna','Maglev train'],v:.26,cap:46,cost:11000,keep:50,year:2010,k:'#55efd1'}]
  var names=[['Lipowo','Linden'],['Zalesie','Woodside'],['Kamionka','Stonebrook'],['Jezioran','Laketon'],['Górzno','Hillford'],['Portowo','Portham'],['Dębno','Oakham'],['Słonecznik','Sunfield']]
  var ranks=[[0,'Dróżnik','Track worker'],[4000,'Zawiadowca','Station master'],[12000,'Dyrektor linii','Line director'],[35000,'Prezes kolei','Railway president'],[90000,'Kolejowa legenda','Railway legend']]
  function fresh(){
    var R1=dice(1+rand(9999)),land=seq(W*H,function(){return 0}),i,n
    for(n=0;n<3;n++){var x=3+R1(W-6),y=2+R1(H-4),r=1.6+R1()*1.4;for(i=0;i<W*H;i++)if(dist(i%W-x,F(i/W)-y)<r+R1()*.7)land[i]=1}
    for(n=0;n<4;n++){x=2+R1(W-4);y=2+R1(H-4);for(i=0;i<W*H;i++)if(dist(i%W-x,(F(i/W)-y)*1.4)<1.5+R1()*.9&&!land[i])land[i]=2}
    var nodes=[],want=['city','city','city','city','city','city','coal','iron','wood','steel','plant'],guard=0
    want.forEach(function(k,c){
      var p,ok
      do{p=(1+R1(H-2))*W+1+R1(W-2);ok=!land[p]&&nodes.every(function(q){return dist(q.at%W-p%W,F(q.at/W)-F(p/W))>(guard>600?2.5:4.2)})}while(!ok&&guard++<1500)
      land[p]=0
      nodes.push({at:p,k:k,name:k=='city'?c:-1,size:k=='city'?1+R1(3):1,stock:{},done:0})
    })
    return {land:land,nodes:nodes,rail:{},trains:[],cash:3000,day:0,worth:0,tasks:[],earned:0,next:1,taskN:0}
  }
  liveSaves()
  me=bigLoad(94)||fresh()
  // Online: everybody builds on the same map, and the first one to reach the goal wins.
  function report(now,goal){
    live.mine={p:limit(now/goal*100,0,100)}
    o.net.live({p:R(live.mine.p)})
    if(now>=goal)o.net.finish(tick)
  }
  function store(){bigSave(94,me)}
  function year(){return 1900+F(me.day/180)}
  function nodeAt(i){for(var n=0;n<me.nodes.length;n++)if(me.nodes[n].at==i)return n;return -1}
  function title(n){var q=me.nodes[n];return q.name>=0?names[q.name][lang]:types[q.k].n[lang]}
  function near(i){var x=i%W,y=F(i/W),out=[];if(x)out.push(i-1);if(x<W-1)out.push(i+1);if(y)out.push(i-W);if(y<H-1)out.push(i+W);return out}
  function usable(i){return me.rail[i]||nodeAt(i)>=0}
  // The shortest way over the tracks; trains switch the junctions themselves.
  function route(a,b){
    var from={},list=[a],goal=me.nodes[b].at
    a=list[0]=me.nodes[a].at;from[a]=a
    for(var n=0;n<list.length&&from[goal]===undefined;n++)near(list[n]).forEach(function(q){if(from[q]===undefined&&usable(q)&&!(nodeAt(list[n])>=0&&nodeAt(q)>=0)){from[q]=list[n];list.push(q)}})
    if(from[goal]===undefined)return null
    var out=[goal];while(out[0]!=a)out.unshift(from[out[0]])
    return out
  }
  function price(i){return me.land[i]==1?160:me.land[i]==2?90:25}
  function lay(i){
    if(me.rail[i]||nodeAt(i)>=0)return false
    if(me.cash<price(i)){say('Za mało pieniędzy na tor.');return false}
    me.cash-=price(i);me.rail[i]=1;sound('tap');return true
  }
  function removeRail(i){if(me.rail[i]){delete me.rail[i];me.cash+=8;sound('tap')}}
  function buy(a,b,l){
    var q=locos[l],way=route(a,b)
    if(!way)return say('Te stacje nie są połączone torem.')
    if(me.cash<q.cost)return say('Za mało pieniędzy na pociąg.')
    me.cash-=q.cost
    me.trains.push({a:a,b:b,l:l,way:way,i:0,p:0,back:0,load:null,wait:20,made:0,id:me.next++})
    sound('win');store()
    return true
  }
  // Loads the cargo that the other end wants and that earns the most.
  function fill(t,from,to){
    var q=me.nodes[from],want=types[me.nodes[to].k].takes,best=null,cap=locos[t.l].cap
    types[q.k].gives.forEach(function(k){if(want.indexOf(k)<0)return;var n=M.min(cap,F(q.stock[k]||0));if(n>0&&(!best||n*cargo[k][2]>best.n*cargo[best.k][2]))best={k:k,n:n}})
    if(best){q.stock[best.k]-=best.n;t.load={k:best.k,n:best.n,from:from};return}
    t.load=null
  }
  function unload(t,to){
    var q=me.nodes[to],l=t.load
    if(!l)return
    var d=dist(me.nodes[l.from].at%W-q.at%W,F(me.nodes[l.from].at/W)-F(q.at/W)),pay=R(l.n*d*cargo[l.k][2]*.95)
    me.cash+=pay;me.earned+=pay;t.made+=pay;q.done+=l.n
    pops.push({at:q.at,s:'+'+pay,t:34})
    if(q.k=='steel'||q.k=='plant')q.stock['in'+l.k]=(q.stock['in'+l.k]||0)+l.n
    if(q.k=='city'&&q.done>q.size*130&&q.size<9){q.size++;q.done=0;say(title(to)+duo(' rośnie!',' is growing!'))}
    me.tasks.forEach(function(w){if(w.to==to&&w.k==l.k)w.left-=l.n})
    t.load=null;sound('point')
  }
  function newTask(){
    // Only cargo that some place really makes.
    var goals=[],ready=me.taskN<3?['people','mail','coal','iron','wood']:Object.keys(cargo)
    me.nodes.forEach(function(q,i){types[q.k].takes.forEach(function(k){if(ready.indexOf(k)>=0)goals.push([i,k])})})
    var g=goals[rand(goals.length)],n=(k2(g[1])?24:40)+me.taskN*6
    me.taskN++
    return {to:g[0],k:g[1],n:n,left:n,pay:R(n*cargo[g[1]][2]*14+200),until:me.day+420}
  }
  function k2(k){return k=='steel'||k=='goods'||k=='mail'}
  function dayPass(){
    me.day++
    me.nodes.forEach(function(q){
      function add(k,v){q.stock[k]=M.min(120,(q.stock[k]||0)+v)}
      if(q.k=='city'){add('people',.1+q.size*.07);add('mail',.03+q.size*.022)}
      if(q.k=='coal')add('coal',.3);if(q.k=='iron')add('iron',.26);if(q.k=='wood')add('wood',.28)
      // Plants turn what they receive into something better.
      if(q.k=='steel'&&(q.stock.incoal||0)>=.3&&(q.stock.iniron||0)>=.3){q.stock.incoal-=.3;q.stock.iniron-=.3;add('steel',.4)}
      if(q.k=='plant'&&(q.stock.insteel||0)>=.25&&(q.stock.inwood||0)>=.25){q.stock.insteel-=.25;q.stock.inwood-=.25;add('goods',.36)}
    })
    if(me.day%30==0){
      var cost=me.trains.reduce(function(s,t){return s+locos[t.l].keep},0)+F(Object.keys(me.rail).length*.25)
      me.cash-=cost;me.costs=cost
      me.worth=me.cash+me.trains.reduce(function(s,t){return s+F(locos[t.l].cost*.6)},0)+Object.keys(me.rail).length*20
      if(me.cash<-2000){var t=me.trains.pop();if(t){me.cash+=F(locos[t.l].cost*.6);say('Bank sprzedał jeden pociąg, żeby spłacić dług.')}else me.cash=800}
      store()
    }
    me.tasks=me.tasks.filter(function(w){
      if(w.left<=0){me.cash+=w.pay;me.earned+=w.pay;say(duo('Kontrakt wykonany! +','Contract done! +')+w.pay);sound('win');return false}
      if(me.day>w.until){say('Kontrakt wygasł.');return false}
      return true
    })
    while(me.tasks.length<3)me.tasks.push(newTask())
  }
  while(me.tasks.length<3)me.tasks.push(newTask())
  o.probe=function(){return {me:me,lay:lay,buy:buy,route:route,day:dayPass,near:near,nodeAt:nodeAt,W:W,H:H,types:types,locos:locos,move:moveTrains,title:title}}
  function moveTrains(){
    me.trains.forEach(function(t){
      if(t.stuck){if(tick%40==0){var w=route(t.a,t.b);if(w){t.way=w;t.i=t.back?w.length-1:0;t.p=0;t.stuck=0;t.wait=10}}return}
      if(t.wait){t.wait--;if(!t.wait){var from=t.back?t.b:t.a,to=t.back?t.a:t.b;if(!t.load)fill(t,from,to)}return}
      var step=t.back?-1:1,next=t.i+step
      if(next<0||next>=t.way.length){unload(t,t.back?t.a:t.b);t.back=t.back?0:1;t.wait=26;return}
      if(!usable(t.way[next])||!usable(t.way[t.i])){t.stuck=1;t.load=null;say('Brakuje toru. Pociąg czeka.');return}
      // A slower train ahead in the same direction holds this one up.
      var held=me.trains.some(function(q){return q!==t&&!q.stuck&&!q.wait&&q.way[q.i]==t.way[next]&&q.way[q.i+(q.back?-1:1)]!=t.way[t.i]})
      if(held&&t.p>.5&&(t.hold=(t.hold||0)+1)<90)return
      t.hold=0
      t.p+=locos[t.l].v*(me.land[t.way[next]]==2?.7:1)
      if(t.p>=1){t.p-=1;t.i=next;if((t.back?t.i==0:t.i==t.way.length-1)){t.p=0;unload(t,t.back?t.a:t.b);t.back=t.back?0:1;t.wait=26}}
    })
  }
  o.menu=function(){askAgain('Zacząć na nowej mapie? Obecna kolej zniknie.',function(){me=fresh();while(me.tasks.length<3)me.tasks.push(newTask());sel=null;view='map';plan.a=plan.b=null;store()})}
  o.hint=function(){say(!me.trains.length?'Połącz torem dwa bliskie miasta, a potem kup pociąg między nimi.':'Huta potrzebuje węgla i rudy. Fabryka robi z jej stali i drewna drogie towary dla miast.')}
  o.step=function(){
    if(o.net){speed=2;report(me.earned,3000)}
    if(view=='map'||view=='buy'){for(var n=0;n<speed;n++){moveTrains();if((tick*speed+n)%6==0)dayPass()}}
    pops=pops.filter(function(q){return --q.t>0})
    if(speed&&(me.trains.length||pops.length))dirty=true
    if(tick%15==0)dirty=true
  }
  // On an upright phone the map is turned, so its long side fills the screen.
  function col(i){return full()?F(i/W):i%W}
  function row(i){return full()?i%W:F(i/W)}
  function spread(){return mapZone(X0,Y0,H*T,W*T,316)}
  function field(x,y){
    if(full()){var p=unzone(spread(),x,y);x=p[0];y=p[1]}
    var i=F((x-X0)/T),j=F((y-Y0)/T)
    if(full()){var z=i;i=j;j=z}
    return i<0||j<0||i>=W||j>=H?-1:j*W+i
  }
  o.input=function(t,x,y){
    if(view!='map')return
    var i=field(x,y)
    if(t==2){drag=null;store();return}
    if(i<0)return
    if(!t){
      drag=i
      var n=nodeAt(i)
      if(tool=='train'){
        if(n<0)return say('Dotknij miasta albo zakładu.')
        if(plan.a===null){plan.a=n;return}
        if(n==plan.a)return
        plan.b=n;view='buy';return
      }
      if(n>=0){sel=n;return}
      sel=null
      if(tool=='rail')lay(i)
      if(tool=='clear')removeRail(i)
      return
    }
    if(drag===null||i==drag)return
    // A fast finger skips fields, so the gap is filled in straight steps.
    var q=drag,guard=0
    while(q!=i&&guard++<40){var dx=i%W-q%W,dy=F(i/W)-F(q/W);q+=A(dx)>=A(dy)?(dx>0?1:-1):(dy>0?W:-W);if(tool=='rail')lay(q);if(tool=='clear')removeRail(q)}
    drag=i
  }
  function spot(t){
    var a=t.way[t.i],n=t.way[t.i+(t.back?-1:1)]
    if(n===undefined)n=a
    return [col(a)+(col(n)-col(a))*t.p,row(a)+(row(n)-row(a))*t.p,col(n)-col(a),row(n)-row(a)]
  }
  function place(q,i){
    var x=X0+col(q.at)*T+16,y=Y0+row(q.at)*T+16
    if(q.k=='city'){seq(M.min(6,2+q.size),function(n){var a=x-16+n%3*12,b=y+8-F(n/3)*13,h=8+((n*7+q.at)%3)*3+q.size;box(a,b-h,10,h+4,['#f4dfbd','#e8b98a','#cfd8e6'][n%3],2);c.fillStyle='#c8503f';c.beginPath();c.moveTo(a-2,b-h+1);c.lineTo(a+5,b-h-6);c.lineTo(a+12,b-h+1);c.fill()})}
    else{
      var k={coal:'#3a3f4a',iron:'#b0603a',wood:'#8a5a2e',steel:'#8fa4bc',plant:'#a06ac0'}[q.k]
      box(x-15,y-4,30,18,k,3,'rgba(255,255,255,.4)');if(q.k=='steel'||q.k=='plant'){box(x-10,y-15,6,13,k);box(x+3,y-15,6,13,k)}else if(q.k=='wood'){dot(x-6,y-9,7,'#2f7a3c');dot(x+6,y-10,8,'#37884a')}else{c.fillStyle=k;c.beginPath();c.moveTo(x-12,y-3);c.lineTo(x,y-18);c.lineTo(x+12,y-3);c.fill()}
    }
    if(sel==i||plan.a==i){c.strokeStyle=gold;c.lineWidth=3;c.beginPath();c.arc(x,y,24,0,TA);c.stroke()}
    txt(title(i),x,y+25,13,white,'center',110)
  }
  o.draw=function(){
    var end=boardEnd()
    o.info=duo('Rok ','Year ')+year()+duo('    Kasa ','    Cash ')+R(me.cash)
    box(128,78,768,end-74,'#16233a')
    if(full()){var z=spread();zone(z.x,z.y,z.k,z.sx,z.sy,map);panel(z.end+6,end)}else{map();panel()}
    if(view=='buy')middle(150,580,shop)
    if(view=='list')middle(100,686,fleet)
  }
  function map(){
    var i
    for(i=0;i<W*H;i++){
      var x=X0+col(i)*T,y=Y0+row(i)*T,l=me.land[i]
      box(x,y,T+.5,T+.5,l==1?'#3f8ad0':(i+F(i/W))%2?'#74b566':'#6eae60')
      if(l==2){c.fillStyle='#8a8f86';c.beginPath();c.moveTo(x+2,y+28);c.lineTo(x+16,y+5);c.lineTo(x+30,y+28);c.fill()}
    }
    Object.keys(me.rail).forEach(function(q){
      q=+q;var x=X0+col(q)*T+16,y=Y0+row(q)*T+16,to=near(q).filter(usable)
      if(me.land[q]==1)box(x-16,y-16,32,32,'rgba(120,90,60,.75)',4)
      if(!to.length)to=[q%W?q-1:q+1]
      to.forEach(function(p){var dx=(col(p)-col(q))*16,dy=(row(p)-row(q))*16;for(var n=0;n<3;n++){var a=x+dx*(n+.5)/3,b=y+dy*(n+.5)/3;line(a-(dy?7:0),b-(dx?7:0),a+(dy?7:0),b+(dx?7:0),'#7a5636',3)}line(x+(dy?4:0),y+(dx?4:0),x+dx+(dy?4:0),y+dy+(dx?4:0),'#d9dee8',2);line(x-(dy?4:0),y-(dx?4:0),x+dx-(dy?4:0),y+dy-(dx?4:0),'#d9dee8',2)})
      // A small lamp marks a junction.
      if(to.length>2){dot(x,y,5,navy);dot(x,y,3,tick%60<30?red:mint)}
    })
    me.nodes.forEach(place)
    me.trains.forEach(function(t){
      var p=spot(t),x=X0+p[0]*T+16,y=Y0+p[1]*T+16,a=M.atan2(p[3],p[2])
      c.save();c.translate(x,y);if(p[2]||p[3])c.rotate(a)
      if(t.load)box(-25,-6,15,12,cargo[t.load.k][1],3,navy);else box(-25,-6,15,12,'#56627a',3,navy)
      box(-8,-7,20,14,locos[t.l].k,4,white);dot(8,0,3,gold)
      c.restore()
      if(t.stuck&&tick%30<18)txt('!',x,y-18,24,red)
    })
    pops.forEach(function(q){txt(q.s,X0+col(q.at)*T+16,Y0+row(q.at)*T-(34-q.t)*.8,20,gold)})
  }
  function task(w,x,y){box(x,y,250,42,'#22314f',10);dot(x+17,y+21,9,cargo[w.k][1]);txt(cargo[w.k][0][lang]+' → '+title(w.to),x+33,y+12,15,white,'left',210);txt(M.max(0,w.n-w.left)+' / '+w.n+'   +'+w.pay+duo('   dni: ','   days: ')+M.max(0,w.until-me.day),x+33,y+31,14,gold,'left',210)}
  function panel(top,end){
    var wide=top!==undefined,y0=wide?top+148:648
    if(wide)me.tasks.forEach(function(w,i){var y=top+i*48;box(132,y,760,44,'#22314f',10);dot(154,y+22,11,cargo[w.k][1]);txt(cargo[w.k][0][lang]+' → '+title(w.to),176,y+23,22,white,'left',330);txt(M.max(0,w.n-w.left)+' / '+w.n+'   +'+w.pay+duo('   dni: ','   days: ')+M.max(0,w.until-me.day),880,y+23,21,gold,'right',360)})
    else me.tasks.forEach(function(w,i){task(w,132+i*254,600)})
    if(sel!==null){
      var q=me.nodes[sel],s=types[q.k].gives.map(function(k){return cargo[k][0][lang]+' '+F(q.stock[k]||0)}).join('   ')
      box(132,y0,760,40,'#1b2b46',10);txt(title(sel)+':  '+s+(types[q.k].takes.length?duo('     przyjmuje: ','     takes: ')+types[q.k].takes.map(function(k){return cargo[k][0][lang]}).join(', '):''),512,y0+21,wide?21:17,white,'center',745)
    }else{
      box(132,y0,760,40,'#1b2b46',10);var r=0;ranks.forEach(function(q,i){if(me.earned>=q[0])r=i})
      txt(tool=='train'?plan.a===null?duo('Dotknij pierwszej stacji.','Tap the first station.'):duo('Teraz dotknij drugiej stacji.','Now tap the second station.'):ranks[r][lang+1]+duo('     Zarobiono ','     Earned ')+me.earned+(ranks[r+1]?' / '+ranks[r+1][0]:'')+duo('     Pociągi ','     Trains ')+me.trains.length,512,y0+21,wide?21:17,white,'center',745)
    }
    var tools=[['rail',duo('Tor','Track'),25],['clear',duo('Usuń tor','Remove')],['train',duo('Nowy pociąg','New train')],['list',duo('Pociągi','Trains')]].map(function(b){return [b[1],function(){if(b[0]=='list'){view='list';return}tool=b[0];plan.a=plan.b=null;sel=null},tool==b[0]?gold:null,b[2]?duo('od ','from ')+b[2]:undefined]})
    tools.push([speed==1?'▶':speed==3?'▶▶':'II',function(){speed=speed==1?3:speed==3?0:1},speed?mint:null,duo('tempo','speed')])
    if(wide)return keyRows(tools,3,y0+46,end)
    tools.forEach(function(b,i){slab(132+i*154,696,i<4?148:142,62,b[0],b[1],b[2],b[3])})
  }
  function shop(){
      box(168,150,688,430,fade,24,'#8894bb')
      var way=route(plan.a,plan.b),d=dist(me.nodes[plan.a].at%W-me.nodes[plan.b].at%W,F(me.nodes[plan.a].at/W)-F(me.nodes[plan.b].at/W))
      txt(title(plan.a)+'  ↔  '+title(plan.b),512,190,27,gold,'center',650);txt(way?duo('Długość toru: ','Track length: ')+(way.length-1)+duo('   Odległość: ','   Distance: ')+R(d):duo('Brak połączenia. Dokończ tor.','Not connected. Finish the track.'),512,226,19,way?white:red)
      locos.forEach(function(q,i){var can=year()>=q.year;slab(188,246+i*53,648,48,can?q.n[lang]:duo('Dostępny od roku ','Available from ')+q.year,can?function(){if(buy(plan.a,plan.b,i)){view='map';plan.a=plan.b=null;tool='rail'}}:null,can&&way&&me.cash>=q.cost?mint:null,can?q.cost+duo('     prędkość ','     speed ')+R(q.v*1000)+duo('     ładunek ','     load ')+q.cap:undefined)})
      slab(402,514,220,50,duo('Anuluj','Cancel'),function(){view='map';plan.a=plan.b=null})
  }
  function fleet(){
      box(148,100,728,586,fade,24,'#8894bb');txt(duo('Pociągi','Trains'),512,134,30,gold)
      var page=o.page||0
      if(!me.trains.length)txt(duo('Nie masz jeszcze pociągów.','You have no trains yet.'),512,300,24)
      me.trains.slice(page*7,page*7+7).forEach(function(t,i){
        var y=160+i*62;box(168,y,688,55,'#22314f',10);box(182,y+18,26,18,locos[t.l].k,4,white)
        txt(title(t.a)+' ↔ '+title(t.b),222,y+18,18,white,'left',330);txt((t.load?cargo[t.load.k][0][lang]+' '+t.load.n:duo('pusty','empty'))+duo('     zarobił ','     earned ')+t.made,222,y+40,15,gold,'left',330)
        var better=locos[t.l+1],can=better&&year()>=better.year
        if(can)slab(560,y+6,140,43,duo('Wymień','Replace'),function(){var v=better.cost-F(locos[t.l].cost*.6);if(me.cash<v)return say('Za mało pieniędzy.');me.cash-=v;t.l++;sound('win')},mint,better.cost-F(locos[t.l].cost*.6)+'')
        slab(708,y+6,138,43,duo('Sprzedaj','Sell'),function(){me.trains.splice(me.trains.indexOf(t),1);me.cash+=F(locos[t.l].cost*.6)},null,'+'+F(locos[t.l].cost*.6))
      })
      if(me.trains.length>7)slab(168,606,160,60,duo('Dalej','Next'),function(){o.page=(page+1)%M.ceil(me.trains.length/7)})
      slab(402,606,220,60,duo('Zamknij','Close'),function(){view='map';o.page=0},gold)
  }
}
