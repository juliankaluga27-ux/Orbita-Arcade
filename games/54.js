games[54]=function(o){
  var q=numberPictures[L+D*10],n=q[1],cell=F(470/n),b=board(n,n,cell,386,246),name=q[0],given=q[3],cross=false,paintAs=null,wrong=null
  var picture=seq(n*n,function(i){return q[2][F(i/n)]>>(n-1-i%n)&1}),a=seq(n*n,function(i){return given.indexOf(i)>=0?1:0})
  function clue(list){
    var out=[],k=0
    list.concat(0).forEach(function(v){if(v==1)k++;else if(k){out.push(k);k=0}})
    return out.length?out:[0]
  }
  function row(g,y){return g.slice(y*n,y*n+n)}
  function column(g,x){return seq(n,function(y){return g[y*n+x]})}
  var rows=seq(n,function(y){return clue(row(picture,y))}),columns=seq(n,function(x){return clue(column(picture,x))})
  function same(p,q){return p.join()==q.join()}
  function check(){
    for(var i=0;i<n;i++)if(!same(clue(row(a,i)),rows[i])||!same(clue(column(a,i)),columns[i]))return
    o.answer=name
    o.finished=true
    say('To '+name.toLowerCase()+'!')
    dirty=true
    if(o.instant)return end(true)
    setTimeout(function(){if(g===o&&mode=='play')end(true)},1300)
  }
  o.probe=function(){return {a:a,picture:picture,cell:function(i){return [b.x(i),b.y(i)]}}}
  o.keep=function(){return [a]}
  o.restore=function(q){a=q[0]}
  o.input=function(t,x,y){
    if(o.finished)return
    var i=b.at(x,y)
    if(!t)paintAs=null
    if(i>=0&&given.indexOf(i)<0&&t<2){
      // The first field decides whether the whole stroke fills or clears.
      if(paintAs===null)paintAs=a[i]?0:cross?2:1
      if(a[i]!=paintAs&&(paintAs==0||!a[i]))a[i]=paintAs
      if(wrong==i)wrong=null
    }
    if(t==2){paintAs=null;check()}
  }
  o.hint=function(){
    if(o.finished)return
    for(var pass=0;pass<2;pass++)for(var i=0;i<n*n;i++)if(pass?picture[i]&&a[i]!=1:a[i]==1&&!picture[i]){
      a[i]=picture[i]
      wrong=i
      return check()
    }
  }
  o.draw=function(){
    o.info=o.finished?name:'Zamalowane  '+a.filter(function(v){return v==1}).length+' / '+picture.filter(Boolean).length
    box(132,86,760,660,fade,17)
    for(var i=0;i<n;i++){
      var ok=same(clue(row(a,i)),rows[i]),y=b.y(i*n),x=b.x(i),size=n>8?23:27
      if(i%2){box(144,y-cell/2,242,cell,'rgba(255,255,255,.05)');box(x-cell/2,96,cell,150,'rgba(255,255,255,.05)')}
      rows[i].slice().reverse().forEach(function(v,k){txt(v,366-k*32,y,size,ok?'#6f86a3':white)})
      ok=same(clue(column(a,i)),columns[i])
      columns[i].slice().reverse().forEach(function(v,k){txt(v,x,228-k*28,size,ok?'#6f86a3':white)})
    }
    a.forEach(function(v,i){
      var x=b.x(i),y=b.y(i),h=cell/2
      box(x-h+1.5,y-h+1.5,cell-3,cell-3,v==1?(o.finished?palette[(i%n+F(i/n))%6]:wrong==i?gold:mint):'#e7edf5',4)
      if(v==2&&!o.finished){line(x-h*.4,y-h*.4,x+h*.4,y+h*.4,'#8b9ab0',4);line(x+h*.4,y-h*.4,x-h*.4,y+h*.4,'#8b9ab0',4)}
    })
    for(i=5;i<n;i+=5){line(386+i*cell,246,386+i*cell,246+n*cell,navy,4);line(386,246+i*cell,386+n*cell,246+i*cell,navy,4)}
    btn(900,300,112,58,'Maluj',function(){cross=false},cross?null:gold)
    btn(900,372,112,58,'Krzyżyk',function(){cross=true},cross?gold:null)
  }
}
// Name, size, rows as binary numbers, fields shown from the start so that no guessing is needed.
var numberPictures=[["Serce",6,[51,63,63,63,30,12],[]],["Dom",6,[12,30,63,18,18,30],[]],["Drzewko",6,[12,30,63,30,12,12],[]],["Strzałka",6,[8,24,63,63,24,8],[]],["Grzybek",6,[30,63,63,12,12,30],[]],["Łódka",6,[8,12,14,8,63,30],[]],["Klucz",6,[28,20,28,8,12,12],[]],["Kubek",6,[60,63,61,63,60,24],[]],["Rybka",6,[1,29,63,55,29,1],[]],["Korona",6,[45,45,63,63,45,63],[]],["Kotek",8,[129,195,255,189,255,231,126,60],[]],["Rakieta",8,[24,60,36,60,60,126,219,153],[56]],["Parasol",8,[24,126,255,255,153,24,26,28],[32]],["Kaczka",8,[56,104,126,56,188,254,126,60],[]],["Motylek",8,[195,231,255,102,60,126,231,195],[]],["Jabłko",8,[12,24,126,255,255,255,126,36],[]],["Robot",8,[24,126,90,126,24,255,189,36],[]],["Kwiatek",8,[36,126,36,126,60,153,90,60],[49,54]],["Autko",8,[0,60,108,255,255,255,102,102],[]],["Lampa",8,[60,60,126,126,255,24,24,126],[]],["Sowa",10,[771,1023,819,891,975,1023,510,438,510,204],[]],["Zamek",10,[645,903,951,1023,891,1023,1023,975,975,975],[]],["Wieloryb",10,[3,7,514,890,510,1023,767,1023,510,252],[]],["Ufoludek",10,[258,132,252,510,819,1023,510,252,72,204],[]],["Choinka",10,[48,120,252,120,252,510,252,510,1023,48],[]],["Żółw",10,[7,245,511,1023,1023,1020,510,396,396,0],[]],["Czajnik",10,[48,120,252,1023,766,766,1023,254,252,252],[]],["Balon",10,[120,252,510,438,438,252,120,72,120,120],[]],["Jeżyk",10,[168,508,1022,1023,1019,1023,1023,510,396,0],[]],["Latarnia",10,[48,120,633,252,72,120,72,252,204,510],[91]]]
