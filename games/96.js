// A factory: miners, belts, furnaces, assemblers, robot arms and a list of orders that unlocks new technology.
games[96]=function(o){
  var W=16,H=12,T=47,X0=136,Y0=84,lang=english()?1:0,me,tool='belt',dir=0,drag=null,last=null,info=null,speed=1,page=0
  var steps=[1,W,-1,-W],angle=[0,PI/2,PI,-PI/2]
  // name, colour, value, shape
  var items={ironore:[['Ruda żelaza','Iron ore'],'#7f8ea8',1,0],copperore:[['Ruda miedzi','Copper ore'],'#d07a3a',1,0],coal:[['Węgiel','Coal'],'#2b2f3a',1,0],iron:[['Żelazo','Iron'],'#cfd8e6',3,1],copper:[['Miedź','Copper'],'#f0985a',3,1],steel:[['Stal','Steel'],'#8fb4e0',9,1],gear:[['Zębatka','Gear'],'#b8c2d2',8,2],wire:[['Przewód','Wire'],'#ffb36a',2,3],chip:[['Układ','Circuit'],'#4fc07a',16,4],motor:[['Silnik','Motor'],'#e0604c',34,5],panel:[['Panel','Solar panel'],'#4a7fe0',48,4],robot:[['Robot','Robot'],'#ffd24a',120,6],battery:[['Bateria','Battery'],'#8ae05a',22,5],drone:[['Dron','Drone'],'#ff8ad8',190,6]}
  // what goes in, what comes out, time
  var recipes={gear:[{iron:2},1,40],wire:[{copper:1},2,26],chip:[{iron:1,wire:3},1,60],motor:[{gear:1,wire:2,steel:1},1,90],panel:[{chip:1,copper:2,steel:1},1,100],robot:[{chip:2,motor:1,steel:1},1,150],battery:[{copper:2,coal:2},1,70],drone:[{battery:1,motor:1,chip:1},1,170]}
  var makes={belt:[['Taśma','Belt'],2],drill:[['Wiertnica','Drill'],30],oven:[['Piec','Furnace'],45],arm:[['Ramię','Arm'],20],shop:[['Montaż','Assembler'],80],split:[['Rozdzielacz','Splitter'],15],box:[['Magazyn','Chest'],25]}
  // orders: item, amount, reward, what opens
  var orders=[['ironore',15,60,['oven']],['iron',20,120,['arm']],['copper',20,140,['shop','gear']],['gear',20,220,['wire','split']],['wire',40,260,['chip','box']],['chip',20,420,['steel']],['steel',25,520,['motor']],['motor',15,800,['panel']],['panel',15,1100,['robot']],['robot',10,2500,['fast']],['robot',60,6000,['battery']],['battery',25,3500,['drone']],['drone',20,12000,[]]]
  function fresh(){
    var R1=dice(1+rand(9999)),ore={},hub=F(H/2)*W+W-3
    ;[['ironore',3,2],['ironore',8,9],['copperore',3,9],['copperore',9,2],['coal',5,6]].forEach(function(q){var cx=limit(q[1]+R1(3)-1,1,W-5),cy=limit(q[2]+R1(3)-1,1,H-2);for(var i=0;i<W*H;i++)if(dist(i%W-cx,F(i/W)-cy)<1.5+R1()*.35&&!ore[i])ore[i]=q[0]})
    hubs(hub).concat([hub-1,hub-1-W]).forEach(function(i){delete ore[i]})
    return {ore:ore,hub:hub,b:{},cash:260,order:0,got:0,open:{belt:1,drill:1},total:{},time:0,sold:0}
  }
  function hubs(h){return [h,h+1,h-W,h-W+1]}
  liveSaves()
  me=bigLoad(96)||fresh()
  // Online: everybody builds on the same map, and the first one to reach the goal wins.
  function report(now,goal){
    live.mine={p:limit(now/goal*100,0,100)}
    o.net.live({p:R(live.mine.p)})
    if(now>=goal)o.net.finish(tick)
  }
  // Factories that had finished every earlier order go on with the new ones.
  if(me.order>10)me.open.battery=1
  function store(){bigSave(96,me)}
  function isHub(i){return hubs(me.hub).indexOf(i)>=0}
  function next(i,d){var x=i%W,y=F(i/W);if(d==0&&x==W-1||d==2&&x==0||d==1&&y==H-1||d==3&&y==0)return -1;return i+steps[d]}
  function count(q){var n=0;for(var k in q)n+=q[k];return n}
  // Whether a field takes an item right now; with put it also takes it.
  function give(i,item,from,put){
    if(i<0)return false
    if(isHub(i)){if(put)deliver(item);return true}
    var b=me.b[i]
    if(!b)return false
    if(b.k=='belt'){
      if(b.item||next(i,b.d)==from)return false
      if(put){b.item=item;b.p=0;b.from=from}
      return true
    }
    if(b.k=='split'){if(b.item)return false;if(put){b.item=item;b.p=0;b.from=from}return true}
    if(b.k=='box'){b.in=b.in||{};if(count(b.in)>=60)return false;if(put)b.in[item]=(b.in[item]||0)+1;return true}
    if(b.k=='oven'){
      b.in=b.in||{}
      var ok=item=='ironore'||item=='copperore'||me.open.steel&&(item=='iron'||item=='coal')
      // A furnace keeps to one kind of work until it is empty.
      if(!ok||(b.in[item]||0)>=4)return false
      if((item=='iron'||item=='coal')&&(b.in.ironore||b.in.copperore)||(item=='ironore'||item=='copperore')&&(b.in.iron||b.in.coal)||item=='ironore'&&b.in.copperore||item=='copperore'&&b.in.ironore)return false
      if(put)b.in[item]=(b.in[item]||0)+1
      return true
    }
    if(b.k=='shop'){
      b.in=b.in||{}
      var need=b.r&&recipes[b.r][0][item]
      if(!need||(b.in[item]||0)>=need*2+2)return false
      if(put)b.in[item]=(b.in[item]||0)+1
      return true
    }
    return false
  }
  function deliver(item){
    me.total[item]=(me.total[item]||0)+1
    me.cash+=items[item][2];me.sold+=items[item][2]
    var q=orders[me.order]
    if(q&&q[0]==item&&++me.got>=q[1]){
      me.cash+=q[2];q[3].forEach(function(k){me.open[k]=1});me.order++;me.got=0
      sound('win');say(duo('Zamówienie gotowe! Premia ','Order complete! Bonus ')+q[2])
    }
  }
  function work(b,i){
    var r,k
    if(b.k=='drill'){if(b.out)return;b.t=(b.t||0)+1;if(b.t>=48){b.t=0;b.out=me.ore[i]}}
    if(b.k=='oven'){
      b.in=b.in||{}
      if(!b.job&&!b.out){if(b.in.ironore){b.in.ironore--;b.job='iron'}else if(b.in.copperore){b.in.copperore--;b.job='copper'}else if(b.in.iron>=2&&b.in.coal){b.in.iron-=2;b.in.coal--;b.job='steel'}b.t=0}
      if(b.job&&++b.t>=(b.job=='steel'?80:44)){b.out=b.job;b.job=null;b.t=0}
    }
    if(b.k=='shop'&&b.r){
      r=recipes[b.r];b.in=b.in||{}
      if(!b.job&&!b.left){for(k in r[0])if((b.in[k]||0)<r[0][k])return;for(k in r[0])b.in[k]-=r[0][k];b.job=b.r;b.t=0}
      if(b.job&&++b.t>=r[2]){b.left=r[1];b.out=b.job;b.job=null;b.t=0}
    }
  }
  function pushOut(b,i){
    var to=next(i,b.d)
    if(!b.out||!give(to,b.out,i,false))return
    give(to,b.out,i,true)
    if(b.left&&--b.left)return
    b.out=null
  }
  // An arm takes from the field behind it and puts on the field in front.
  function takeFrom(i,wish){
    var b=me.b[i],k
    if(!b)return null
    if((b.k=='belt'||b.k=='split')&&b.item&&b.p>.35&&wish(b.item)){k=b.item;b.item=null;return k}
    if(b.out&&wish(b.out)){k=b.out;if(!(b.left&&--b.left))b.out=null;return k}
    if(b.k=='box'&&b.in)for(k in b.in)if(b.in[k]&&wish(k)){b.in[k]--;return k}
    return null
  }
  function simulate(){
    var v=me.open.fast?.11:.075
    me.time++
    var list=Object.keys(me.b)
    for(var n=0;n<list.length;n++){
      var i=+list[n],b=me.b[i]
      if(b.k=='belt'&&b.item){
        b.p=M.min(1,b.p+v)
        if(b.p>=1){var to=next(i,b.d);if(give(to,b.item,i,false)){give(to,b.item,i,true);b.item=null}}
      }else if(b.k=='split'&&b.item){
        b.p=M.min(1,b.p+v)
        if(b.p>=1)for(var s=0;s<3;s++){b.turn=((b.turn||0)+1)%3;var d=(b.d+[0,1,3][b.turn])%4,z=next(i,d);if(z!=b.from&&give(z,b.item,i,false)){give(z,b.item,i,true);b.item=null;break}}
      }else if(b.k=='arm'){
        if(!b.hold){if(b.a>0)b.a=M.max(0,b.a-.07);else{var back=next(i,(b.d+2)%4),front=next(i,b.d);var got=back>=0?takeFrom(back,function(k){return give(front,k,i,false)}):null;if(got){b.hold=got;b.a=0}}}
        else{b.a=M.min(1,(b.a||0)+.07);if(b.a>=1&&give(next(i,b.d),b.hold,i,false)){give(next(i,b.d),b.hold,i,true);b.hold=null}}
      }else{work(b,i);if(b.k!='box')pushOut(b,i)}
    }
  }
  function place(i,k,d){
    var b=me.b[i]
    if(isHub(i))return false
    if(k=='clear'){if(b){me.cash+=F(makes[b.k][1]*.75);delete me.b[i];sound('tap')}return true}
    if(b){if(b.k==k){b.d=d;return true}if(b.k!='belt'||k=='belt')return false}
    if(k=='drill'&&!me.ore[i]){say('Wiertnicę stawia się na złożu.');return false}
    if(me.cash<makes[k][1]){say('Za mało pieniędzy.');return false}
    me.cash-=makes[k][1]
    me.b[i]={k:k,d:d}
    if(k=='shop')me.b[i].r=Object.keys(recipes).filter(function(r){return me.open[r]})[0]
    sound('tap');return true
  }
  o.probe=function(){return {me:me,place:place,run:simulate,items:items,recipes:recipes,orders:orders,W:W,H:H,give:give,next:next,isHub:isHub}}
  o.menu=function(){askAgain('Zbudować fabrykę od nowa? Obecna zniknie.',function(){me=fresh();store();info=null})}
  o.hint=function(){say(!Object.keys(me.b).length?'Postaw wiertnicę na szarym złożu i poprowadź od niej taśmę do centrali.':'Maszyna oddaje wyrób w stronę strzałki. Ramię przenosi rzeczy z pola za sobą na pole przed sobą.')}
  o.step=function(){
    if(o.net){speed=2;report(me.order+me.got/(orders[me.order]||[0,1])[1]*.99,4)}
    for(var n=0;n<speed;n++)simulate()
    if(tick%150==0)store()
    if(speed)dirty=true
  }
  // On an upright phone the map is turned, so its long side fills the screen.
  function col(i){return full()?F(i/W):i%W}
  function row(i){return full()?i%W:F(i/W)}
  function turn(d){return full()?PI/2-angle[d]:angle[d]}
  function spread(){return mapZone(X0,Y0,H*T,W*T,340)}
  function field(x,y){
    if(full()){var p=unzone(spread(),x,y);x=p[0];y=p[1]}
    var i=F((x-X0)/T),j=F((y-Y0)/T)
    if(full()){var z=i;i=j;j=z}
    return i<0||j<0||i>=W||j>=H?-1:j*W+i
  }
  o.input=function(t,x,y){
    if(info!==null)return
    var i=field(x,y)
    if(t==2){if(drag!==null)store();drag=last=null;return}
    if(i<0)return
    if(!t){
      drag=last=i
      if(tool=='look'){var b=me.b[i];if(b&&b.k=='shop')info=i;else if(b)say(describe(b));else if(me.ore[i])say(items[me.ore[i]][0][lang]);return}
      place(i,tool,dir);return
    }
    if(drag===null||i==last)return
    if(tool=='clear'){place(i,'clear');last=i;return}
    if(tool!='belt')return
    // A belt follows the finger and turns with it.
    var q=last,guard=0
    while(q!=i&&guard++<30){
      var dx=i%W-q%W,dy=F(i/W)-F(q/W),d=A(dx)>=A(dy)?(dx>0?0:2):(dy>0?1:3),z=next(q,d)
      if(z<0)break
      dir=d
      if(me.b[q]&&me.b[q].k=='belt')me.b[q].d=d
      if(!isHub(z)&&!me.b[z])place(z,'belt',d)
      q=z
    }
    last=i
  }
  function describe(b){var s=makes[b.k][0][lang];if(b.in)for(var k in b.in)if(b.in[k])s+='  '+items[k][0][lang]+' '+b.in[k];if(b.out)s+=duo('  gotowe: ','  ready: ')+items[b.out][0][lang];return s}
  function thing(k,x,y,s){
    var q=items[k],col=q[1]
    if(q[3]==0){dot(x-s*.2,y+s*.1,s*.32,col);dot(x+s*.2,y+s*.12,s*.28,col);dot(x,y-s*.2,s*.3,col)}
    else if(q[3]==1){c.fillStyle=col;c.beginPath();c.moveTo(x-s*.5,y+s*.28);c.lineTo(x-s*.32,y-s*.28);c.lineTo(x+s*.32,y-s*.28);c.lineTo(x+s*.5,y+s*.28);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1.5;c.stroke()}
    else if(q[3]==2){for(var i=0;i<4;i++){var a=i*PI/4;line(x-cos(a)*s*.5,y-sin(a)*s*.5,x+cos(a)*s*.5,y+sin(a)*s*.5,col,s*.2)}dot(x,y,s*.34,col);dot(x,y,s*.13,navy)}
    else if(q[3]==3){c.strokeStyle=col;c.lineWidth=s*.17;c.beginPath();c.arc(x,y,s*.34,0,TA);c.stroke()}
    else if(q[3]==4){box(x-s*.42,y-s*.34,s*.84,s*.68,col,2,'rgba(0,0,0,.4)');line(x-s*.25,y,x+s*.25,y,white,1.5);line(x,y-s*.2,x,y+s*.2,white,1.5)}
    else if(q[3]==5){box(x-s*.4,y-s*.3,s*.65,s*.6,col,3);box(x+s*.2,y-s*.1,s*.3,s*.2,'#cfd8e6')}
    else{box(x-s*.34,y-s*.1,s*.68,s*.5,col,3);box(x-s*.25,y-s*.48,s*.5,s*.36,white,3);dot(x-s*.1,y-s*.3,s*.07,navy);dot(x+s*.1,y-s*.3,s*.07,navy)}
  }
  o.draw=function(){
    var end=boardEnd()
    o.info=duo('Pieniądze ','Money ')+me.cash
    box(128,78,768,end-74,'#16202f')
    if(full()){var z=spread();zone(z.x,z.y,z.k,z.sx,z.sy,map);panel(z.end+6,end)}else{map();panel()}
    if(info!==null)middle(130,560,choice)
  }
  function map(){
    var i,x,y
    for(i=0;i<W*H;i++){
      x=X0+col(i)*T;y=Y0+row(i)*T
      box(x,y,T-1,T-1,(i+F(i/W))%2?'#2a3a4c':'#2d3e51')
      if(me.ore[i]){var k=items[me.ore[i]][1];dot(x+14,y+16,7,k);dot(x+31,y+20,8,k);dot(x+20,y+33,7,k)}
    }
    Object.keys(me.b).forEach(function(q){
      var b=me.b[q],x=X0+col(q)*T,y=Y0+row(q)*T,X=x+23,Y=y+23,a=turn(b.d)
      if(b.k=='belt'||b.k=='split'){
        box(x+1,y+1,T-3,T-3,b.k=='split'?'#6a5a8a':'#4a5568',5)
        c.save();c.translate(X,Y);c.rotate(a);var s=speed?(me.time*.8)%15:0;c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=3;for(var n=-1;n<2;n++){var z=n*15+s-7;if(A(z)>18)continue;c.beginPath();c.moveTo(z-4,-8);c.lineTo(z+4,0);c.lineTo(z-4,8);c.stroke()}c.restore()
      }else if(b.k=='arm'){
        dot(X,Y,13,'#3a475e');dot(X,Y,8,gold);var u=(b.a||0)*2-1,ax=X+cos(a)*u*30,ay=Y+sin(a)*u*30;if(A(u)<.5){ax+=sin(a)*12;ay-=cos(a)*12}line(X,Y,ax,ay,gold,6);dot(ax,ay,6,'#ffe9a8')
      }else{
        box(x+2,y+2,T-5,T-5,{drill:'#8a6a3a',oven:'#a8483a',shop:'#3a6ab0',box:'#8a6a4a'}[b.k],7,'rgba(255,255,255,.35)')
        if(b.k=='drill'){c.save();c.translate(X,Y);c.rotate(me.time*.12);line(-10,0,10,0,'#e4e9f2',6);line(0,-10,0,10,'#e4e9f2',6);c.restore()}
        if(b.k=='oven')dot(X,Y+2,11,b.job?me.time%10<5?'#ffb03a':'#ff7a2c':'#4a1f1a')
        if(b.k=='shop'&&b.r)thing(b.r,X,Y,28)
        if(b.k=='box')txt(count(b.in||{})+'',X,Y,18)
        if(b.job)meter(x+5,y+T-11,T-12,5,b.t/(b.k=='shop'?recipes[b.r][2]:b.job=='steel'?80:44),mint)
        if(b.k!='box')arrow(X+cos(a)*19,Y+sin(a)*19,a,gold,7)
      }
    })
    // Items move on top of the belts.
    Object.keys(me.b).forEach(function(q){
      var b=me.b[q],x=X0+col(q)*T+23,y=Y0+row(q)*T+23
      if(b.k=='arm'&&b.hold){var a=turn(b.d),u=(b.a||0)*2-1,ax=x+cos(a)*u*30,ay=y+sin(a)*u*30;if(A(u)<.5){ax+=sin(a)*12;ay-=cos(a)*12}thing(b.hold,ax,ay,18)}
      if(!b.item)return
      var p=b.p,fx=b.from>=0?col(b.from)-col(q):0,fy=b.from>=0?row(b.from)-row(q):0,ix,iy
      if(p<.5){ix=x+fx*T*(.5-p);iy=y+fy*T*(.5-p)}else{ix=x+cos(turn(b.d))*T*(p-.5);iy=y+sin(turn(b.d))*T*(p-.5)}
      thing(b.item,ix,iy,20)
    })
    var hx=X0+col(me.hub-W)*T,hy=Y0+row(me.hub-W)*T
    box(hx+2,hy+2,T*2-5,T*2-5,'#23806a',14,mint);var q=orders[me.order];txt(duo('Centrala','Hub'),hx+46,hy+30,18)
    if(q)thing(q[0],hx+46,hy+62,30);else txt('★',hx+46,hy+62,34,gold)
  }
  function panel(top,end){
    var q=orders[me.order]
    var list=['belt','drill','oven','arm','shop','split','box'],keys=list.map(function(k){var can=me.open[k];return [can?makes[k][0][lang]:'?',function(){if(!can)return say('Odblokujesz to, wykonując zamówienia.');tool=k},tool==k?gold:can?null:'#232c3e',can?makes[k][1]+'':duo('zamów.','orders')]})
    function pace(){speed=speed==1?3:speed==3?0:1}
    if(top){
      box(132,top,760,66,'#22314a',12)
      if(q){thing(q[0],166,top+33,36);txt(duo('Zamówienie ','Order ')+(me.order+1)+': '+items[q[0]][0][lang]+'  '+me.got+' / '+q[1],196,top+22,24,white,'left',500);txt(duo('premia ','bonus ')+q[2],880,top+22,22,gold,'right',180);meter(196,top+44,684,10,me.got/q[1],mint)}
      else txt(duo('Wszystkie zamówienia wykonane! Sprzedano za ','All orders complete! Sold for ')+me.sold,512,top+33,24,gold,'center',740)
      var h=M.min(96,(end-top-74)/3)
      keyRows(keys.concat([[duo('Kierunek','Direction'),function(){dir=(dir+1)%4}],[duo('Usuń','Erase'),function(){tool='clear'},tool=='clear'?gold:null],[duo('Info','Info'),function(){tool='look'},tool=='look'?gold:null],[speed==1?'▶':speed==3?'▶▶':duo('Pauza','Paused'),pace,speed?mint:null]]),4,top+74,end)
      box(132+3*190,top+74+h,183,h-7,'#304568',12,'rgba(255,255,255,.28)');arrow(132+3*190+91,top+74+h*1.5-3,turn(dir),gold,24)
      return
    }
    box(132,652,760,34,'#22314a',9)
    if(q){thing(q[0],154,669,22);txt(duo('Zamówienie ','Order ')+(me.order+1)+': '+items[q[0]][0][lang]+'  '+me.got+' / '+q[1],174,670,18,white,'left',330);txt(duo('premia ','bonus ')+q[2]+(q[3].length?duo('   nowe: ','   new: ')+q[3].map(function(k){return k=='fast'?duo('szybsze taśmy','faster belts'):makes[k]?makes[k][0][lang]:items[k][0][lang]}).join(', '):''),880,670,16,gold,'right',370)}
    else txt(duo('Wszystkie zamówienia wykonane! Sprzedano za ','All orders complete! Sold for ')+me.sold,512,670,18,gold)
    keys.forEach(function(q,i){slab(132+i*81,690,77,74,q[0],q[1],q[2],q[3])})
    box(699,690,50,74,'#304568',12);arrow(724,727,angle[dir],gold,18);hit(699,690,50,74,function(){dir=(dir+1)%4})
    slab(753,690,68,35,duo('Usuń','Erase'),function(){tool='clear'},tool=='clear'?gold:null);slab(753,729,68,35,duo('Info','Info'),function(){tool='look'},tool=='look'?gold:null)
    slab(825,690,67,74,speed==1?'▶':speed==3?'▶▶':'II',pace,speed?mint:null)
  }
  function choice(){
    var b=me.b[info]
    if(!b){info=null;return}
      box(188,130,648,430,fade,24,'#8894bb');txt(duo('Co ma robić ten montaż?','What should this assembler make?'),512,166,24,gold)
      Object.keys(recipes).forEach(function(k,i){
        var can=me.open[k],y=188+i*38,r=recipes[k]
        box(208,y,608,35,b.r==k?'#2f6a4a':can?'#304568':'#232c3e',10)
        if(!can)return txt(duo('jeszcze zamknięte','still locked'),512,y+18,16,'#7d8ba3')
        thing(k,234,y+17,24);txt(items[k][0][lang]+(r[1]>1?' ×'+r[1]:''),256,y+18,18,white,'left');txt(Object.keys(r[0]).map(function(z){return r[0][z]+' × '+items[z][0][lang]}).join(',  '),800,y+18,16,gold,'right',380)
        hit(208,y,608,35,function(){b.r=k;b.in={};b.job=null;b.out=null;b.left=0;info=null;sound('tap');store()})
      })
      slab(402,500,220,48,duo('Zamknij','Close'),function(){info=null},gold)
  }
}
