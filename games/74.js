games[74]=function(o){
  var N=[8,10,12][D],cell=F(528/N),b=board(N,N,cell,512-N*cell/2,86),lang=english()?'en':'pl',letters=lang=='en'?'ABCDEFGHIKLMNOPRSTUVWY':'AĄBCĆDEĘFGHIJKLŁMNŃOÓPRSŚTUWYZŻ'
  var ways=[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]].slice(0,[2,4,8][D]),grid,words,title,found=[],from=-1,to=-1,tip=-1
  var inks=['#ff8a80','#ffcf50','#55efd1','#7db4ff','#c99bff','#ffab5e','#9be36c','#ff9ad0','#6fe0ee','#d9c08a']
  function build(){
    var set=wordSet()[rand(8)],pool=shuffle(set[1].split(' ').filter(function(w){return w.length>2&&w.length<=N-1})),want=[6,8,9][D]
    title=set[0]
    grid=seq(N*N,function(){return ''})
    words=[]
    for(var k=0;k<pool.length&&words.length<want;k++){
      var w=pool[k]
      if(words.some(function(q){return q.w.indexOf(w)>=0||w.indexOf(q.w)>=0}))continue
      for(var n=0;n<120;n++){
        var d=ways[rand(ways.length)],x=rand(N),y=rand(N),X=x+d[0]*(w.length-1),Y=y+d[1]*(w.length-1)
        if(X<0||Y<0||X>=N||Y>=N)continue
        var cells=seq(w.length,function(i){return (y+d[1]*i)*N+x+d[0]*i})
        if(!cells.every(function(q,i){return !grid[q]||grid[q]==w[i]}))continue
        cells.forEach(function(q,i){grid[q]=w[i]})
        words.push({w:w,cells:cells})
        break
      }
    }
    grid=grid.map(function(q){return q||letters[rand(letters.length)]})
    return words.length==want
  }
  while(!build()){}
  // Cells from one field to another when they lie in a straight line, otherwise the nearest straight line.
  function path(p,q){
    var x=q%N-p%N,y=F(q/N)-F(p/N),n=M.max(A(x),A(y))
    if(!n)return [p]
    var a=R(M.atan2(y,x)/(PI/4)),X=R(cos(a*PI/4)),Y=R(sin(a*PI/4)),out=[]
    for(var i=0;i<=n;i++){
      var u=p%N+X*i,v=F(p/N)+Y*i
      if(u<0||v<0||u>=N||v>=N)break
      out.push(v*N+u)
    }
    return out
  }
  o.mark=function(p,q){
    var line=path(p,q),s=line.map(function(i){return grid[i]}).join(''),back=s.split('').reverse().join('')
    words.forEach(function(w,i){
      if(w.w!=s&&w.w!=back||found.some(function(f){return f.i==i}))return
      found.push({i:i,line:line})
      tip=-1
      burst(b.x(line[line.length>>1]),b.y(line[line.length>>1]))
    })
    if(found.length==words.length)end(true)
  }
  o.probe=function(){return {words:words,grid:grid,found:found,N:N}}
  o.keep=function(){return {grid:grid,words:words,title:title,found:found,lang:lang}}
  o.restore=function(q){if(q.lang!=lang)return false;grid=q.grid;words=q.words;title=q.title;found=q.found}
  o.input=function(t,x,y){
    var i=b.at(x,y)
    if(!t){from=to=i;return}
    if(from<0)return
    if(i>=0)to=i
    if(t==2){if(to!=from)o.mark(from,to);from=to=-1}
  }
  o.hint=function(){
    for(var i=0;i<words.length;i++)if(!found.some(function(f){return f.i==i})){tip=words[i].cells[0];say('Tu zaczyna się słowo: '+words[i].w);return}
  }
  function stroke(line,color,wide){
    c.lineCap='round'
    window.line(b.x(line[0]),b.y(line[0]),b.x(line[line.length-1])+.1,b.y(line[line.length-1]),color,wide)
    c.lineCap='butt'
  }
  o.draw=function(){
    o.info=tr(title)+'   '+found.length+' / '+words.length
    box(512-N*cell/2-12,76,N*cell+24,N*cell+20,'#f6eedc',18)
    c.globalAlpha=.6
    found.forEach(function(f){stroke(f.line,inks[f.i],cell*.72)})
    if(from>=0)stroke(path(from,to),'#55b8ef',cell*.72)
    c.globalAlpha=1
    if(tip>=0)dot(b.x(tip),b.y(tip),cell*.42,gold)
    grid.forEach(function(q,i){txt(q+'',b.x(i),b.y(i)+1,cell*.55,navy)})
    words.forEach(function(w,i){
      var x=258+i%3*254,y=644+F(i/3)*41,done=found.some(function(f){return f.i==i})
      box(x-119,y-17,238,34,done?inks[i]:'rgba(255,255,255,.1)',10)
      txt(w.w+'',x,y+1,20,done?navy:white,'center',230)
    })
  }
}
