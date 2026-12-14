games[6]=function(o){
  var radius=23,x=114,y=597,vy=0,velocity=0,grounded=true,camera=0,mark=-1
  var platforms=[{x:0,y:620,w:343}],count=9+L+2*D
  for(var i=1;i<=count;i++){
    var previous=platforms[i-1]
    var gap=114+D*25+L*4+rand(56)
    var height=limit(previous.y+38-rand(99),423,643)
    var width=207-D*22+rand(96)
    if(i==count)width=252
    platforms.push({x:previous.x+previous.w+gap,y:height,w:width,
      spikes:i<count&&i>1&&rand(6)<D+1?32+rand(36):0,
      moving:i<count&&(i+L)%5==0})
  }
  var finish=platforms[count]
  o.live=true
  function altitude(p){
    return p.y+(p.moving?sin(tick*.039)*25:0)
  }
  o.input=function(t,X){
    if(t==0&&X>550&&grounded){
      vy=-18
      grounded=false
      burst(x-camera,y+radius)
    }
  }
  o.step=function(){
    var direction=0
    Object.keys(active).forEach(function(k){
      if(active[k][0]<320)direction=active[k][0]<162?-1:1
    })
    if(direction)velocity=limit(velocity+direction*2.7,-9.6,9.6)
    else velocity*=.65
    x=limit(x+velocity,radius,finish.x+finish.w-radius)
    camera=limit(x-335,0,finish.x+finish.w-1024)
    var foot=y+radius
    var falling=(vy+=.83)>=0
    y+=vy
    var surface=null,top=Infinity
    if(falling)platforms.forEach(function(p){
      var h=altitude(p)
      if(x+radius*.64<=p.x||x-radius*.64>=p.x+p.w)return
      if(foot<=h+3&&y+radius>=h&&h<top){surface=p;top=h}
    })
    grounded=!!surface
    if(surface){
      y=top-radius
      vy=0
      var index=platforms.indexOf(surface)
      o.score=M.max(o.score,index)
      if(index==count&&x>surface.x+surface.w-70)return end(true)
      if(surface.spikes&&A(x-surface.x-surface.w*.56)<surface.spikes*.5+radius*.6)end(false)
    }
    else if(y>780)end(false)
  }
  o.draw=function(){
    o.info='Platformy '+o.score+' / '+count
    platforms.forEach(function(p,i){
      var px=p.x-camera,h=altitude(p)
      if(px+p.w<0||px>1024)return
      island(px,h,p.w,760-h)
      if(p.spikes){
        for(var j=-1;j<=1;j++){
          c.fillStyle='#ff777a'
          c.beginPath()
          c.moveTo(px+p.w*.56+j*20-10,h)
          c.lineTo(px+p.w*.56+j*20,h-23)
          c.lineTo(px+p.w*.56+j*20+10,h)
          c.fill()
        }
      }
      if(i==count)sprite(5,px+p.w-49,h-56,87)
      if(i==mark)dot(px+p.w-19,h-9,8,gold)
    })
    sprite(6,x-camera,y,51,x*.035)
    if(portrait)return
    box(27,655,126,87,fade,23)
    box(173,655,126,87,fade,23)
    arrow(90,698,PI,white,24)
    arrow(236,698,0,white,24)
    box(794,655,200,87,fade,23)
    txt('SKOK',894,699,28,gold)
  }
  o.hint=function(){
    mark=M.min(o.score,count-1)
    say('Rozpędź kulę i skocz przy złotym znaczniku. Trzymaj kierunek również w powietrzu.')
  }
}
