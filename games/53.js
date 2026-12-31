games[53]=function(o){
  var N=5+D+(L>4?1:0),cell=F(630/N),b=board(N,N,cell,512-N*cell/2,100),links=seq(N*N,function(){return 0}),good,source=F(N/2)*N+F(N/2),wet={},leaves,tip=-1,turns=0
  // Links: 1 right, 2 down, 4 left, 8 up. A random tree joins every field with the spring.
  function neighbour(i,k){
    var x=i%N+[1,0,-1,0][k],y=F(i/N)+[0,1,0,-1][k]
    return x<0||y<0||x>=N||y>=N?-1:y*N+x
  }
  var seen={},open=[source]
  seen[source]=1
  while(open.length){
    // Mostly continue the newest branch, sometimes start from an older one.
    var n=rand(4)?open.length-1:rand(open.length),i=open[n],ways=[0,1,2,3].filter(function(k){var j=neighbour(i,k);return j>=0&&!seen[j]})
    if(!ways.length||i==source&&[1,2,4,8].filter(function(m){return links[i]&m}).length>2){open.splice(n,1);continue}
    var k=ways[rand(ways.length)],j=neighbour(i,k)
    links[i]|=1<<k
    links[j]|=1<<(k+2)%4
    seen[j]=1
    open.push(j)
  }
  function turned(v){return (v<<1|v>>3)&15}
  function count(v){return (v&1)+(v>>1&1)+(v>>2&1)+(v>>3&1)}
  good=links.slice()
  leaves=seq(N*N,function(i){return i}).filter(function(i){return i!=source&&count(good[i])==1&&good[i]})
  links=links.map(function(v){for(var r=rand(4);r--;)v=turned(v);return v})
  function flow(){
    var queue=[source]
    wet={}
    wet[source]=1
    for(var n=0;n<queue.length;n++)for(var k=0;k<4;k++){
      var j=neighbour(queue[n],k)
      if(j>=0&&!wet[j]&&links[queue[n]]&1<<k&&links[j]&1<<(k+2)%4){wet[j]=1;queue.push(j)}
    }
  }
  flow()
  function watered(){return leaves.filter(function(i){return wet[i]}).length}
  if(watered()==leaves.length){links[leaves[0]]=turned(links[leaves[0]]);flow()}
  o.probe=function(){return {links:links,good:good}}
  o.turn=function(i){
    var before=watered()
    links[i]=turned(links[i])
    turns++
    tip=-1
    flow()
    sound(watered()>before?'point':'tap')
    dirty=true
    if(watered()==leaves.length)end(true)
  }
  o.keep=function(){return [links,turns]}
  o.restore=function(q){links=q[0];turns=q[1];flow()}
  o.input=function(t,x,y){if(!t){var i=b.at(x,y);if(i>=0)o.turn(i)}}
  o.hint=function(){
    // Put one wrong pipe into its proper place.
    var wrong=links.map(function(v,i){return i}).filter(function(i){return links[i]!=good[i]})
    if(!wrong.length)return
    var i=wrong.filter(function(j){return [0,1,2,3].some(function(k){return wet[neighbour(j,k)]})})[0]
    if(i===undefined)i=wrong[0]
    links[i]=good[i]
    flow()
    tip=i
    if(watered()==leaves.length)end(true)
  }
  o.draw=function(){
    o.info='Kwiaty  '+watered()+' / '+leaves.length+'    Obroty  '+turns
    b.base()
    links.forEach(function(v,i){
      var x=b.x(i),y=b.y(i),w=wet[i],h=cell/2-2
      b.tile(i,i==tip?'#c9a83c':(i%N+F(i/N))%2?'#7a5a3e':'#856346')
      ;[[cell*.26,w?'#1c6f96':'#565f70'],[cell*.16,w?'#55c8ff':'#a9b3c4']].forEach(function(q){
        for(var k=0;k<4;k++)if(v&1<<k)line(x,y,x+[h,0,-h,0][k],y+[0,h,0,-h][k],q[1],q[0])
        dot(x,y,q[0]*.5,q[1])
      })
      if(i==source){dot(x,y,cell*.27,'#2f86ff');dot(x,y,cell*.17,'#bfeaff')}
      else if(leaves.indexOf(i)>=0){
        var r=cell*.12
        if(w)for(k=0;k<5;k++)dot(x+cos(k*TA/5)*r*1.5,y+sin(k*TA/5)*r*1.5,r,['#ff8fc4','#ffcf50','#c9a2ff'][i%3])
        dot(x,y,r*1.05,w?'#fff3b0':'#5f8f4c')
      }
    })
  }
}
