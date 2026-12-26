games[41]=function(o){
  var shapes=[
    [[170,420],[190,220],[400,160],[640,170],[850,220],[860,430],[700,560],[340,570]],
    [[160,300],[280,160],[480,250],[680,160],[870,260],[850,480],[640,560],[480,460],[290,580],[160,470]],
    [[160,200],[420,160],[500,330],[620,170],[870,190],[870,500],[690,570],[560,450],[400,570],[170,540]],
    [[150,380],[230,170],[430,170],[430,370],[610,370],[620,170],[830,170],[880,400],[780,570],[270,570]],
    [[160,170],[560,160],[600,290],[360,330],[390,430],[660,410],[760,170],[890,220],[870,560],[520,570],[180,540]]
  ]
  var base=shapes[L%5],path=[],STEP=12
  // A closed smooth curve through the points, mirrored for later stages.
  base=base.map(function(q){return [L>4?1034-q[0]:q[0],q[1]+20]})
  if(L>4)base.reverse()
  for(var i=0;i<base.length;i++){
    var p=seq(4,function(k){return base[(i+k-1+base.length)%base.length]})
    for(var k=0;k<STEP;k++){
      var t=k/STEP
      path.push([0,1].map(function(a){
        return .5*(2*p[1][a]+(p[2][a]-p[0][a])*t+(2*p[0][a]-5*p[1][a]+4*p[2][a]-p[3][a])*t*t+(3*p[1][a]-p[0][a]-3*p[2][a]+p[3][a])*t*t*t)
      }))
    }
  }
  var N=path.length,LAPS=3,WIDE=43,time=0,countdown=60,steer=0
  var cars=seq(4,function(i){
    var at=(N-2-i*2)%N,q=path[at],r=path[(at+1)%N]
    var a=M.atan2(r[1]-q[1],r[0]-q[0]),side=i%2?13:-13
    return {x:q[0]-sin(a)*side,y:q[1]+cos(a)*side,a:a,v:0,at:at,gone:at-N,ink:[gold,red,'#5b9dff','#8ddc5a'][i],pace:3.55+D*.38+L*.02-i*.12,lane:side}
  }),me=cars[0],pads=[],oils=[],weather=L%3
  // Turbo pads and oil stains; every third stage is at night and every third one on snow.
  for(i=0;i<3;i++){
    pads.push(path[F(N*(.2+i*.3))])
    var spill=F(N*(.33+i*.27))
    oils.push([path[spill][0]+rand(40)-20,path[spill][1]+rand(40)-20])
  }
  o.live=true
  o.probe=function(){return {me:me,path:path,place:place()}}
  o.turn=function(n){steer=n;o.auto=true;o.run=true}
  o.input=function(t){if(!t)o.run=true}
  function place(){return 1+cars.filter(function(q){return q!=me&&q.gone>me.gone}).length}
  function follow(q){
    // Move the progress mark along the nearest part of the path; shortcuts do not count.
    for(var k=0;k<6;k++){
      var a=path[q.at],b=path[(q.at+1)%N]
      if(dist(b[0]-q.x,b[1]-q.y)<dist(a[0]-q.x,a[1]-q.y)){q.at=(q.at+1)%N;q.gone++}
    }
  }
  function wrap(a){while(a>PI)a-=TA;while(a<-PI)a+=TA;return a}
  o.step=function(){
    if(!o.run)return
    if(countdown){countdown--;return}
    time++
    if(!o.auto){
      steer=0
      heldKeys().forEach(function(X){steer=X<512?-1:1})
    }
    cars.forEach(function(q,i){
      var off=dist(q.x-path[q.at][0],q.y-path[q.at][1])>WIDE+6,top=i?q.pace:4.05+D*.33
      if(i){
        // Plan the lane: pads attract, oil and slower cars are passed on the free side.
        var lane=q.lane
        pads.forEach(function(p){if(dist(p[0]-q.x,p[1]-q.y)<150)lane=0})
        cars.forEach(function(r){if(r!=q&&r.gone>q.gone&&r.gone-q.gone<5&&dist(r.x-q.x,r.y-q.y)<70)lane=r.side>0?-20:20})
        oils.forEach(function(p){
          if(dist(p[0]-q.x,p[1]-q.y)>120)return
          var e=path[(q.at+4)%N],h=M.atan2(e[1]-q.y,e[0]-q.x)
          lane=-(p[0]-q.x)*sin(h)+(p[1]-q.y)*cos(h)>0?-24:24
        })
        q.side=(q.side||q.lane)+limit(lane-(q.side||q.lane),-1.6,1.6)
        var n=path[(q.at+4)%N],m=path[(q.at+5)%N],a=M.atan2(m[1]-n[1],m[0]-n[0])
        var want=M.atan2(n[1]+cos(a)*q.side-q.y,n[0]-sin(a)*q.side-q.x),turn=wrap(want-q.a)
        q.a+=limit(turn,-.085,.085)
        if(A(turn)>.5)top*=.75
      }else q.a+=steer*(weather==2?.058:.066)
      if(off)top*=.45
      pads.forEach(function(p){if(dist(p[0]-q.x,p[1]-q.y)<26){if(!q.turbo&&!i)sound('point');q.turbo=26}})
      if(q.turbo){q.turbo--;top*=1.35}
      if(!i){
        oils.forEach(function(p){if(dist(p[0]-q.x,p[1]-q.y)<22&&!q.slip){q.slip=34;say('Olej! Trzymaj kierunek.')}})
        if(q.slip){q.slip--;if(q.slip>16)q.a+=sin(q.slip*.8)*.09}
      }
      if(steer&&!i)top*=.94
      q.v+=(top-q.v)*(q.v>top?.12:.035)
      q.x=limit(q.x+cos(q.a)*q.v,20,1004)
      q.y=limit(q.y+sin(q.a)*q.v,95,750)
      follow(q)
    })
    for(i=0;i<4;i++)for(var j=i+1;j<4;j++){
      var dx=cars[i].x-cars[j].x,dy=cars[i].y-cars[j].y,d=dist(dx,dy)
      if(d<24){
        d=d||1
        cars[i].x+=dx/d*2;cars[i].y+=dy/d*2;cars[j].x-=dx/d*2;cars[j].y-=dy/d*2
      }
    }
    // Lost far from the road: put the car back.
    if(dist(me.x-path[me.at][0],me.y-path[me.at][1])>150){
      me.x=path[me.at][0];me.y=path[me.at][1];me.v=0
      n=path[(me.at+1)%N];me.a=M.atan2(n[1]-me.y,n[0]-me.x)
    }
    if(me.gone>=LAPS*N){
      var p=place()
      o.penalty=p-1
      end(p<4)
    }else if(cars.filter(function(q){return q.gone>=LAPS*N}).length==3){
      say('Wszyscy rywale są już na mecie.')
      end(false)
    }
  }
  function road(w,color,dash){
    c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.beginPath()
    if(dash&&c.setLineDash)c.setLineDash([16,18])
    path.forEach(function(q,i){if(i)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1])})
    c.closePath();c.stroke()
    if(c.setLineDash)c.setLineDash([])
  }
  o.draw=function(){
    o.info='Miejsce  '+place()+' / 4    Okrążenie  '+limit(F(me.gone/N)+1,1,LAPS)+' / '+LAPS
    box(0,72,1024,696,['#3f8f5a','#16304a','#e4edf5'][weather])
    for(var i=0;i<16;i++)dot(i*271%1024,100+i*173%640,20+i%3*8,['#357c4d','#1d3c5a','#cbd9e6'][weather])
    road(WIDE*2+16,'#f3f3f3');road(WIDE*2,'#59627a');road(3,'rgba(255,255,255,.55)',true)
    var a=path[0],b=path[1],angle=M.atan2(b[1]-a[1],b[0]-a[0])
    c.save();c.translate(a[0],a[1]);c.rotate(angle)
    for(i=0;i<16;i++)box(i%2*8-8,-43+F(i/2)*11,8,11,(i+F(i/2))%2?white:navy)
    c.restore()
    pads.forEach(function(p,i){bonusIcon('turbo',p[0],p[1],17)})
    oils.forEach(function(p){dot(p[0],p[1],17,'#171b28');dot(p[0]+11,p[1]+6,10,'#171b28');dot(p[0]-4,p[1]-5,5,'#4c5a86')})
    cars.slice().reverse().forEach(function(q){
      c.save();c.translate(q.x,q.y);c.rotate(q.a)
      if(weather==1){c.fillStyle='rgba(255,240,170,.28)';c.beginPath();c.moveTo(14,0);c.lineTo(100,-32);c.lineTo(100,32);c.fill()}
      box(-17,-10,34,20,q.ink,6,navy);box(-6,-8,13,16,'#27324d',4)
      c.restore()
      if(q==me)arrow(q.x,q.y-27,PI/2,white,9)
    })
    if(countdown&&o.run)txt(M.ceil(countdown/20),512,370,110,gold)
    if(!o.run)promptBar('Trzymaj lewą lub prawą stronę ekranu')
  }
  o.hint=function(){say('Skręcaj krótkimi dotknięciami. Na trawie auto zwalnia o połowę.')}
}
