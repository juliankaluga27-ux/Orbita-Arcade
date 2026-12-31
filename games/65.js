games[65]=function(o){
  var N=3+(D>0?1:0)+(D>1?1:0),S=F(520/(N-1)),nodes=[],edges=[],used=[],way=[],tip=-1,finger=null
  function px(i){return 512+(i%N-(N-1)/2)*S}
  function py(i){return 418+(F(i/N)-(N-1)/2)*S}
  function find(i,j){
    for(var k=0;k<edges.length;k++)if(edges[k][0]==i&&edges[k][1]==j||edges[k][0]==j&&edges[k][1]==i)return k
    return -1
  }
  function far(p,q){return q?far(q,p%q):p}
  // A random walk that never repeats a line is itself a proof that the drawing can be made.
  function make(){
    var want=[6,10,16][D]+F(L*[.6,.7,.9][D]),at=rand(N*N)
    edges=[]
    nodes=[at]
    for(var tries=0;edges.length<want&&tries<400;tries++){
      var to=rand(N*N),dx=A(to%N-at%N),dy=A(F(to/N)-F(at/N))
      // Lines join neighbours, also on a slant, and never run through a third point.
      if(to==at||dx>2||dy>2||dx+dy>3||far(dx,dy)!=1||find(at,to)>=0)continue
      edges.push([at,to])
      if(nodes.indexOf(to)<0)nodes.push(to)
      at=to
    }
    return edges.length==want
  }
  while(!make()){}
  used=edges.map(function(){return false})
  function degree(i){return edges.filter(function(e,k){return !used[k]&&(e[0]==i||e[1]==i)}).length}
  // Can everything that is left be drawn from this point?
  function possible(i){
    if(used.every(Boolean))return true
    var seen=[i]
    for(var n=0;n<seen.length;n++)edges.forEach(function(e,k){
      var j=e[0]==seen[n]?e[1]:e[1]==seen[n]?e[0]:-1
      if(!used[k]&&j>=0&&seen.indexOf(j)<0)seen.push(j)
    })
    if(edges.some(function(e,k){return !used[k]&&seen.indexOf(e[0])<0}))return false
    var odd=nodes.filter(function(j){return degree(j)%2})
    return !odd.length||odd.length==2&&odd.indexOf(i)>=0
  }
  // The next point on a right way, or -1.
  o.next=function(){
    if(!way.length){
      for(var n=0;n<nodes.length;n++)if(possible(nodes[n]))return nodes[n]
      return -1
    }
    var at=way[way.length-1]
    for(var k=0;k<edges.length;k++){
      var e=edges[k],to=e[0]==at?e[1]:e[1]==at?e[0]:-1
      if(used[k]||to<0)continue
      used[k]=true
      var fine=possible(to)
      used[k]=false
      if(fine)return to
    }
    return -1
  }
  o.touch=function(i){
    if(!way.length){way=[i];return}
    var at=way[way.length-1],k=find(at,i)
    if(k<0||used[k])return
    used[k]=true
    way.push(i)
    tip=-1
    sound('tap')
    if(used.every(Boolean))end(true)
    else if(!degree(i))say('Stąd nie ma już drogi. Dotknij Cofnij.')
  }
  o.keep=function(){return [used,way]}
  o.restore=function(q){used=q[0];way=q[1]}
  o.input=function(t,x,y){
    finger=t==2?null:[x,y]
    if(t==2)return
    nodes.forEach(function(i){if(mode=='play'&&dist(x-px(i),y-py(i))<(t?30:44)&&i!=way[way.length-1])o.touch(i)})
  }
  o.cancelInput=function(){finger=null}
  o.probe=function(){return {edges:edges,used:used,way:way,cell:function(i){return [px(i),py(i)]}}}
  o.hint=function(){
    tip=o.next()
    say(tip<0?'Stąd nie da się już skończyć. Cofnij kilka linii.':way.length?'Teraz do podświetlonego punktu.':'Zacznij od podświetlonego punktu.')
  }
  o.draw=function(){
    o.info='Linie  '+used.filter(Boolean).length+' / '+edges.length
    box(192,92,640,652,fade,24)
    edges.forEach(function(e,k){line(px(e[0]),py(e[0]),px(e[1]),py(e[1]),used[k]?mint:'#5a6c96',used[k]?13:9)})
    var at=way.length?way[way.length-1]:-1
    if(finger&&at>=0)line(px(at),py(at),finger[0],finger[1],'rgba(255,207,80,.7)',7)
    nodes.forEach(function(i){
      if(i==tip)dot(px(i),py(i),34,'rgba(255,207,80,.45)')
      dot(px(i),py(i),19,i==at?gold:white)
      dot(px(i),py(i),11,i==at?navy:'#5a6c96')
    })
    if(!way.length)txt('Dotknij punktu, od którego zaczniesz',512,122,22,gold)
    btn(842,296,155,59,'Cofnij',function(){
      if(!way.length)return
      var i=way.pop()
      if(way.length)used[find(way[way.length-1],i)]=false
      tip=-1
    })
    btn(842,372,155,59,'Wyczyść',function(){way=[];tip=-1;used=edges.map(function(){return false})})
  }
}
