games[64]=function(o){
  var q=islandBoards[L+D*10],W=q[0],H=q[1],cells=q[2],need=q[3].split('').map(Number),good=q[4].split('').map(Number),S=F(M.min(640/W,632/H)),b=board(W,H,S,512-W*S/2,102+(632-H*S)/2)
  var lanes=[],hist=[],tip=-1,from=-1
  cells.forEach(function(i){
    for(var j=i+1;j%W;j++)if(cells.indexOf(j)>=0){lanes.push([i,j]);break}
    for(j=i+W;j<W*H;j+=W)if(cells.indexOf(j)>=0){lanes.push([i,j]);break}
  })
  var a=lanes.map(function(){return 0})
  function flat(q){return F(q[0]/W)==F(q[1]/W)}
  function cross(p,q){
    if(flat(p)==flat(q))return false
    var h=flat(p)?p:q,v=flat(p)?q:p,y=F(h[0]/W),x=v[0]%W
    return x>h[0]%W&&x<h[1]%W&&y>F(v[0]/W)&&y<F(v[1]/W)
  }
  function count(i){return lanes.reduce(function(sum,q,k){return sum+(q[0]==i||q[1]==i?a[k]:0)},0)}
  function joined(){
    var seen=[cells[0]]
    for(var n=0;n<seen.length;n++)lanes.forEach(function(q,k){
      var j=q[0]==seen[n]?q[1]:q[1]==seen[n]?q[0]:-1
      if(a[k]&&j>=0&&seen.indexOf(j)<0)seen.push(j)
    })
    return seen.length==cells.length
  }
  o.build=function(k,v){
    if(v&&lanes.some(function(q,j){return a[j]&&cross(q,lanes[k])}))return say('Mosty nie mogą się krzyżować.')
    hist.push([k,a[k]])
    a[k]=v
    tip=-1
    dirty=true
    if(cells.every(function(i,j){return count(i)==need[j]})){
      if(joined())end(true)
      else say('Liczby się zgadzają, ale wszystkie wyspy muszą tworzyć jedną całość.')
    }
  }
  o.probe=function(){return {a:a,good:good,lanes:lanes,cell:function(i){return [b.x(i),b.y(i)]}}}
  o.keep=function(){return [a,hist]}
  o.restore=function(q){a=q[0];hist=q[1]}
  o.input=function(t,x,y,p){
    var i=b.at(x,y)
    if(!t){from=cells.indexOf(i)>=0?i:-1;return}
    if(t!=2)return
    var dx=x-p[0],dy=y-p[1],best=-1,near=S*.45
    if(from>=0){
      // A swipe from an island towards its neighbour.
      if(dist(dx,dy)<S*.35)return
      lanes.forEach(function(q,k){
        if(q[0]!=from&&q[1]!=from)return
        var sign=q[0]==from?1:-1
        if(flat(q)?A(dx)>A(dy)&&dx*sign>0:A(dy)>A(dx)&&dy*sign>0)best=k
      })
    }else lanes.forEach(function(q,k){
      // Or a tap on the water between two islands.
      var x1=b.x(q[0]),y1=b.y(q[0]),x2=b.x(q[1]),y2=b.y(q[1]),away=flat(q)?A(y-y1):A(x-x1)
      if((flat(q)?x>x1&&x<x2:y>y1&&y<y2)&&away<near-(a[k]?4:0)){near=away;best=k}
    })
    if(best>=0)o.build(best,(a[best]+1)%3)
  }
  o.hint=function(){
    for(var pass=0;pass<2;pass++)for(var k=0;k<lanes.length;k++)if(a[k]!=good[k]&&(pass||a[k]>good[k])){
      o.build(k,good[k])
      tip=k
      return
    }
  }
  o.draw=function(){
    o.info='Gotowe wyspy  '+cells.filter(function(i,j){return count(i)==need[j]}).length+' / '+cells.length
    box(512-W*S/2-9,102+(632-H*S)/2-9,W*S+18,H*S+18,'#1f6a9c',20,'rgba(255,255,255,.35)')
    lanes.forEach(function(q,k){
      var x1=b.x(q[0]),y1=b.y(q[0]),x2=b.x(q[1]),y2=b.y(q[1])
      line(x1,y1,x2,y2,'rgba(255,255,255,.1)',2)
      for(var j=0;j<a[k];j++){
        var e=(j-(a[k]-1)/2)*15
        line(x1+(flat(q)?0:e),y1+(flat(q)?e:0),x2+(flat(q)?0:e),y2+(flat(q)?e:0),k==tip?mint:'#e2b274',8)
      }
    })
    cells.forEach(function(i,j){
      var n=count(i),x=b.x(i),y=b.y(i)
      dot(x,y+3,S*.4,'#e9cf92')
      dot(x,y,S*.36,n==need[j]?'#4fae62':n>need[j]?red:'#f6edd4')
      txt(need[j],x,y+1,S*.38,n==need[j]||n>need[j]?white:navy)
    })
    btn(842,328,155,59,'Cofnij',function(){
      var last=hist.pop()
      if(last){a[last[0]]=last[1];tip=-1}
    })
  }
}
// Boards from logic-generator.js, each with one solution unless the game accepts any.
var islandBoards=[[6,6,[0,2,18,20,30,34],"436342","221222"],[6,6,[6,8,10,20,32,34],"133344","111222"],[6,6,[1,4,13,20,22,31,34],"3431544","2122122"],[6,6,[1,3,5,13,16,24,28],"3422223","212112"],[6,6,[0,5,13,17,25,28,30,35],"42232144","22011212"],[6,6,[0,4,11,16,18,23,30,34],"33125231","12210121"],[6,6,[1,4,15,17,19,22,31,33,35],"212342233","1102012112"],[6,6,[0,2,5,7,10,12,14,24,28],"342234233","212021212"],[6,6,[0,3,5,8,10,18,20,30,32,34],"3312223352","21111101221"],[6,6,[0,4,7,9,12,21,25,28,30,33],"3333223232","2111221012"],[8,7,[1,3,7,18,20,22,31,41,46,53,55],"33313434413","1221122221"],[8,7,[3,5,7,8,10,21,27,30,48,51,54],"34121231232","12121101111"],[8,7,[9,11,15,20,22,27,29,43,45,47,49,54],"463236231132","2222121220101"],[8,7,[3,7,8,13,18,23,27,29,40,42,45,47],"331122232432","21101102111111"],[8,7,[1,3,7,10,12,21,23,25,34,45,49,52,55],"2134335322354","0212221122122"],[8,7,[0,2,4,7,16,18,31,32,36,48,50,52,54],"3653541544242","2122211220122202"],[8,7,[2,5,7,8,11,23,27,29,32,34,41,43,45,47],"33221354331444","1211102122211112"],[8,7,[0,2,4,7,16,18,22,31,32,38,47,48,50,54],"36434612121133","21222121110100211"],[8,7,[0,3,7,16,18,20,22,31,32,38,44,47,48,50,53],"343443313232232","21212111112002202"],[8,7,[0,3,7,9,13,16,20,23,25,27,41,44,48,53,55],"211233234232343","110012011101222121"],[10,8,[2,4,7,9,10,22,27,29,33,35,42,49,60,62,65,67,69],"22221364231233354","111012111220210022112"],[10,8,[0,2,5,7,9,21,23,29,41,45,47,49,61,69,72,75,78],"12551212475421251","110221201102122211021"],[10,8,[0,3,5,8,17,19,21,25,28,34,39,43,45,48,63,71,75,79],"235212341144412344","210220111210012221112"],[10,8,[1,4,9,12,16,18,20,27,29,41,46,49,60,62,66,74,77,79],"431241223464334233","2210020110220121221221"],[10,8,[0,5,11,13,17,19,30,32,37,39,50,52,55,57,59,70,75,77,79],"3212523682462644464","21011220202222022200222222"],[10,8,[0,4,6,8,21,26,28,41,45,47,50,53,61,65,68,70,72,74,79],"2342334232521443331","1120111121200212212121"],[10,8,[1,6,9,10,13,15,17,30,32,41,49,52,55,61,63,67,69,70,72,75],"24324525422224553442","2021112112122202100022222"],[10,8,[1,6,8,10,12,14,17,19,32,34,36,39,50,57,62,66,70,74,77,79],"14114324665522214432","11210120220222111120220210"],[10,8,[1,4,9,10,13,15,21,24,41,43,45,49,54,60,63,65,67,69,71,74,76],"232233425554212113341","201011120122012221122000111"],[10,8,[0,2,4,7,9,13,16,18,20,29,38,43,47,49,52,56,67,70,74,76,79],"464214433322354413332","22222000122112012021121211"]]
