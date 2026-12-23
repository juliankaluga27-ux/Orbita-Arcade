games[39]=function(o){
  // f flat, h hill, v dip, b bumps, r ramp with a gap, s step up, d long way down, w waves
  var plan=['fhfvf','fbhfhf','fvhrff','fsbhvf','fdrfhf','fwbrff','fshdrf','fbwhrvf','frfrhwf','fwsrdhbrf',
    'fhhf','fvbvf','fwhdf','frhf','fsdhwf','fbvffrf','fwwhf','ffrffdbf','fhvffrhf','fbfrfwdhfrf'][L+D*10]
  // The second pack is on the Moon: weaker gravity, longer flights.
  var moon=D==1,GRAVITY=moon?.115:.17,gems=[],got=0
  var points=[[-300,560]],x0=0,level=560,flags=[20]
  function add(dx,y){x0+=dx;points.push([x0,y])}
  add(220,level)
  plan.split('').forEach(function(q){
    var i
    // Every flat part is a checkpoint.
    if(q=='f'||q=='h'||q=='b'||q=='w'){flags.push(x0+30);add(q=='f'?260:180,level)}
    if(q=='h'){for(i=1;i<=12;i++)add(38,level-(1-cos(i/12*TA))*(48+L*3))}
    if(q=='v'){for(i=1;i<=12;i++)add(38,level+(1-cos(i/12*TA))*(40+L*3))}
    if(q=='b'){for(i=0;i<4;i++){add(50,level);add(24,level-22);add(26,level-22);add(24,level)}add(60,level)}
    if(q=='r'){add(120,level);add(130,level-(moon?42:58));add(6,1400);add(96+(moon?0:L*3),1400);add(6,level-6);add(160,level);add(140,level)}
    if(q=='s'){for(i=0;i<3;i++){add(70,level);level-=26;add(40,level)}add(80,level)}
    if(q=='d'){add(90,level);level+=80;add(340,level);add(90,level)}
    if(q=='w'){for(i=1;i<=30;i++)add(24,level-(1-cos(i/10*TA))*26)}
  })
  add(700,level)
  for(var n=1;n<points.length-3;n+=5)if(points[n][1]<900&&points[n][0]>150)gems.push([points[n][0],points[n][1]-95-n%2*45,1])
  var finish=x0-430
  function ground(x){
    for(var i=1;i<points.length;i++)if(points[i][0]>=x){
      var a=points[i-1],b=points[i]
      return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])
    }
    return level
  }
  var BASE=78,RADIUS=21,rear,front,cam=0,fails=0,upside=0,gear=0,wait=0,flag=0
  function reset(){
    var x=flags[flag],y=ground(x)-30
    rear={x:x,y:y,px:x,py:y,on:false}
    front={x:x+BASE,y:y,px:x+BASE,py:y,on:false}
    upside=0
    wait=0
  }
  reset()
  o.live=true
  o.drive=function(n){gear=n;o.auto=true;if(n)o.run=true}
  o.probe=function(){return {angle:M.atan2(front.y-rear.y,front.x-rear.x),air:!rear.on&&!front.on,x:rear.x,speed:rear.x-rear.px,finish:finish,fails:fails}}
  o.input=function(t){if(!t)o.run=true}
  function wheel(q,power){
    var vx=(q.x-q.px)*.997,vy=(q.y-q.py)*.997
    q.px=q.x
    q.py=q.y
    vy+=GRAVITY
    var h=ground(q.x)
    if(q.on){
      var slope=limit((ground(q.x+4)-ground(q.x-4))/8,-2,2),n=M.sqrt(1+slope*slope)
      vx+=power/n
      vy+=power*slope/n
    }
    q.x+=vx
    q.y+=vy
    h=ground(q.x)-RADIUS
    q.on=q.y>=h
    if(q.on&&h<1000){
      // Bounce softly, keep most of the speed along the ground.
      q.y=h
      var s=(ground(q.x+4)-ground(q.x-4))/8,along=((q.x-q.px)+(q.y-q.py)*s)/(1+s*s)
      q.px=q.x-along
      q.py=q.y-along*s
    }
  }
  function link(){
    var dx=front.x-rear.x,dy=front.y-rear.y,d=dist(dx,dy)||1,k=(d-BASE)/d/2
    rear.x+=dx*k;rear.y+=dy*k;front.x-=dx*k;front.y-=dy*k
  }
  o.step=function(){
    if(!o.run)return
    if(wait){if(!--wait)reset();return}
    if(!o.auto){
      gear=0
      heldKeys().forEach(function(X){gear=X<512?-1:1})
    }
    for(var k=0;k<2;k++){
      var fast=rear.x-rear.px,power=gear>0?(fast<4.6?.105:0):gear<0?(fast>-1.8?-.12:0):0
      wheel(rear,power)
      wheel(front,power)
      if(!rear.on&&!front.on&&gear){
        // Gas lifts the nose in the air, brake lowers it.
        var a=M.atan2(front.y-rear.y,front.x-rear.x),turn=.07*gear
        front.y-=turn*cos(a);front.x+=turn*sin(a)
        rear.y+=turn*cos(a);rear.x-=turn*sin(a)
      }
      link();link()
    }
    var angle=M.atan2(front.y-rear.y,front.x-rear.x),mx=(front.x+rear.x)/2,my=(front.y+rear.y)/2
    var headX=mx+sin(angle)*46,headY=my-cos(angle)*46
    cam+=(limit(mx-340,-120,finish)-cam)*.2
    if(headY>ground(headX)||A(angle)>2.2&&++upside>25||my>860){
      fails++
      burst(mx-cam,M.min(720,my))
      sound('lose')
      if(fails>12)return end(false)
      wait=24
      return
    }
    gems.forEach(function(q){if(q[2]&&dist(q[0]-mx,q[1]-my+20)<58){q[2]=0;got++;burst(q[0]-cam,q[1])}})
    if(flag<flags.length-1&&rear.on&&front.on&&rear.x>flags[flag+1]){flag++;sound('point')}
    if(mx>finish){o.penalty=fails>4?2:fails>1?1:0;end(true)}
  }
  o.draw=function(){
    o.info='Wywrotki  '+fails+'    '+limit(F(rear.x/finish*100),0,100)+'%    ◆ '+got+' / '+gems.length
    box(0,72,1024,696,moon?grad(72,696,'#05071a','#2b3158'):grad(72,696,'#e88b52','#f7d08a'))
    if(moon){for(var k=0;k<40;k++)dot(k*173%1024,80+k*97%420,1+k%2,white);dot(830,190,58,'#4f9be0');dot(812,176,24,'#7fd08a')}else dot(830,190,52,'#fff0bd')
    for(var i=0;i<7;i++){
      var mx=i*230-(cam*.25)%230-60
      c.fillStyle=moon?'#4a5072':'#c9693f';c.beginPath();c.moveTo(mx,768);c.lineTo(mx+130,360+i%3*50);c.lineTo(mx+260,768);c.fill()
    }
    c.fillStyle=moon?'#7b829c':'#7d3b2c';c.beginPath();c.moveTo(-5,780)
    c.lineTo(-5,ground(cam-5))
    points.forEach(function(q){if(q[0]>cam-5&&q[0]<cam+1030)c.lineTo(q[0]-cam,q[1])})
    c.lineTo(1030,ground(cam+1030));c.lineTo(1030,780);c.fill()
    c.strokeStyle=moon?'#d5daea':'#ffb27a';c.lineWidth=7;c.stroke()
    flags.forEach(function(x,i){
      var X=x-cam,Y=ground(x)
      if(!i||X<-30||X>1050)return
      line(X,Y,X,Y-62,white,4)
      box(X,Y-62,30,20,i<=flag?mint:'#b9654b',3)
    })
    gems.forEach(function(q){if(q[2]&&A(q[0]-cam-512)<560)bonusIcon('gem',q[0]-cam,q[1],18)})
    var fx=finish-cam
    if(fx<1100){line(fx,ground(finish),fx,ground(finish)-130,white,6);box(fx,ground(finish)-130,72,42,mint,4);txt('META',fx+36,ground(finish)-108,20,navy)}
    var angle=M.atan2(front.y-rear.y,front.x-rear.x)
    c.save()
    c.translate((front.x+rear.x)/2-cam,(front.y+rear.y)/2)
    c.rotate(angle)
    box(-52,-29,104,23,'#36c9ae',9,navy)
    box(-22,-52,46,26,'#e6fbff',11,navy)
    dot(2,-39,9,'#ffb27a')
    line(-44,-29,-50,-58,navy,3);dot(-50,-60,5,red)
    c.restore()
    ;[rear,front].forEach(function(q){
      var X=q.x-cam
      dot(X,q.y,RADIUS,navy);dot(X,q.y,10,'#c8d2e6')
      line(X-cos(q.x/RADIUS)*9,q.y-sin(q.x/RADIUS)*9,X+cos(q.x/RADIUS)*9,q.y+sin(q.x/RADIUS)*9,navy,4)
    })
    paintPads(touchPanel[39])
    if(!o.run&&!portrait)promptBar('Trzymaj Gaz po prawej stronie')
  }
  o.hint=function(){say('W powietrzu gaz podnosi przód łazika, a hamulec go opuszcza. Ląduj na obu kołach.')}
}
