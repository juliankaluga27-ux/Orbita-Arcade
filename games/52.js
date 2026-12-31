games[52]=function(o){
  var W=7+(D>1?1:0),H=6+(D>0?1:0),cell=F(M.min(740/W,630/H)),b=board(W,H,cell,512-W*cell/2,100+(630-H*cell)/2)
  var mirrors={},gems=[],right={},start=0,tip=-1,turns=0
  // Directions: 0 right, 1 down, 2 left, 3 up. Mirror 0 is /, mirror 1 is \.
  function bounce(d,m){return m?[1,0,3,2][d]:[3,2,1,0][d]}
  function next(i,d){
    var x=i%W+[1,0,-1,0][d],y=F(i/W)+[0,1,0,-1][d]
    return x<0||y<0||x>=W||y>=H?-1:y*W+x
  }
  function build(){
    var corners=2+F(L/2)+D*2,used={},i,d=0
    mirrors={};right={};gems=[]
    start=rand(H)*W
    i=start
    used[i]=1
    for(var n=0;n<corners;n++){
      // Walk straight for a while, then turn on a new mirror.
      var room=[],j=i
      while((j=next(j,d))>=0&&mirrors[j]===undefined)room.push(j)
      var ends=room.filter(function(q,k){
        if(used[q])return false
        return [0,1].some(function(m){var e=next(q,bounce(d,m));return e>=0&&!used[e]&&mirrors[e]===undefined})
      })
      if(!ends.length)return false
      var at=ends[rand(ends.length)],way=room.slice(0,room.indexOf(at)),kinds=[0,1].filter(function(m){var e=next(at,bounce(d,m));return e>=0&&!used[e]&&mirrors[e]===undefined})
      way.forEach(function(q){used[q]=1})
      var free=way.filter(function(q){return gems.indexOf(q)<0})
      if(n&&free.length&&rand(3))gems.push(free[rand(free.length)])
      mirrors[at]=right[at]=kinds[rand(kinds.length)]
      used[at]=1
      d=bounce(d,mirrors[at])
      i=at
    }
    var tail=[],k=i
    while((k=next(k,d))>=0&&mirrors[k]===undefined){tail.push(k);used[k]=1}
    tail=tail.filter(function(q){return gems.indexOf(q)<0})
    if(!tail.length)return false
    gems.push(tail[tail.length-1])
    // Extra mirrors outside the right way only mislead.
    for(n=0;n<2+D*2+F(L/3);n++){var e=rand(W*H);if(!used[e]&&mirrors[e]===undefined){mirrors[e]=rand(2)}}
    Object.keys(right).forEach(function(q,k){if(rand(3)||!k)mirrors[q]=1-mirrors[q]})
    return beam().lit.length<gems.length
  }
  function beam(){
    var i=start,d=0,points=[[b.x(start)-cell/2,b.y(start)]],lit=[],seen={}
    while(i>=0&&!seen[i*4+d]){
      seen[i*4+d]=1
      if(gems.indexOf(i)>=0&&lit.indexOf(i)<0)lit.push(i)
      if(mirrors[i]!==undefined){points.push([b.x(i),b.y(i)]);d=bounce(d,mirrors[i])}
      var j=next(i,d)
      if(j<0)points.push([b.x(i)+[1,0,-1,0][d]*cell/2,b.y(i)+[0,1,0,-1][d]*cell/2])
      i=j
    }
    return {points:points,lit:lit}
  }
  while(!build()){}
  var ray=beam()
  o.probe=function(){return {mirrors:mirrors,right:right,gems:gems,lit:ray.lit}}
  o.turn=function(i){
    if(mirrors[i]===undefined)return
    mirrors[i]=1-mirrors[i]
    turns++
    tip=-1
    var before=ray.lit.length
    ray=beam()
    sound(ray.lit.length>before?'point':'tap')
    dirty=true
    if(ray.lit.length==gems.length)end(true)
  }
  o.keep=function(){return [mirrors,turns]}
  o.restore=function(q){mirrors=q[0];turns=q[1]}
  o.input=function(t,x,y){if(!t){var i=b.at(x,y);if(i>=0)o.turn(i)}}
  o.hint=function(){
    var wrong=Object.keys(right).filter(function(q){return right[q]!=mirrors[q]})
    if(wrong.length)tip=+wrong[0]
  }
  o.draw=function(){
    o.info='Kryształy  '+ray.lit.length+' / '+gems.length+'    Obroty  '+turns
    b.base()
    for(var i=0;i<W*H;i++)b.tile(i,(i%W+F(i/W))%2?'#1a2748':'#1f2e54')
    var sx=b.x(start)-cell/2,sy=b.y(start)
    ;[[17,'rgba(255,90,120,.25)'],[8,'#ff6b8a'],[3,white]].forEach(function(q){
      c.strokeStyle=q[1];c.lineWidth=q[0];c.lineJoin='round';c.beginPath()
      ray.points.forEach(function(p,k){if(k)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])})
      c.stroke()
    })
    box(sx-26,sy-20,32,40,red,8,white);arrow(sx-8,sy,0,white,11)
    gems.forEach(function(i){
      var x=b.x(i),y=b.y(i),on=ray.lit.indexOf(i)>=0,r=cell*.26
      if(on)dot(x,y,r*1.5,'rgba(255,240,160,.35)')
      c.fillStyle=on?gold:'#5d6f94';c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.8,y);c.lineTo(x,y+r);c.lineTo(x-r*.8,y);c.closePath();c.fill()
      line(x-r*.3,y-r*.25,x,y-r*.6,white,3)
    })
    Object.keys(mirrors).forEach(function(q){
      var i=+q,x=b.x(i),y=b.y(i),r=cell*.32,s=mirrors[i]?1:-1
      dot(x,y,cell*.4,i==tip?'rgba(255,207,80,.55)':'rgba(255,255,255,.08)')
      line(x-r,y-r*s,x+r,y+r*s,'#7fd8ff',11);line(x-r,y-r*s,x+r,y+r*s,white,4)
    })
  }
}
