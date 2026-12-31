games[7]=function(o){
  var n=6+D*2,s=F(606/n),b=board(n,n,s,512-n*s/2,125),a=[],sel=-1,pair=[],mix=0
  for(var i=0;i<n*n/2;i++){
    var r=1+rand(9);
    a.push(r,rand(2)?r:10-r)
  }
  shuffle(a)
  function ok(i,j){
    if(i==j||!a[i]||!a[j]||a[i]!=a[j]&&a[i]+a[j]!=10)return false
    var u=j%n-i%n,v=F(j/n)-F(i/n),l=M.max(A(u),A(v));
    if(u&&v&&A(u)!=A(v))return false
    for(var k=1;k<l;k++)if(a[i+k*(j-i)/l])return false;
    return true
  }
  function find(){
    for(var i=0;i<a.length;i++)for(var j=i+1;j<a.length;j++)if(ok(i,j))return [i,j];
    return []
  }
  function check(){
    if(!a.some(Boolean))return end(true);
    if(!find().length){
      var vals=a.filter(Boolean);
      mix++;
      shuffle(vals);
      a=vals.concat(seq(n*n-vals.length,function(){
        return 0
      }));
      if(!find().length){
        for(var i=1;i<vals.length;i++)if(a[0]==a[i]||a[0]+a[i]==10){
          var z=a[i];
          a[i]=a[1];
          a[1]=z;
          break
        }
      }
      say('Brak ruchów. Pozostałe liczby zostały przetasowane.')
    }
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||!a[i])return;
    pair=[];
    if(ok(sel,i)){
      a[i]=a[sel]=0;
      sel=-1;
      burst(x,y);
      o.score++;
      check()
    }else sel=i==sel?-1:i
  }
  o.keep=function(){return [a]}
  o.restore=function(q){a=q[0];sel=-1}
  o.hint=function(){
    pair=find();
    sel=pair[0]
  }
  o.draw=function(){
    o.info='Pary '+o.score+' / '+n*n/2;
    b.base();
    a.forEach(function(v,i){
      b.tile(i,!v?navy:pair.indexOf(i)>=0?mint:sel==i?gold:'#fbe5bb',v||'',navy)
    })
  };
  check()
}
