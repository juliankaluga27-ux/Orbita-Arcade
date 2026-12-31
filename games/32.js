games[32]=function(o){
  var colors=[4,6,8][D]+(L>4?1:0),count=colors+2,cap=4,tubes=[],hist=[],picked=-1,tip=null,moved=0
  var inks=['#ff6965','#ffcf50','#55efd1','#5b9dff','#c583ff','#ff9f4a','#8ddc5a','#ff9ad0','#c9d4e6']
  var perRow=count<7?count:M.ceil(count/2),gap=count<7?112:M.min(114,684/perRow)
  function same(t){
    for(var i=1;i<t.length;i++)if(t[i]!=t[0])return false
    return true
  }
  function solved(s){
    return s.every(function(t){return !t.length||t.length==cap&&same(t)})
  }
  function can(s,a,b){
    var from=s[a],to=s[b]
    return a!=b&&from.length>0&&to.length<cap&&(!to.length||to[to.length-1]==from[from.length-1])
  }
  function pour(s,a,b){
    var n=s.slice(),from=n[a]=s[a].slice(),to=n[b]=s[b].slice(),ink=from[from.length-1]
    while(from.length&&to.length<cap&&from[from.length-1]==ink)to.push(from.pop())
    return n
  }
  function moveList(s){
    var out=[],empty=false
    for(var a=0;a<count;a++){
      if(!s[a].length||s[a].length==cap&&same(s[a]))continue
      empty=false
      for(var b=0;b<count;b++){
        if(!can(s,a,b))continue
        if(!s[b].length){
          // Moving a one-colour tube or trying a second empty tube changes nothing.
          if(empty||same(s[a]))continue
          empty=true
          out.push([a,b])
        }else out.unshift([a,b])
      }
    }
    return out
  }
  // Depth-first search. Returns the full list of moves, null if there is none within the limit.
  function solution(start,limitNodes){
    var seen={},path=[],nodes=0
    function visit(s){
      if(solved(s))return true
      if(++nodes>limitNodes)return false
      var id=s.map(function(t){return t.join('')}).sort().join('|')
      if(seen[id])return false
      seen[id]=1
      var list=moveList(s)
      for(var i=0;i<list.length;i++){
        path.push(list[i])
        if(visit(pour(s,list[i][0],list[i][1])))return true
        path.pop()
        if(nodes>limitNodes)return false
      }
      return false
    }
    return visit(start)?path:null
  }
  function deal(){
    var all=shuffle(seq(colors*cap,function(i){return i%colors}))
    return seq(count,function(i){return i<colors?all.slice(i*cap,i*cap+cap):[]})
  }
  do tubes=deal()
  while(solved(tubes)||!solution(tubes,900))
  o.solution=function(){return solution(tubes,6000)}
  o.pour=function(a,b){
    if(!can(tubes,a,b))return false
    hist.push(tubes)
    tubes=pour(tubes,a,b)
    moved++
    tip=null
    if(tubes[b].length==cap&&same(tubes[b]))burst(tubeX(b),tubeY(b))
    if(solved(tubes))end(true)
    else if(!moveList(tubes).length)say('Brak ruchów. Dotknij Cofnij albo zacznij od nowa.')
    return true
  }
  function tubeX(i){
    var row=F(i/perRow),inRow=M.min(perRow,count-row*perRow)
    return (portrait?512:482)+(i%perRow-(inRow-1)/2)*gap
  }
  function tubeY(i){return count<7?282:142+F(i/perRow)*296}
  o.keep=function(){return [tubes,hist,moved]}
  o.restore=function(q){tubes=q[0];hist=q[1];moved=q[2]}
  o.input=function(t,x,y){
    if(t)return
    var hitTube=-1
    for(var i=0;i<count;i++)if(A(x-tubeX(i))<gap/2&&y>tubeY(i)-30&&y<tubeY(i)+262)hitTube=i
    if(hitTube<0){picked=-1;return}
    if(picked<0){if(tubes[hitTube].length)picked=hitTube;return}
    if(picked==hitTube||o.pour(picked,hitTube))picked=-1
    else picked=tubes[hitTube].length?hitTube:-1
  }
  o.hint=function(){
    var path=solution(tubes,6000)
    picked=-1
    if(path&&path.length){
      tip=path[0]
      say('Przelej z podświetlonej fiolki do oznaczonej strzałką.')
    }else say('Z tego układu trudno wygrać. Cofnij kilka ruchów.')
  }
  o.draw=function(){
    o.info='Ruchy  '+moved
    tubes.forEach(function(t,i){
      var x=tubeX(i),y=tubeY(i)-(i==picked?24:0),lit=i==picked||tip&&tip[0]==i
      box(x-40,y,80,240,'rgba(210,232,255,.13)',26,lit?gold:'rgba(255,255,255,.55)')
      if(lit)box(x-46,y-6,92,12,gold,6)
      t.forEach(function(ink,k){
        var h=y+182-k*54
        box(x-34,h,68,k?56:52,inks[ink],k?4:20)
        // A sign in every layer keeps the colours distinguishable without colour vision.
        txt('●▲■◆+★×=○'.charAt(ink),x,h+27,24,'rgba(17,29,57,.62)')
      })
      if(tip&&tip[1]==i)arrow(x,y-26,PI/2,mint,18)
    })
    btn(842,328,155,59,'Cofnij',function(){
      if(!hist.length)return
      tubes=hist.pop()
      picked=-1
      tip=null
    })
    if(!moved&&picked<0&&count<7)promptBar('Dotknij fiolki, a potem miejsca, do którego chcesz przelać')
  }
}
