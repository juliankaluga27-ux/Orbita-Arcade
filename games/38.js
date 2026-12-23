games[38]=function(o){
  var tiles=[],map={},px=0,py=0,vx=0,vy=0,passed=0,fall=0,lastTurn=false,goal=45+L*12+D*30,left=false,extras={},gems=0,turbo=0
  o.live=true
  function put(x,y){tiles.push([x,y]);map[x+','+y]=tiles.length-1;if(tiles.length>14){var r=rand(22);if(r<4)extras[tiles.length-1]='gem';else if(r==4)extras[tiles.length-1]='turbo'}}
  put(0,0)
  function extend(){
    var last=tiles[tiles.length-1],n=1+rand(M.max(2,5-D))+(tiles.length<12?2:0)
    lastTurn=!lastTurn
    for(var i=1;i<=n;i++)put(last[0]+(lastTurn?i:0),last[1]+(lastTurn?0:i))
  }
  while(tiles.length<45)extend()
  function onRoad(x,y){
    for(var i=-1;i<2;i++)for(var j=-1;j<2;j++){
      var q=[R(x)+i,R(y)+j]
      if(map[q.join()]>=0&&A(q[0]-x)<.68&&A(q[1]-y)<.68)return map[q.join()]
    }
    return -1
  }
  o.probe=function(){return {x:px,y:py,vx:vx,vy:vy,tiles:tiles,at:passed}}
  o.hold=function(on){left=on;o.run=true}
  o.input=function(t){o.hold(t!=2)}
  o.cancelInput=function(){left=false}
  o.step=function(){
    if(!o.run)return
    if(fall){if(++fall>20)end(false);return}
    var speed=.095+(isEndless()?M.min(.07,passed*.0004):D*.012+L*.0022)+(turbo?.02:0)
    if(turbo)turbo--
    vx+=((left?0:speed)-vx)*.27
    vy+=((left?speed:0)-vy)*.27
    px+=vx
    py+=vy
    var at=onRoad(px,py)
    if(at<0){fall=1;return}
    if(extras[at]){
      if(extras[at]=='gem')gems++
      else turbo=75
      delete extras[at]
      burst(512,500)
    }
    if(at>passed){
      passed=at
      o.score=passed+gems*3
      while(tiles.length-passed<45)extend()
      if(!isEndless()&&passed>=goal)end(true)
    }
  }
  o.draw=function(){
    o.info=(isEndless()?'Wynik  '+o.score:passed+' / '+goal)+'    ◆ '+gems
    var world=[['#ff9e80','#7f7fd5'],['#7fd8d0','#4a6fc0'],['#1b1e4f','#7a4aa0'],['#f7c56b','#d8637a']][F(passed/60)%4]
    box(0,72,1024,696,grad(72,696,world[0],world[1]))
    var cx=px-py,cy=px+py
    for(var i=0;i<8;i++){
      var u=(i*197-cx*14)%1100,w=(i*131+cy*12)%760
      if(u<0)u+=1100
      dot(u-40,w+40,44,'rgba(255,255,255,.28)');dot(u,w+30,56,'rgba(255,255,255,.28)');dot(u+46,w+42,40,'rgba(255,255,255,.28)')
    }
    function at(x,y){return [512+(x-y-cx)*58,520-(x+y-cy)*34]}
    function quad(q,dy,color){
      var p=at(q[0],q[1])
      c.fillStyle=color;c.beginPath();c.moveTo(p[0],p[1]-35+dy);c.lineTo(p[0]+59,p[1]+dy);c.lineTo(p[0],p[1]+35+dy);c.lineTo(p[0]-59,p[1]+dy);c.fill()
    }
    var from=M.max(0,passed-7),to=M.min(tiles.length,passed+19)
    for(i=to-1;i>=from;i--)quad(tiles[i],24,'#4a4f7d')
    for(i=to-1;i>=from;i--)quad(tiles[i],0,i%10?i%2?'#dfe5f5':'#cfd7ee':gold)
    for(i=from;i<to;i++)if(extras[i]){var e=at(tiles[i][0],tiles[i][1]);bonusIcon(extras[i],e[0],e[1]-8,17)}
    var p=at(px,py),angle=M.atan2(-(vx+vy)*34,(vx-vy)*58||.01)
    c.save()
    c.translate(p[0],p[1]-8+fall*fall*1.1)
    c.rotate(angle)
    box(-27,-15,54,32,'#c92f4f',9,navy)
    box(-9,-11,24,24,'#ffe3e8',6)
    box(19,-12,6,8,gold,2);box(19,6,6,8,gold,2)
    c.restore()
    if(!o.run)promptBar('Przytrzymaj, żeby skręcić w lewo')
  }
  o.hint=function(){say('Zacznij skręcać odrobinę przed rogiem. Auto zarzuca, zanim pojedzie nowym torem.')}
}
