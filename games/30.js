games[30]=function(game){
  var y=373,speedY=0,distance=0,gateWidth=84,gap=214,started=false
  var gates=seq(4,function(i){return {x:620+350*i,y:280+rand(230),passed:false}})
  game.live=true
  game.input=function(type){
    if(type==0){started=true;speedY=-9.5}
  }
  game.step=function(){
    if(!started)return
    y+=(speedY+=.66)
    distance+=4.5
    if(y<95||y>690)return end(false)
    for(var i=0;i<gates.length;i++){
      var gate=gates[i]
      gate.x-=4.6+M.min(2.2,game.score*.08)
      if(gate.x<247&&gate.x+gateWidth>193&&A(gate.y-y)>gap/2-19)return end(false)
      if(!gate.passed&&gate.x+gateWidth<191){gate.passed=true;game.score++}
      if(gate.x+gateWidth<0){gate.x+=1400;gate.y=277+rand(232);gate.passed=false}
    }
  }
  game.draw=function(){
    game.info='Punkty '+game.score
    box(0,72,1024,696,'#8bdde4')
    for(var i=0;i<7;i++){
      var x=i*190-distance*.16%190
      box(x,172+(i%3)*33,100,23,'#d9f6ec',8)
      box(x+19,155+(i%3)*33,55,20,'#d9f6ec',8)
    }
    gates.forEach(function(gate){
      var top=gate.y-gap/2,bottom=gate.y+gap/2
      box(gate.x,72,gateWidth,top-72,'#43759b',4,'#1d4b68')
      box(gate.x,bottom,gateWidth,710-bottom,'#43759b',4,'#1d4b68')
      box(gate.x-6,top-18,gateWidth+12,18,'#7af0ca',4,navy)
      box(gate.x-6,bottom,gateWidth+12,18,'#7af0ca',4,navy)
    })
    box(0,710,1024,58,'#376d85');box(0,711,1024,8,'#def49d')
    c.save();c.translate(220,y);c.rotate(limit(speedY*.04,-.35,.67))
    box(-25,-14,46,30,'#a66aca',14,'#3f2a60')
    dot(-10,8+sin(tick*.53)*4,12,'#d79bea')
    dot(13,-6,9,white);dot(17,-6,3,navy)
    box(20,0,14,7,'#ffd99c',3)
    c.restore()
    if(!started)txt('Dotknij, żeby wzlecieć',512,622,30,navy)
  }
  game.hint=function(){say('Krótkie, regularne stuknięcia pomagają utrzymać wysokość.')}
}
