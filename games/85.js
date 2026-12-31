// A word search in which the letters left over spell a hidden phrase.
games[85]=function(o){
  var N=[7,8,9][D],cell=F(520/N),b=board(N,N,cell,512-N*cell/2,86),lang=english()?'en':'pl',grid,words,title,phrase,found=[],from=-1,to=-1,tip=-1,finish=0
  var ways=[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]].slice(0,[2,4,8][D])
  function run(p,d,n){
    var x=p%N,y=F(p/N),X=x+d[0]*(n-1),Y=y+d[1]*(n-1)
    return X<0||Y<0||X>=N||Y>=N?null:seq(n,function(i){return (y+d[1]*i)*N+x+d[0]*i})
  }
  // How many times a word can be read on the board, in any direction.
  function readings(w){
    var n=0
    for(var p=0;p<N*N;p++)for(var y=-1;y<2;y++)for(var x=-1;x<2;x++)if(x||y){
      var q=run(p,[x,y],w.length)
      if(q&&q.every(function(i,k){return grid[i]==w[k]}))n++
    }
    return n
  }
  function build(){
    var sets=wordSet(),set=sets[rand(8)],pool=shuffle(set[1].split(' ')),free=N*N,fits={}
    // Words of other groups help only when the chosen group runs out.
    sets.forEach(function(q){if(q!==set)pool=pool.concat(shuffle(q[1].split(' ')))})
    hiddenPhrases[lang].forEach(function(q){var n=q.replace(/ /g,'').length;(fits[n]=fits[n]||[]).push(q)})
    title=set[0]
    grid=seq(N*N,function(){return ''})
    words=[]
    for(var k=0;k<pool.length;k++){
      if(fits[free]&&words.length>=[5,6,8][D]&&(free<14||rand(3)==0))break
      var w=pool[k],best=null
      if(w.length<3||w.length>N||words.some(function(q){return q.w.indexOf(w)>=0||w.indexOf(q.w)>=0}))continue
      for(var n=0;n<60&&!best;n++){
        var q=run(rand(N*N),ways[rand(ways.length)],w.length)
        if(!q||!q.every(function(i,j){return !grid[i]||grid[i]==w[j]}))continue
        var fresh=q.filter(function(i){return !grid[i]}).length
        if(fresh>1&&free-fresh>4)best=[q,fresh]
      }
      if(!best)continue
      best[0].forEach(function(i,j){grid[i]=w[j]})
      free-=best[1]
      words.push({w:w,cells:best[0]})
      if(words.length>=15)break
    }
    if(!fits[free]||words.length<[5,6,8][D])return false
    phrase=fits[free][rand(fits[free].length)]
    var letters=phrase.replace(/ /g,''),at=0
    grid=grid.map(function(q){return q||letters[at++]})
    return words.every(function(q){return readings(q.w)==1})
  }
  while(!build()){}
  function path(p,q){
    var x=q%N-p%N,y=F(q/N)-F(p/N),n=M.max(A(x),A(y)),out=[p]
    if(!n)return out
    var a=R(M.atan2(y,x)/(PI/4))*PI/4,X=R(cos(a)),Y=R(sin(a))
    for(var i=1;i<=n;i++){
      var u=p%N+X*i,v=F(p/N)+Y*i
      if(u<0||v<0||u>=N||v>=N)break
      out.push(v*N+u)
    }
    return out
  }
  o.mark=function(p,q){
    var s=path(p,q).map(function(i){return grid[i]}).join(''),back=s.split('').reverse().join('')
    if(finish)return
    words.forEach(function(w,i){
      if(w.w!=s&&w.w!=back||found.indexOf(i)>=0)return
      found.push(i)
      tip=-1
      burst(b.x(w.cells[w.cells.length>>1]),b.y(w.cells[w.cells.length>>1]))
    })
    if(found.length==words.length)finish=95
  }
  function crossed(){
    var out={}
    found.forEach(function(i){words[i].cells.forEach(function(q){out[q]=1})})
    return out
  }
  o.probe=function(){return {words:words,grid:grid,found:found,phrase:phrase,crossed:crossed(),N:N}}
  o.keep=function(){return finish?null:{grid:grid,words:words,title:title,phrase:phrase,found:found,lang:lang}}
  o.restore=function(q){if(q.lang!=lang)return false;grid=q.grid;words=q.words;title=q.title;phrase=q.phrase;found=q.found}
  o.step=function(){if(finish){dirty=true;if(!--finish)end(true)}}
  o.input=function(t,x,y){
    var i=b.at(x,y)
    if(finish)return
    if(!t){from=to=i;return}
    if(from<0)return
    if(i>=0)to=i
    if(t==2){if(to!=from)o.mark(from,to);from=to=-1}
  }
  o.hint=function(){
    for(var i=0;i<words.length;i++)if(found.indexOf(i)<0){tip=words[i].cells[0];say('Tu zaczyna się słowo: '+words[i].w);return}
  }
  o.draw=function(){
    var out=crossed(),letters=0
    o.info=tr(title)+'   '+found.length+' / '+words.length
    box(512-N*cell/2-12,76,N*cell+24,N*cell+20,'#f6eedc',18)
    c.lineCap='round'
    if(from>=0){var p=path(from,to);line(b.x(p[0]),b.y(p[0]),b.x(p[p.length-1])+.1,b.y(p[p.length-1]),'rgba(85,184,239,.6)',cell*.72)}
    if(tip>=0)dot(b.x(tip),b.y(tip),cell*.42,gold)
    grid.forEach(function(q,i){
      if(finish&&!out[i])dot(b.x(i),b.y(i),cell*.44,95-finish>letters++*2?gold:'rgba(255,207,80,.25)')
      txt(q+'',b.x(i),b.y(i)+1,cell*.55,out[i]?'#b3a88f':navy)
    })
    found.forEach(function(i){var w=words[i].cells,e=w[w.length-1];line(b.x(w[0]),b.y(w[0]),b.x(e),b.y(e),'rgba(216,75,75,.75)',M.max(3,cell*.08))})
    c.lineCap='butt'
    words.forEach(function(w,i){
      var x=205+i%5*153.5,y=634+F(i/5)*36,done=found.indexOf(i)>=0
      box(x-73,y-15,146,30,done?'rgba(255,255,255,.05)':'rgba(255,255,255,.14)',9)
      txt(w.w+'',x,y+1,17,done?'#7f92ae':white,'center',138)
      if(done)line(x-58,y,x+58,y,red,2)
    })
    // The phrase fills in as soon as nothing covers it.
    txt(finish?phrase:'Skreśl wszystkie słowa. Reszta liter to hasło.',512,744,finish?28:18,finish?gold:'#afc3dc','center',740)
  }
}
