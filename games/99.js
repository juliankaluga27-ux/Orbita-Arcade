// A spaceship crew: orders come from everyone, each one is for a control on your own panel. Two bots fly with you.
games[99]=function(o){
  liveSaves()
  var lang=english()?1:0,all=bigLoad(99)||{best:0,done:0,clean:0,level:1},view='new',sector=0,hull=100,panel=[],orders=[],left=0,need=0,pause=0,slips=0,made=0,flash=0,good=0,warp=0,held=null,R1=dice(1),shots=0
  var crew=[duo('Kapitan Runo','Captain Runo'),duo('Inżynierka Mila','Engineer Mila'),duo('Robot Bron','Robot Bron')],tint=['#ffcf50','#ff8ad8','#55efd1']
  var words=duo('Pompa|Wentylator|Radar|Osłona|Silnik|Reaktor|Światła|Antena|Filtr|Kotwica|Grzejnik|Kompas|Syrena|Chłodnica|Laser|Żagiel|Turbina|Magnes|Skaner|Śluza|Toster|Czajnik|Dzwonek|Parasol|Wycieraczki|Budzik','Pump|Fan|Radar|Shield|Engine|Reactor|Lights|Antenna|Filter|Anchor|Heater|Compass|Siren|Cooler|Laser|Sail|Turbine|Magnet|Scanner|Airlock|Toaster|Kettle|Bell|Umbrella|Wipers|Alarm Clock').split('|')
  function newSector(){
    sector++;R1=dice(o.net?(o.net.seed+sector*613)%1000000:1+rand(99999));slips=0;made=0;orders=[];need=8+sector*2;left=need;warp=60;shots=0
    var names0=words.slice(),n=sector<3?6:8
    for(var i=names0.length-1;i>0;i--){var j=R1(i+1),t=names0[i];names0[i]=names0[j];names0[j]=t}
    // Kinds: 0 button, 1 switch, 2 slider 0-4
    panel=seq(n,function(i){var k=i<2?0:i<4?1:i<6?2:R1(3);return {n:names0[i],k:k,v:k==2?R1(5):k==1?R1(2):0,p:0}})
    for(i=panel.length-1;i>0;i--){j=R1(i+1);t=panel[i];panel[i]=panel[j];panel[j]=t}
    if(o.net){
      // Everyone gets other controls. All devices know all panels, so an order can speak about any of them.
      need=left=6+sector*2+o.net.count*2
      var pool=names0.concat()
      panels=seq(o.net.count,function(p){
        var m=sector<3?4:6
        return seq(m,function(i){var k=i<1?0:i<2?1:i<3?2:R1(3);return {n:pool[(p*m+i)%pool.length],k:k,v:k==2?R1(5):k==1?R1(2):0,p:0,o:p,i:i}})
      })
      panel=panels[o.net.side]
      ready=0
    }
    view='fly';o.live=true
  }
  var panels=[],orderId=0,ready=0
  o.netEvent=function(type,d,i,own){
    if(d.s!==sector&&type!='sector')return
    if(type=='order'){var q=panels[d.o][d.i];orders.push({id:d.id,c:q,to:d.to,show:d.w,who:orders.length%3,t:d.t,all:d.t,text:wording(q,d.to)})}
    if(type=='set'){
      q=panels[i][d.i];if(!own)q.v=d.v
      q.p=8
      for(var k=0;k<orders.length;k++)if(orders[k].c===q&&(q.k==0||q.v==orders[k].to)){orders.splice(k,1);made++;good=10;left--;sound('point');break}
      if(left<=0&&view=='fly'){hull=M.min(100,hull+15);view='port';ready=tick;sound('win')}
    }
    if(type=='slip'||type=='late'){
      if(type=='late')orders=orders.filter(function(z){return z.id!=d.id})
      if(view!='fly')return
      hull=M.max(0,hull-(type=='late'?10:3));slips++;flash=10;sound('lose')
      if(hull<=0){view='end';o.net.places(o.net.names.map(function(){return [1,sector]}));say(both('Statek wraca do naprawy.','The ship returns for repairs.'))}
    }
    if(type=='sector'&&d.s==sector+1)newSector()
  }
  function online(){
    if(flash)flash--;if(good)good--
    panel.forEach(function(q){if(q.p)q.p--})
    if(view=='port'){if(o.net.host()&&tick-ready>110&&o.next!=sector){o.next=sector;o.net.send('sector',{s:sector+1},true)}return}
    if(view!='fly')return
    if(warp){warp--;return}
    orders.forEach(function(q){q.t--})
    if(!o.net.host())return
    orders.forEach(function(q){if(q.t<=0&&!q.late){q.late=1;o.net.send('late',{s:sector,id:q.id},true)}})
    var here=o.net.names.map(function(n,i){return i}).filter(function(i){return o.net.here(i)}),many=M.min(left,here.length+(sector>4?1:0))
    if(orders.length<many&&tick%30==0){
      var to=here[rand(here.length)],q=panels[to][rand(panels[to].length)],v=0
      if(orders.some(function(z){return z.c===q}))return
      if(q.k==1)v=q.v?0:1
      if(q.k==2){v=rand(4);if(v>=q.v)v++}
      // The order is shown to somebody else whenever possible.
      var others=here.filter(function(i){return i!=to}),w=others.length&&rand(5)?others[rand(others.length)]:to
      o.net.send('order',{s:sector,id:++orderId,o:to,i:q.i,to:v,w:w,t:R(M.max(9,17-sector*.6)*30)},true)
    }
  }
  function seconds(){return M.max([6.5,4.6,3.2][all.level],[14,11,8.5][all.level]-sector*.5)}
  function order(){
    var busy=orders.map(function(q){return q.c}),free=panel.filter(function(q){return busy.indexOf(q)<0})
    if(!free.length)return
    var q=free[rand(free.length)],to=0
    if(q.k==1)to=q.v?0:1
    if(q.k==2){to=rand(4);if(to>=q.v)to++}
    orders.push({c:q,to:to,who:rand(3),t:seconds()*30,all:seconds()*30,text:wording(q,to)})
  }
  function wording(q,to){
    return (q.k==0?q.n+duo(': naciśnij!',': press!'):q.k==1?q.n+(to?duo(': włącz!',': on!'):duo(': wyłącz!',': off!')):q.n+duo(': ustaw na ',': set to ')+to+'!')
  }
  function slip(v){hull=M.max(0,hull-v);slips++;flash=10;sound('lose');if(hull<=0){view='end';o.live=false;all.best=M.max(all.best,sector-1);bigSave(99,all)}}
  function check(q){
    for(var i=0;i<orders.length;i++)if(orders[i].c===q&&(q.k==0||q.v==orders[i].to)){
      orders.splice(i,1);made++;all.done++;good=10;sound('point')
      if(--left<=0){
        hull=M.min(100,hull+15);all.best=M.max(all.best,sector);if(!slips)all.clean++
        bigSave(99,all);view='port';o.live=false;sound('win')
      }
      return true
    }
    return false
  }
  function use(q,v){
    if(view!='fly'||warp)return
    if(o.net){
      q.p=8
      if(q.k==2&&q.v==v)return
      if(q.k==1)q.v=q.v?0:1
      if(q.k==2)q.v=v
      sound('tap')
      if(q.k==0&&!orders.some(function(z){return z.c===q}))return o.net.send('slip',{s:sector},true)
      return o.net.send('set',{s:sector,i:q.i,v:q.v},true)
    }
    q.p=8
    if(q.k==0){if(!check(q)){sound('tap');slip(4)}}
    else{if(q.k==1)q.v=q.v?0:1;else{if(q.v==v)return;q.v=v}sound('tap');check(q)}
  }
  function begin(){sector=0;hull=100;newSector()}
  o.probe=function(){return {view:view,panel:panel,orders:orders,use:use,begin:begin,next:newSector,hull:hull,sector:sector,all:all,need:need,left:left}}
  o.menu=function(){view='new';o.live=false}
  o.hint=function(){say('Czytaj polecenia u góry. Nie naciskaj przycisków bez potrzeby, bo statek się uszkodzi.')}
  o.cancelInput=function(){held=null}
  o.step=function(){
    if(o.net)return online()
    if(view!='fly')return
    if(flash)flash--;if(good)good--
    panel.forEach(function(q){if(q.p)q.p--})
    if(warp){warp--;return}
    orders.forEach(function(q){q.t--})
    var late=orders.filter(function(q){return q.t<=0})
    if(late.length){orders=orders.filter(function(q){return q.t>0});slip(12);if(view!='fly')return}
    var many=sector<2?1:sector<6?2:3
    if(orders.length<M.min(many,left)&&(!orders.length||tick%40==0))order()
  }
  function spot(i){
    var tall=full(),cols=tall?2:4,rows=M.ceil(panel.length/cols),top=tall?430:360,w=760/cols,h=M.min(tall?250:200,(boardEnd()-top)/rows)
    return {x:132+i%cols*w,y:top+F(i/cols)*h,w:w-10,h:h-10}
  }
  o.input=function(t,x,y,a,k){
    if(view!='fly')return
    if(t==2){held=null;return}
    if(t==0){
      panel.forEach(function(q,i){
        var b=spot(i)
        if(x<b.x||y<b.y||x>b.x+b.w||y>b.y+b.h)return
        if(q.k<2)use(q);else held=i
      })
    }
    if(held!==null){b=spot(held);use(panel[held],limit(F((x-b.x-8)/(b.w-16)*5),0,4))}
    var b
  }
  function control(q,b){
    box(b.x,b.y+4,b.w,b.h,'rgba(0,0,0,.4)',16);box(b.x,b.y,b.w,b.h,'#26364f',16,'rgba(255,255,255,.2)')
    txt(q.n,b.x+b.w/2,b.y+b.h*.2,M.min(27,b.h*.17),white,'center',b.w-20)
    var x=b.x+b.w/2,y=b.y+b.h*.63,r=M.min(b.h*.27,b.w*.2)
    if(q.k==0){dot(x,y+6,r+4,'#101a2c');dot(x,y+(q.p?4:0),r,q.p?'#ff8a80':red);dot(x-r*.3,y-r*.3+(q.p?4:0),r*.2,'rgba(255,255,255,.5)')}
    if(q.k==1){
      var w=M.min(b.w*.6,r*3)
      box(x-w/2,y-r*.7,w,r*1.4,q.v?'#2f8a5a':'#3a4254',r*.7,'rgba(255,255,255,.3)');dot(q.v?x+w/2-r*.7:x-w/2+r*.7,y,r*.58,q.v?mint:'#aab4c6');txt(q.v?duo('WŁ.','ON'):duo('WYŁ.','OFF'),q.v?x-w*.18:x+w*.17,y+1,M.min(20,r*.5),white)
    }
    if(q.k==2){
      var W=b.w-16,s=W/5
      for(var i=0;i<5;i++){box(b.x+8+i*s+2,y-r*.75,s-4,r*1.5,i==q.v?gold:'#3a4a68',9);txt(i+'',b.x+8+i*s+s/2,y+1,M.min(30,r*.9),i==q.v?navy:'#c9d6ea')}
    }
  }
  function sky(top,h){
    box(128,top,768,h,'#070b1a')
    c.save();c.beginPath();c.rect(128,top,768,h);c.clip()
    for(var i=0;i<60;i++){var z=((i*37+tick*(warp?9:1.6))%100)/100,a=i*2.4,d=z*z*480;line(512+cos(a)*d,top+h/2+sin(a)*d,512+cos(a)*d*(warp?1.35:1.03),top+h/2+sin(a)*d*(warp?1.35:1.03),'rgba(200,220,255,'+(.2+z*.8)+')',1+z*2.5)}
    var s=1+sin(tick*.05)*.02;c.translate(512+sin(tick*.03)*16+(flash?flash%2*12-6:0),top+h*.56);c.scale(s*h/230,s*h/230)
    c.fillStyle='#8fa4c4';c.beginPath();c.moveTo(-90,34);c.lineTo(0,-26);c.lineTo(90,34);c.lineTo(0,18);c.fill();box(-22,-50,44,84,'#dfe8f5',20);dot(0,-26,13,'#3fb6ff');[-13,13].forEach(function(x){c.fillStyle='#7de8ff';c.beginPath();c.moveTo(x-8,34);c.lineTo(x,50+rand(18));c.lineTo(x+8,34);c.fill()})
    if(hull<45)for(i=0;i<3;i++)dot(-30+i*28,10-(tick+i*9)%26,8,'rgba(160,160,170,.6)')
    c.restore()
  }
  function options(){
    box(168,130,688,500,fade,28,'#8894bb')
    txt(duo('Statek w kosmosie','Spaceship Crew'),512,184,40,gold)
    lines(duo('Załoga woła polecenia, a Ty masz przed sobą przyciski, przełączniki i suwaki. Zrób, co trzeba, zanim minie czas. W każdym sektorze pulpit jest inny.','The crew shouts orders and you have buttons, switches and sliders. Do what they need before time runs out. Every sector has a new panel.'),512,240,620,23,white)
    txt(duo('Tempo','Pace'),512,394,22,mint);[duo('Spokojne','Calm'),duo('Normalne','Normal'),duo('Szalone','Wild')].forEach(function(s,i){slab(212+i*204,416,192,62,s,function(){all.level=i;bigSave(99,all)},all.level==i?gold:null)})
    slab(352,508,320,80,duo('Startuj','Lift off'),begin,mint,duo('rekord: sektor ','best: sector ')+all.best)
  }
  o.draw=function(){
    var end=boardEnd(),tall=full()
    o.info=view=='new'?duo('Rekord: sektor ','Best: sector ')+all.best:duo('Sektor ','Sector ')+sector+duo('    Kadłub ','    Hull ')+hull+'%'
    box(128,78,768,end-74,'#16233a')
    if(view=='new'){sky(78,end-74);return middle(130,630,options)}
    sky(78,tall?200:140)
    var y=tall?292:226
    meter(146,tall?250:200,300,14,hull/100,hull<35?red:mint);meter(578,tall?250:200,300,14,1-left/need,gold)
    var seen=o.net?orders.filter(function(q){return q.show==o.net.side}):orders
    if(o.net&&view=='fly'&&!warp&&!seen.length)txt(duo('Słuchaj kolegów: polecenia mogą być u nich.','Listen to the others: they may have your orders.'),512,y+50,24,'#c9d6ea')
    if(view=='fly'&&!warp)seen.forEach(function(q,i){
      var h=seen.length>1?(tall?126:124)/seen.length:tall?110:96,Y=y+i*h
      box(132,Y,760,h-6,'#101a2e',14,tint[q.who]);if(h>70){dot(172,Y+h/2-3,26,tint[q.who]);dot(163,Y+h/2-6,4,navy);dot(181,Y+h/2-6,4,navy);line(164,Y+h/2+7,180,Y+h/2+7,navy,3);txt(o.net?duo('Powiedz: ','Tell: ')+(q.c.o==o.net.side?duo('to Twoje!','this one is yours!'):o.net.names[q.c.o]):crew[q.who],214,Y+18,16,tint[q.who],'left')}
      txt(q.text,h>70?214:156,Y+(h>70?h*.5:h*.4),h>70?33:M.min(27,h*.5),white,'left',h>70?660:720);box(h>70?214:156,Y+h-18,(h>70?660:720)*M.max(0,q.t/q.all),7,q.t<q.all*.3?red:mint,3)
    })
    if(warp)txt(duo('Sektor ','Sector ')+sector,512,y+56,48,gold)
    panel.forEach(function(q,i){control(q,spot(i))})
    if(flash)box(128,78,768,end-74,'rgba(255,50,50,'+flash/40+')')
    if(good)box(128,78,768,end-74,'rgba(85,239,209,'+good/90+')')
    if(view=='port'||view=='end')middle(220,540,function(){
      var won=view=='port'
      box(198,220,628,320,fade,26,'#8894bb');txt(won?duo('Sektor ','Sector ')+sector+duo(' pokonany!',' crossed!'):duo('Statek wraca do naprawy','The ship returns for repairs'),512,280,38,won?gold:white,'center',580)
      txt(duo('Wykonane polecenia: ','Orders done: ')+made+duo('     Błędy: ','     Mistakes: ')+slips,512,342,25);txt(won?duo('Kadłub po naprawie: ','Hull after repairs: ')+hull+'%':duo('Rekord: sektor ','Best: sector ')+all.best,512,384,23,mint)
      if(o.net)return txt(won?duo('Lecimy dalej…','Flying on…'):'',512,470,27,gold)
      slab(232,440,272,70,won?duo('Następny sektor','Next sector'):duo('Jeszcze raz','Again'),won?newSector:begin,gold);slab(520,440,272,70,duo('Koniec lotu','End the flight'),o.menu)
    })
  }
  if(o.net)begin()
}
