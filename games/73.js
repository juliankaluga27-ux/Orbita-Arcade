games[73]=function(o){
  var W=70,H=98,suits=[1,2,4][D],list=spiderDeals[D]||[],rest=M.max(1,list.length-10)
  var deal=!list.length?1+rand(900000):classic(73)||o.daily?list[M.min(list.length-1,10+rand(rest))]:list[L]
  if(!list.length&&!classic(73)&&!o.daily)deal=500+L
  var hist=[],drag=null,tip=null,moved=0,s=setUp(deal)
  // Two decks. With one or two suits the same suits repeat.
  function setUp(n){
    var deck=dealDeck(n,seq(104,function(i){return (suits==1?0:suits==2?F(i/13)%2:F(i/13)%4)*13+i%13}))
    var cols=seq(10,function(i){var k=i<4?6:5,part=deck.splice(0,k);return {down:part.slice(0,k-1),up:part.slice(k-1)}})
    return {stock:deck,done:[],cols:cols}
  }
  function cx(i){return 132+i*76.4}
  function cy(i,k,up){
    var col=s.cols[i],need=col.down.length*11+M.max(0,col.up.length-1)*29,room=572-H,f=need>room?room/need:1
    return 190+(up?col.down.length*11+k*29:k*11)*f
  }
  // The first card of the longest movable run at the end of a column.
  function runStart(up){
    var k=up.length-1
    while(k>0&&cardSuit(up[k-1])==cardSuit(up[k])&&cardRank(up[k-1])==cardRank(up[k])+1)k--
    return k
  }
  o.moves=function(){
    var out=[]
    s.cols.forEach(function(col,i){
      if(!col.up.length)return
      for(var k=runStart(col.up);k<col.up.length;k++){
        var empty=false
        for(var j=0;j<10;j++){
          if(j==i)continue
          var up=s.cols[j].up,top=up[up.length-1]
          if(!up.length){if(empty||!k&&!col.down.length)continue;empty=true;out.push([i,k,j])}
          else if(cardRank(top)==cardRank(col.up[k])+1)out.push([i,k,j])
        }
      }
    })
    if(s.stock.length&&s.cols.every(function(q){return q.up.length}))out.push(['deal'])
    return out
  }
  function tidy(col){
    var k=col.up.length-13
    if(k>=0&&cardRank(col.up[k])==12&&runStart(col.up)<=k){s.done.push(col.up[k]);col.up.splice(k);if(!o.silent)burst(512,300)}
    if(!col.up.length&&col.down.length)col.up=[col.down.pop()]
  }
  o.play=function(m,silent){
    if(!silent){hist.push(JSON.stringify(s));if(hist.length>300)hist.shift()}
    o.silent=silent
    tip=null
    moved++
    if(m[0]=='deal')s.cols.forEach(function(col){col.up.push(s.stock.pop());tidy(col)})
    else{
      s.cols[m[2]].up=s.cols[m[2]].up.concat(s.cols[m[0]].up.splice(m[1]))
      tidy(s.cols[m[0]])
      tidy(s.cols[m[2]])
    }
    if(silent)return
    sound('tap')
    dirty=true
    if(s.done.length==8)end(true)
  }
  o.probe=function(){return {s:s,moves:o.moves()}}
  o.worth=function(m){
    if(m[0]=='deal')return 2
    var a=s.cols[m[0]].up,to=s.cols[m[2]].up,card=a[m[1]],above=a[m[1]-1],top=to[to.length-1]
    var linked=above!==undefined&&cardRank(above)==cardRank(card)+1,kept=linked&&cardSuit(above)==cardSuit(card)
    if(top===undefined)return m[1]||s.cols[m[0]].down.length?kept?-5:m[1]?4:12:-9
    var same=cardSuit(top)==cardSuit(card)
    if(kept)return -6
    return (same?40:10)+(m[1]?linked?-12:0:20+(s.cols[m[0]].down.length?6-s.cols[m[0]].down.length:14))+(a.length-m[1])
  }
  o.hint=function(){
    var b=o.moves().map(function(m){return [o.worth(m),m]}).sort(function(a,b){return b[0]-a[0]})[0]
    if(b&&b[0]>0){tip=b[1];if(tip[0]=='deal')say('Dołóż nowy rząd kart.')}else say('Cofnij kilka ruchów i spróbuj inaczej.')
  }
  function find(x,y){
    if(y<184)return x>790?['deal']:null
    var i=F((x-cx(0)+3)/76.4),col=s.cols[i]
    if(!col)return null
    for(var j=col.up.length-1;j>=0;j--)if(y>=cy(i,j,true)&&y<cy(i,j,true)+H+(j==col.up.length-1?20:0))return [i,j]
    return null
  }
  o.input=function(t,x,y){
    if(!t){
      var q=find(x,y)
      if(q&&q[0]!='deal'&&q[1]<runStart(s.cols[q[0]].up)){say('Razem przenosisz tylko karty po kolei w jednym kolorze.');q=null}
      drag=q&&{from:q,x:x,y:y,sx:x,sy:y}
      return
    }
    if(!drag)return
    drag.x=x;drag.y=y
    if(t==1)return
    var d=drag,from=d.from
    drag=null
    if(from[0]=='deal'){
      if(!s.stock.length)return
      if(s.cols.some(function(q){return !q.up.length}))return say('Najpierw połóż coś na pustym miejscu.')
      return o.play(['deal'])
    }
    var list=o.moves().filter(function(m){return m[0]===from[0]&&m[1]==from[1]})
    if(dist(d.x-d.sx,d.y-d.sy)>14){
      var to=F((d.x-cx(0)+3)/76.4),col=s.cols[to]
      if(col&&to!=from[0]&&(!col.up.length||cardRank(col.up[col.up.length-1])==cardRank(s.cols[from[0]].up[from[1]])+1))o.play([from[0],from[1],to])
      return
    }
    list.sort(function(m,n){return o.worth(n)-o.worth(m)})
    if(list.length)o.play(list[0]);else say('Ta karta nie ma teraz ruchu.')
  }
  o.undo=function(){if(hist.length){s=JSON.parse(hist.pop());tip=null;moved++}}
  o.keep=function(){return {s:s,moved:moved,deal:deal}}
  o.restore=function(q){s=q.s;moved=q.moved;deal=q.deal}
  o.draw=function(){
    o.info='Ruchy  '+moved+'    Zebrane '+s.done.length+' / 8'
    box(126,76,772,690,'#245a78',18)
    seq(8,function(i){if(i<s.done.length)drawCard(s.done[i],cx(0)+i*48,82,W,H-2,true);else if(i==s.done.length)cardPlace(cx(0)+i*48,82,W,H-2)})
    seq(s.stock.length/10,function(i){drawCard(0,cx(9)-i*14,82,W,H-2,false)})
    if(tip&&tip[0]=='deal')box(cx(9)-3,79,W+6,H+4,'rgba(255,207,80,.2)',11,gold)
    var taken=drag&&drag.from[0]!='deal'&&dist(drag.x-drag.sx,drag.y-drag.sy)>14?drag.from:null
    s.cols.forEach(function(col,i){
      if(!col.up.length)cardPlace(cx(i),190,W,H)
      col.down.forEach(function(k,j){drawCard(k,cx(i),cy(i,j),W,H,false)})
      col.up.forEach(function(k,j){if(!(taken&&taken[0]===i&&j>=taken[1]))drawCard(k,cx(i),cy(i,j,true),W,H,true,tip&&tip[0]===i&&j>=tip[1]?gold:null)})
      if(tip&&tip[2]===i)arrow(cx(i)+W/2,cy(i,M.max(0,col.up.length-1),true)+H+16,-PI/2,gold,13)
    })
    if(taken)s.cols[taken[0]].up.slice(taken[1]).forEach(function(k,j){drawCard(k,drag.x-W/2,drag.y-26+j*29,W,H,true,mint)})
    btn(910,120,104,58,'Cofnij',o.undo)
  }
}
