games[86]=function(o){
  var lang=english()?'en':'pl',W=[11,13,15][D],H=[7,8,8][D],want=[5,8,11][D],rows=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'],words,cells,given,typed={},sel=-1,word=0,cell,X,Y,wide,high
  if(lang=='pl')rows.push('ĄĆĘŁŃÓŚŹŻ')
  // Words cross at common letters. Two words never run side by side.
  function build(){
    var pool=shuffle(crosswordClues[lang].split('|').map(function(q){return q.split(':')})).filter(function(q){return q[0].length<=[6,7,9][D]}),grid={},along=[{},{}],x,y
    words=[]
    function fits(w,x,y,d){
      var cross=0,dx=d?0:1,dy=d?1:0
      if(x<0||y<0||x+dx*(w.length-1)>=W||y+dy*(w.length-1)>=H||grid[(y-dy)*100+x-dx]||grid[(y+dy*w.length)*100+x+dx*w.length])return 0
      for(var i=0;i<w.length;i++){
        var u=x+dx*i,v=y+dy*i,old=grid[v*100+u]
        if(old){if(old!=w[i]||along[d][v*100+u])return 0;cross++}
        else if(grid[(v+dx)*100+u+dy]||grid[(v-dx)*100+u-dy])return 0
      }
      return cross
    }
    function put(q,x,y,d){
      words.push({w:q[0],clue:q[1],x:x,y:y,d:d})
      for(var i=0;i<q[0].length;i++){var k=(y+(d?i:0))*100+x+(d?0:i);grid[k]=q[0][i];along[d][k]=1}
    }
    var first=pool.filter(function(q){return q[0].length>4})[0]
    put(first,F((W-first[0].length)/2),F(H/2),0)
    for(var round=0;round<2;round++)for(var k=0;k<pool.length&&words.length<want;k++){
      if(words.some(function(q){return q.w==pool[k][0]}))continue
      var best=null
      for(y=0;y<H;y++)for(x=0;x<W;x++)for(var d=0;d<2;d++){
        var n=fits(pool[k][0],x,y,d)
        if(n&&(!best||n*10+rand(8)>best[0]))best=[n*10+rand(8),x,y,d]
      }
      if(best)put(pool[k],best[1],best[2],best[3])
    }
    return words.length==want
  }
  while(!build()){}
  function layout(){
    var x0=99,y0=99,x1=0,y1=0,number={},n=0
    words.forEach(function(q){x0=M.min(x0,q.x);y0=M.min(y0,q.y);x1=M.max(x1,q.x+(q.d?0:q.w.length-1));y1=M.max(y1,q.y+(q.d?q.w.length-1:0))})
    words.forEach(function(q){q.x-=x0;q.y-=y0})
    wide=x1-x0+1;high=y1-y0+1
    words.sort(function(a,b){return a.y-b.y||a.x-b.x||a.d-b.d})
    cells={}
    words.forEach(function(q){
      var k=q.y*100+q.x
      q.n=number[k]=number[k]||++n
      q.at=seq(q.w.length,function(i){return k+(q.d?i*100:i)})
      q.at.forEach(function(i,j){cells[i]=q.w[j]})
    })
  }
  layout()
  given={}
  function measure(){
    cell=F(M.min(58,372/high,740/wide))
    X=512-wide*cell/2
    Y=84+(376-high*cell)/2
  }
  measure()
  sel=words[0].at[0]
  function full(q){return q.at.every(function(i){return typed[i]})}
  function good(q){return q.at.every(function(i){return typed[i]==cells[i]})}
  function next(){
    // The next empty field of this word, or the first unfinished word.
    var q=words[word],from=q.at.indexOf(sel)
    for(var i=1;i<=q.at.length;i++){var k=q.at[(from+i)%q.at.length];if(!typed[k]){sel=k;return}}
    if(!good(q))return
    for(i=1;i<=words.length;i++){
      var j=(word+i)%words.length
      if(!good(words[j])){word=j;sel=words[j].at.filter(function(k){return typed[k]!=cells[k]})[0];return}
    }
  }
  o.type=function(q){
    if(sel<0||given[sel]&&q!=cells[sel])return next()
    typed[sel]=q
    var done=words.filter(function(w){return w.at.indexOf(sel)>=0&&good(w)}).length
    sound(done?'point':'tap')
    if(words.every(good))return end(true)
    next()
  }
  function erase(){
    var q=words[word],i=q.at.indexOf(sel)
    if(!typed[sel]||given[sel]){if(i>0)sel=q.at[i-1]}
    if(!given[sel])delete typed[sel]
  }
  o.probe=function(){return {words:words,cells:cells,typed:typed,sel:sel,word:word,cell:function(k){return [X+(k%100+.5)*cell,Y+(F(k/100)+.5)*cell]}}}
  o.keep=function(){return {words:words,typed:typed,given:given,sel:sel,word:word,lang:lang}}
  o.restore=function(q){if(q.lang!=lang)return false;words=q.words;layout();measure();typed=q.typed;given=q.given;sel=q.sel;word=q.word}
  function kx(r,i){return 512-(rows[r].length-1)*37.5+i*75}
  function ky(r){return 552+r*58}
  o.input=function(t,x,y){
    if(t)return
    if(y>522){
      for(var r=0;r<rows.length;r++)for(var i=0;i<rows[r].length;i++)if(A(x-kx(r,i))<37&&A(y-ky(r))<29)return o.type(rows[r][i])
      if(A(x-836)<56&&A(y-ky(2))<29)erase()
      return
    }
    var u=F((x-X)/cell),v=F((y-Y)/cell),k=v*100+u
    if(u<0||v<0||!cells[k])return
    var both=[]
    words.forEach(function(q,j){if(q.at.indexOf(k)>=0)both.push(j)})
    // A second tap on a crossing changes the direction.
    word=both.length>1&&(sel==k?both[0]==word:both.indexOf(word)<0&&words[word].d==words[both[1]].d)?both[1]:both.indexOf(word)>=0&&sel!=k?word:both[0]
    sel=k
  }
  o.hint=function(){
    var q=words[word]
    if(typed[sel]==cells[sel])sel=q.at.filter(function(i){return typed[i]!=cells[i]})[0]
    if(sel===undefined){sel=q.at[0];next()}
    given[sel]=1
    o.type(cells[sel])
  }
  o.draw=function(){
    var q=words[word]
    o.info='Słowa  '+words.filter(good).length+' / '+words.length
    box(126,76,772,690,'#22395c',18)
    Object.keys(cells).forEach(function(k){
      k=+k
      var x=X+k%100*cell,y=Y+F(k/100)*cell,wrong=words.some(function(w){return w.at.indexOf(k)>=0&&full(w)&&!good(w)}),ready=words.some(function(w){return w.at.indexOf(k)>=0&&good(w)})
      box(x+1,y+1,cell-2,cell-2,k==sel?gold:q.at.indexOf(k)>=0?'#cfe6ff':ready?'#d2f3df':'#fdf7ea',5)
      if(typed[k])txt(typed[k]+'',x+cell/2,y+cell/2+2,cell*.58,given[k]?'#2d6cb5':wrong&&typed[k]!=cells[k]?'#d23b45':navy)
      else if(quiet()&&k==sel)txt(cells[k]+'',x+cell*.78,y+cell*.78,cell*.26,'#8a7d5c')
    })
    words.forEach(function(w){txt(w.n,X+w.x*cell+cell*.17,Y+w.y*cell+cell*.2,cell*.25,'#7a6f58')})
    box(140,470,744,46,'rgba(8,16,36,.6)',12)
    arrow(168,493,q.d?PI/2:0,mint,11)
    txt(q.n+'. '+tr(q.clue)+' ('+q.w.length+')',530,494,23,white,'center',670)
    rows.forEach(function(row,r){row.split('').forEach(function(s,i){
      box(kx(r,i)-34,ky(r)-26,68,52,'#f6eedc',10)
      txt(s+'',kx(r,i),ky(r)+1,26,navy)
    })})
    box(784,ky(2)-26,104,52,'#c9d6ea',10)
    txt('Usuń',836,ky(2)+1,21,navy,'center',92)
  }
}
