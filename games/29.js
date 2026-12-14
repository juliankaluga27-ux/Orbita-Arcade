games[29]=function(game){
  // Original platforming course with springs, bridge switch and collectible gears.
  var ground=[[0,601,515],[604,622,486],[1184,600,355],[1674,608,520],
    [2310,626,470],[2890,617,435],[3450,604,370],[3960,611,400],[4480,625,550]]
  var ledges=[[365,477,143],[756,494,122],[958,395,137],[1307,478,116],[1803,491,136],
    [2054,404,120],[2408,477,115],[2694,421,140],[3062,470,140],[3360,520,112],
    [3636,462,125],[4170,502,124],[4314,409,132]]
  var platforms=ground.concat(ledges)
  var springs=[[880,622],[2552,626],[4072,611]]
  var gears=ledges.map(function(p,i){return [p[0]+p[2]/2,p[1]-38,i%3+1]})
  var enemies=[[703,622,660,782],[1920,608,1810,2040],[3120,617,2980,3230],[4560,625,4505,4730]]
  var x=115,y=601,velocity=0,vertical=0,grounded=true,camera=0,checkpoint=0,bridge=false,facing=1
  game.live=true
  game.lives=3
  game.input=function(t,X){
    if(!t&&X>=550&&grounded){grounded=false;vertical=-17.5}
  }
  function restart(){
    if(--game.lives==0)return end(false)
    x=ground[checkpoint][0]+47
    y=ground[checkpoint][1]
    vertical=velocity=0
  }
  game.step=function(){
    var direction=0
    Object.keys(active).forEach(function(k){
      if(active[k][0]<320)direction=active[k][0]<162?-1:1
    })
    if(direction){
      velocity=limit(velocity+direction*2.7,-9,9)
      facing=direction
    }else velocity*=.65
    x=limit(x+velocity,23,5005)
    var old=y
    y+=(vertical+=.86)
    grounded=false
    if(vertical>=0){
      platforms.forEach(function(p){
        if(x>p[0]-12&&x<p[0]+p[2]+12&&old<=p[1]+1&&y>=p[1]){
          y=p[1];vertical=0;grounded=true
        }
      })
      springs.forEach(function(s){
        if(groundedOnSpring(s)){vertical=-25;grounded=false;burst(x-camera,y-13)}
      })
    }
    function groundedOnSpring(s){return grounded&&y==s[1]&&A(x-s[0])<25}
    camera=limit(x-340,0,4100)
    if(y>790)return restart()
    if(x>=2350&&x<2550&&y==626)checkpoint=4
    gears.forEach(function(p){
      if(p[2]&&dist(x-p[0],y-26-p[1])<35){p[2]=0;game.score++;burst(x-camera,y-26)}
    })
    enemies.forEach(function(e,i){
      if(!e)return
      e[0]+=(e[4]||1)*2.1
      if(e[0]<e[2]||e[0]>e[3])e[4]=-(e[4]||1)
      if(A(x-e[0])<31&&A(y-e[1])<42){
        if(vertical>0&&old<=e[1]-19){enemies[i]=null;vertical=-11;burst(x-camera,y)}
        else restart()
      }
    })
    if(!bridge&&x>3430&&x<3550&&y>=559&&y<=604){
      bridge=true
      platforms.push([3820,614,141])
      burst(x-camera,y-22)
    }
    if(x>4840&&y>=565&&y<=625)end(true)
  }
  game.hint=function(){say('Sprężyny wybijają wysoko. Przełącznik po drodze rozkłada most.')}
  game.draw=function(){
    game.info='Serce '+game.lives+'   Koła '+game.score+'/'+gears.length
    box(0,72,1024,696,grad(72,696,'#5867be','#f0af84'))
    dot(812,210,63,'#fff0c1')
    for(var i=0;i<9;i++){
      var px=i*170-camera*.18%170
      dot(px,568,142+(i%3)*28,'#576998')
      dot(px+30,595,88,'#6f80a7')
    }
    box(0,677,1024,91,'#405f81')
    platforms.forEach(function(p){
      var px=p[0]-camera
      if(px+p[2]<0||px>1024)return
      box(px,p[1],p[2],p[2]>300?775-p[1]:26,'#545c68',5,navy)
      box(px,p[1],p[2],11,'#8de1b0',3)
      for(var i=px+17;i<px+p[2]-10;i+=49)dot(i,p[1]+20,3,'#c7e0d1')
    })
    gears.forEach(function(p){if(p[2]&&A(p[0]-camera-512)<540)sprite(1,p[0]-camera,p[1],38)})
    enemies.forEach(function(e){if(e&&A(e[0]-camera-512)<540){box(e[0]-camera-23,e[1]-35,46,35,red,9,navy);dot(e[0]-camera,e[1]-23,8,white)}})
    springs.forEach(function(p){
      box(p[0]-camera-25,p[1]-13,50,13,gold,5,navy)
      line(p[0]-camera-17,p[1]-19,p[0]-camera+17,p[1]-19,white,6)
    })
    box(3478-camera,551,36,52,bridge?mint:red,7,navy)
    sprite(5,4891-camera,568,82)
    box(x-camera-23,y-53,46,44,'#ffd092',12,'#593d53')
    box(x-camera-16,y-36,32,14,'#335c86',5)
    dot(x-camera+9*facing,y-29,5,mint)
    box(x-camera-20,y-12,16,12,navy,3);box(x-camera+4,y-12,16,12,navy,3)
    if(!portrait){
      box(27,655,126,87,fade,23);arrow(90,698,PI,white,24)
      box(173,655,126,87,fade,23);arrow(236,698,0,white,24)
      box(794,655,200,87,fade,23);txt('SKOK',894,699,28,gold)
    }
  }
}
