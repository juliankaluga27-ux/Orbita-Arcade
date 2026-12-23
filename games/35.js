games[35]=function(o){
  var hooks=[],count=8+L+D*2,x=90,y=330,vx=7,vy=-3,rope=0,held=-1,cam=0,safe=0,help=false
  for(var i=0;i<count;i++)hooks.push([200+i*(262+D*18+L*3)+rand(30),150+rand(80+D*25)])
  var flies=[],caps=[],base=hooks.map(function(q){return q[1]}),worlds=[['#123c4a','#2f7a5d'],['#3b1f5a','#b0567a'],['#0f1d4d','#3b6fb0'],['#4a2a12','#c98a3c']]
  for(i=0;i<count-1;i++){
    flies.push([(hooks[i][0]+hooks[i+1][0])/2,300+rand(110),1])
    if(i%2)caps.push((hooks[i][0]+hooks[i+1][0])/2+rand(40)-20)
  }
  var finish=hooks[count-1][0]+330
  o.live=true
  o.lives=3
  function nearest(){
    var best=-1,top=1e9
    hooks.forEach(function(q,i){
      var d=dist(q[0]-x,q[1]-y)
      if(d<390&&q[0]>x-70&&q[1]<y-20&&d-(q[0]-x)*.4<top){top=d-(q[0]-x)*.4;best=i}
    })
    return best
  }
  function grab(){
    held=nearest()
    if(held<0)return
    rope=dist(hooks[held][0]-x,hooks[held][1]-y)
    sound('jump')
  }
  function release(){
    if(held<0)return
    held=-1
    vx=M.max(vx*1.05,4)
    vy=vy*1.05-1.5
  }
  o.input=function(t){
    if(!t){o.run=true;grab()}
    else if(t==2)release()
  }
  o.cancelInput=release
  o.probe=function(){return {x:x,y:y,vx:vx,vy:vy,hook:held<0?null:hooks[held],next:nearest(),finish:finish}}
  o.step=function(){
    // From the third stage some hooks bob up and down.
    if(L>1)hooks.forEach(function(q,i){if(i%3==2)q[1]=base[i]+sin(tick*.04+i)*34})
    if(!o.run)return
    vy+=.52
    x+=vx
    y+=vy
    if(held>=0){
      var q=hooks[held],dx=x-q[0],dy=y-q[1],d=dist(dx,dy)
      rope=M.max(110,rope-1.6)
      if(d>rope){
        // Keep the distance and remove the part of velocity that points away from the hook.
        var nx=dx/d,ny=dy/d,out=vx*nx+vy*ny
        x=q[0]+nx*rope
        y=q[1]+ny*rope
        if(out>0){vx-=out*nx;vy-=out*ny}
        // A small push keeps the swing alive.
        vx+=vx>=0?.1:-.04
      }
      if(held>safe){safe=held;o.score++}
    }
    flies.forEach(function(q){if(q[2]&&dist(q[0]-x,q[1]-y)<40){q[2]=0;o.flies=(o.flies||0)+1;burst(x-cam,y)}})
    caps.forEach(function(q){if(vy>0&&y>690&&y<745&&A(x-q)<62){vy=-18;vx=M.max(vx,6);sound('jump')}})
    var speed=dist(vx,vy)
    if(speed>19){vx*=19/speed;vy*=19/speed}
    if(y<90){y=90;vy=M.max(0,vy)}
    cam=M.max(0,x-330)
    if(x>finish){burst(x-cam,y);return end(true)}
    if(y>770){
      if(--o.lives<=0)return end(false)
      o.penalty=M.min(2,(o.penalty||0)+1)
      x=hooks[safe][0]-110
      y=hooks[safe][1]+110
      vx=5
      vy=0
      held=-1
      o.run=false
      cam=M.max(0,x-330)
    }
  }
  o.hint=function(){help=true;say('Puszczaj nić, gdy pajączek leci w górę po prawej. Czerwony grzyb odbije go, gdy spadnie.')}
  o.draw=function(){
    o.info='♥ '+o.lives+'    '+M.min(100,M.max(0,F(x/finish*100)))+'%    ◆ '+(o.flies||0)+' / '+flies.length
    box(0,72,1024,696,grad(72,696,worlds[L%4][0],worlds[L%4][1]))
    for(var i=0;i<9;i++){
      var tx=i*160-cam*.3%160
      box(tx,72,34,696,'rgba(10,40,45,.45)')
      dot(tx+17,90+i%3*20,74,'rgba(15,70,60,.55)')
    }
    box(0,735,1024,33,'#0e2f38')
    for(i=0;i<27;i++)dot(i*42-cam%42,738,17,'#174a4d')
    caps.forEach(function(q){var X=q-cam;if(X>-70&&X<1094){box(X-9,722,18,40,'#f3e3cf',5);box(X-52,696,104,30,red,15);dot(X-22,709,6,white);dot(X+18,707,7,white)}})
    flies.forEach(function(q){if(q[2])bonusIcon('gem',q[0]-cam,q[1]+sin(tick*.1+q[0])*6,17)})
    var target=held<0?nearest():held
    hooks.forEach(function(q,i){
      var X=q[0]-cam
      if(X<-40||X>1070)return
      line(X,72,X,q[1],'#284f3f',7)
      dot(X,q[1],14,i==target?gold:'#dcecc9')
      dot(X,q[1],6,'#284f3f')
      if(help&&i==target)arrow(X+95,q[1]+80,-.6,mint,17)
    })
    var fx=finish-cam
    if(fx<1100){box(fx-20,400,150,26,'#8ddc5a',13);txt('META',fx+55,450,24)}
    if(held>=0)line(hooks[held][0]-cam,hooks[held][1],x-cam,y,white,3)
    var X=x-cam
    for(i=-1;i<2;i+=2)for(var k=0;k<3;k++)line(X,y,X+i*28,y-10+k*13+sin(tick*.4+k)*3,'#5b36a8',4)
    dot(X,y,20,'#9a6bff')
    dot(X+3,y-4,6,white);dot(X+14,y-4,6,white);dot(X+5,y-4,3,navy);dot(X+16,y-4,3,navy)
    if(!o.run)promptBar('Przytrzymaj, żeby złapać nić')
  }
}
