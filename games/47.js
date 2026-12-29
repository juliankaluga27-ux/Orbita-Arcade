games[47]=function(o){
  // Hills are straight pieces between points 64 apart; the start and the landing pad are flat.
  var hills=seq(17,function(i){return 610+rand(110)-(i>3&&i<13?rand(60+L*9):0)}),pad=9+rand(5),me,gems=[],cans=[],rocks=[],safe=null,flame=0,steer=0,push=false
  hills[0]=hills[1]=hills[2]=690
  hills[pad+1]=hills[pad+2]=hills[pad]
  var G=.075+L*.004
  function ground(x){
    var i=limit(F(x/64),0,15),t=(x-i*64)/64
    return hills[i]+(hills[i+1]-hills[i])*t
  }
  function peak(a,b){
    var top=999
    for(var x=M.min(a,b)-30;x<=M.max(a,b)+30;x+=16)top=M.min(top,ground(limit(x,0,1023)))
    return top
  }
  for(var i=0;i<3+F(L/2);i++){
    var gx=170+(i*(780/(3+F(L/2))))+rand(70)
    gems.push([gx,190+rand(M.max(40,ground(gx)-300))])
  }
  for(i=0;i<2;i++)cans.push([300+i*420+rand(90),170+rand(150)])
  for(i=0;i<F(L/3);i++)rocks.push({x:200+rand(600),y:200+i*110+rand(60),v:(rand(2)?1:-1)*(1+L*.08),r:20+rand(8)})
  function fresh(){
    me={x:80,y:674,u:0,v:0,fuel:me?M.max(me.fuel,70):100,on:true,safe:40}
  }
  fresh()
  o.lives=3
  o.live=true
  o.probe=function(){return {me:me,gems:gems,cans:cans,rocks:rocks,pad:[pad*64+64,hills[pad]],peak:peak,G:G}}
  o.fly=function(side,up){steer=side;push=up;o.auto=true;o.run=true}
  o.input=function(){o.run=true}
  function crash(){
    burst(me.x,me.y)
    sound('lose')
    if(--o.lives<=0)return end(false)
    say('Statek rozbity! Ląduj powoli i na płaskim.')
    fresh()
  }
  o.step=function(){
    if(!o.run)return
    if(!o.auto){
      steer=0
      push=false
      heldKeys().forEach(function(X){if(X<163)steer=-1;else if(X<550)steer=1;else push=true})
    }
    if(me.safe)me.safe--
    var power=me.fuel>0
    flame=power&&push?1:0
    if(power&&push){me.v-=.2;me.fuel-=.2;me.on=false}
    if(power&&steer&&!me.on){me.u+=steer*.085;me.fuel-=.05}
    if(!me.on){
      me.v+=G
      me.u*=.995
      me.x+=me.u
      me.y+=me.v
      if(me.x<16||me.x>1008){me.x=limit(me.x,16,1008);me.u*=-.4}
      if(me.y<94){me.y=94;me.v=.2}
    }
    rocks.forEach(function(q){
      q.x+=q.v
      if(q.x<30||q.x>994)q.v=-q.v
      if(!me.safe&&dist(q.x-me.x,q.y-me.y)<q.r+15){
        me.u=(me.x-q.x)*.08
        me.v=(me.y-q.y)*.08
        me.fuel=M.max(0,me.fuel-10)
        me.safe=30
        sound('lose')
        say('Meteoryt! Tracisz trochę paliwa.')
      }
    })
    gems=gems.filter(function(q){if(dist(q[0]-me.x,q[1]-me.y)<34){burst(q[0],q[1]);return false}return true})
    cans=cans.filter(function(q){if(dist(q[0]-me.x,q[1]-me.y)<34){me.fuel=M.min(100,me.fuel+40);sound('point');return false}return true})
    var floor=M.min(ground(me.x-13),ground(me.x+13))-16
    if(!me.on&&me.y>=floor){
      var flat=ground(me.x-13)==ground(me.x+13)
      if(!flat||me.v>2.5||A(me.u)>1.5)return crash()
      me.y=floor
      me.u=me.v=0
      me.on=true
      if(me.x>pad*64&&me.x<pad*64+128){
        if(!gems.length){o.penalty=3-o.lives;return end(true)}
        say('Zbierz najpierw wszystkie kryształy.')
      }
    }
    if(me.fuel<=0&&me.on)crash()
  }
  o.draw=function(){
    o.info='Kryształy  '+gems.length+'    Statki  '+o.lives
    box(0,72,1024,696,grad(72,696,['#10143a','#2b1236','#0e2a38'][L%3],['#38306e','#7a3550','#1f6a6d'][L%3]))
    for(var i=0;i<40;i++)dot(i*397%1024,80+i*211%430,1+i%2,'rgba(255,255,255,.6)')
    dot(870,170,46,['#d9c7ff','#ffc58a','#b7ffe6'][L%3])
    dot(854,158,9,'rgba(0,0,0,.12)')
    c.fillStyle=['#5b4d92','#94495c','#2e8580'][L%3]
    c.beginPath()
    c.moveTo(0,768)
    hills.forEach(function(y,i){c.lineTo(i*64,y)})
    c.lineTo(1024,768)
    c.fill()
    hills.forEach(function(y,i){if(i)line(i*64-64,hills[i-1],i*64,y,'rgba(255,255,255,.4)',3)})
    box(pad*64+4,hills[pad]-5,120,9,gems.length?'#8a94ab':mint,4)
    txt(gems.length?'baza':'ląduj',pad*64+64,hills[pad]+22,18,white)
    gems.forEach(function(q){bonusIcon('gem',q[0],q[1],17+sin(tick*.15)*2)})
    cans.forEach(function(q){box(q[0]-11,q[1]-15,22,30,red,5,white);txt('P',q[0],q[1]+1,17,white)})
    rocks.forEach(function(q){dot(q.x,q.y,q.r,'#7b7288');dot(q.x-5,q.y-4,q.r*.3,'#5c5469')})
    if(!me.safe||me.safe%6<4){
      if(flame){c.fillStyle=tick%2?gold:red;c.beginPath();c.moveTo(me.x-8,me.y+10);c.lineTo(me.x,me.y+27+tick%3*4);c.lineTo(me.x+8,me.y+10);c.fill()}
      line(me.x-10,me.y+6,me.x-14,me.y+16,white,3)
      line(me.x+10,me.y+6,me.x+14,me.y+16,white,3)
      dot(me.x,me.y,14,'#e9eefc')
      dot(me.x,me.y-3,7,'#4fb7ff')
    }
    box(30,92,204,20,navy,8,white)
    if(me.fuel>0)box(32,94,me.fuel*2,16,me.fuel<25?red:gold,6)
    txt('Paliwo',132,103,14,me.fuel<45?white:navy)
    if(!me.on)txt(me.v>2.5||A(me.u)>1.5?'Za szybko':'Bezpieczna prędkość',250,102,18,me.v>2.5||A(me.u)>1.5?red:mint,'left')
    paintPads(touchPanel[47])
  }
  o.hint=function(){say('Krótkie naciśnięcia ciągu wystarczą. Napis u góry pokazuje, czy prędkość jest dobra do lądowania.')}
}
