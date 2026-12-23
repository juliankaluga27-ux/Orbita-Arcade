games[36]=function(o){
  // Rows of three lanes: 0 empty, 1 low beam (jump), 2 high gate (slide), 3 rock (change lane), 4 crystal, 5 shield, 6 magnet.
  var lane=0,shown=0,rows=[],distance=0,jump=0,slide=0,nextRow=22,crystals=0,goal=(D+1)*140+L*30,last=1,shield=0,magnet=0
  var span=22
  o.live=true
  function addRow(z){
    var row=[0,0,0],level=isEndless()?M.min(3,F(distance/90)):D+(L>4?1:0),open=limit(last+rand(3)-1,0,2)
    if(rand(10)<7)for(var i=0;i<3;i++)if(i!=open)row[i]=rand(5)<=level+1?[3,3,1,2][rand(4)]:0
    // The open lane may need a jump or a slide, never a rock.
    row[open]=rand(6)<=level?1+rand(2):rand(12)==0?5+rand(2):rand(2)?4:0
    last=open
    rows.push({z:z,cells:row})
  }
  while(nextRow<75){addRow(nextRow);nextRow+=9}
  o.probe=function(){return {lane:lane,rows:rows,jump:jump,slide:slide}}
  o.act=function(kind){
    o.run=true
    if(kind=='left')lane=M.max(-1,lane-1)
    if(kind=='right')lane=M.min(1,lane+1)
    if(kind=='up'&&!jump){jump=1;slide=0;sound('jump')}
    if(kind=='down'){slide=span-3;if(jump)jump=M.max(jump,span-4)}
  }
  o.input=function(t,x,y,a){
    var u=x-a[0],v=y-a[1]
    o.run=true
    if(t&&!a.used&&dist(u,v)>34){
      a.used=true
      o.act(A(u)>A(v)?u>0?'right':'left':v<0?'up':'down')
    }
  }
  o.step=function(){
    if(!o.run)return
    var speed=.42+(isEndless()?M.min(.34,distance*.0009):D*.07+L*.012)
    distance+=speed
    // Faster running needs shorter jumps, so one always ends before the next row.
    span=limit(R(8.4/speed),11,22)
    shown+=(lane-shown)*.34
    if(jump&&++jump>span)jump=0
    if(slide)slide--
    if(magnet)magnet--
    rows.forEach(function(q){
      var before=q.z
      q.z-=speed
      if(before>1.2&&q.z<=1.2){
        var kind=q.cells[lane+1]
        if(magnet)q.cells.forEach(function(v,i){if(v==4&&i!=lane+1){crystals++;q.cells[i]=0}})
        if(kind==5||kind==6){if(kind==5)shield=1;else magnet=260;q.cells[lane+1]=0;burst(512+lane*190,600);say(kind==5?'Tarcza: jedno zderzenie nie boli.':'Magnes przyciąga kryształy.')}
        else if(kind==4){crystals++;q.cells[lane+1]=0;burst(512+lane*190,600)}
        else if(kind==3||kind==1&&!(jump>2&&jump<span-1)||kind==2&&!slide){
          if(shield){shield=0;q.cells[lane+1]=0;burst(512+lane*190,600);sound('lose')}
          else o.crash=true
        }
      }
    })
    if(o.crash)return end(false)
    rows=rows.filter(function(q){return q.z>-.5})
    nextRow-=speed
    while(nextRow<75){addRow(nextRow);nextRow+=M.max(7.5,9.5-D*.4)+speed*3}
    o.score=F(distance)+crystals*5
    if(!isEndless()&&distance>=goal)end(true)
  }
  function X(l,z){return 512+l*250*5/(z+4)}
  function Y(z,h){var k=5/(z+4);return 262+(420-h)*k}
  function wall(l,z,low,high,color){
    var k=5/(z+4),w=205*k
    box(X(l,z)-w/2,Y(z,high),w,M.max(2,(high-low)*k),color,6*k,navy)
  }
  o.draw=function(){
    o.info=isEndless()?'Wynik  '+o.score:F(distance)+' / '+goal+' m'
    // The scenery changes every 250 metres.
    var world=[['#0b1030','#3b2a6b','#4a5682'],['#2a0d2e','#b0483f','#6b4152'],['#04262e','#1f7a72','#3c6670'],['#20242e','#6d7892','#565f77']][F(distance/250)%4]
    box(0,72,1024,696,grad(72,696,world[0],world[1]))
    for(var i=1;i<28;i++)dot(i*211%1024,80+i*67%180,1+i%2,'rgba(255,255,255,.7)')
    dot(810,165,46,'#ff9f7a');line(745,180,875,150,'#ffd9a0',6)
    c.fillStyle=world[2];c.beginPath();c.moveTo(X(-1.6,75),Y(75,0));c.lineTo(X(1.6,75),Y(75,0));c.lineTo(X(1.6,-.5),Y(-.5,0));c.lineTo(X(-1.6,-.5),Y(-.5,0));c.fill()
    for(var z=6-distance%6;z<60;z+=6)line(X(-1.5,z),Y(z,0),X(1.5,z),Y(z,0),'rgba(255,255,255,.13)',2)
    ;[-1.5,-.5,.5,1.5].forEach(function(l){line(X(l,75),Y(75,0),X(l,-.5),Y(-.5,0),A(l)>1?mint:'rgba(255,255,255,.35)',3)})
    function hero(){
      var y=Y(1.2,jump?sin(jump/span*PI)*170:0),x=X(shown,1.2),h=slide?46:96
      dot(x,Y(1.2,0),32,'rgba(0,0,0,.3)')
      if(shield)dot(x,y-h/2,62,'rgba(91,200,255,.35)')
      if(magnet)dot(x,y-h/2,56,'rgba(255,105,101,.25)')
      box(x-27,y-h,54,h-10,'#f4f6ff',18,navy)
      box(x-20,y-h+8,40,slide?16:26,'#2b7fd0',10)
      box(x-24,y-12,18,12,gold,4);box(x+6,y-12,18,12,gold,4)
    }
    var painted=false
    for(var j=rows.length-1;j>=0;j--){
      var q=rows[j]
      if(q.z<1.2&&!painted){hero();painted=true}
      if(q.z>62)continue
      q.cells.forEach(function(kind,i){
        if(kind==1)wall(i-1,q.z,0,62,red)
        if(kind==2){wall(i-1,q.z,84,205,'#a891ff')}
        if(kind==3){wall(i-1,q.z,0,190,'#8b6b58')}
        if(kind>4)bonusIcon(kind==5?'shield':'magnet',X(i-1,q.z),Y(q.z,70),46*5/(q.z+4))
        if(kind==4){var k=5/(q.z+4);c.save();c.translate(X(i-1,q.z),Y(q.z,62));c.rotate(PI/4);box(-19*k,-19*k,38*k,38*k,mint,4*k);c.restore()}
      })
    }
    if(!painted)hero()
    if(!o.run)promptBar('Przesuń palcem, żeby ruszyć')
  }
  o.hint=function(){say('Czerwona belka: skok. Fioletowa bramka: wślizg. Skałę omiń bokiem.')}
}
