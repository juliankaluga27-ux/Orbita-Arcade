games[22]=function(o){
  var n=8+D*2,m=6+D,s=F(M.min(836/n,548/m)),b=board(n,m,s,512-s*n/2,415-s*m/2),a=shuffle(seq(n*m,function(i){
    return 1+F(i/2)%14
  })),pick=-1,link=[],ttl=0
  function path(i,j){
    if(i<0||i==j||a[i]!=a[j])return null
    var x=i%n,y=F(i/n),X=j%n,Y=F(j/n)
    function clear(u,v,k,l){
      var dx=k==u?0:k>u?1:-1,dy=l==v?0:l>v?1:-1;
      while(u!=k||v!=l){
        u+=dx;
        v+=dy;
        if(u>=0&&u<n&&v>=0&&v<m&&v*n+u!=j&&v*n+u!=i&&a[v*n+u])return false
      }
      return true
    }
    for(var q=-1;q<=n;q++)if(clear(x,y,q,y)&&clear(q,y,q,Y)&&clear(q,Y,X,Y))return [[x,y],[q,y],[q,Y],[X,Y]]
    for(q=-1;q<=m;q++)if(clear(x,y,x,q)&&clear(x,q,X,q)&&clear(X,q,X,Y))return [[x,y],[x,q],[X,q],[X,Y]]
    return null
  }
  function find(){
    for(var i=0;i<a.length;i++)if(a[i])for(var j=i+1;j<a.length;j++)if(path(i,j))return [i,j]
  }
  function check(){
    if(!a.some(Boolean))return end(true);
    if(!find()){
      var v=a.filter(Boolean),k=v.indexOf(v[0],1);
      v[k]=v[1];
      v[1]=v[0];
      a=a.map(function(){
        return v.shift()||0
      });
      say('Przełożono płytki, żeby odsłonić parę.')
    }
  }
  check();
  o.keep=function(){return [a]}
  o.restore=function(q){a=q[0];pick=-1}
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||!a[i])return;
    var p=path(pick,i);
    if(p){
      a[pick]=a[i]=0;
      pick=-1;
      o.score++;
      link=p;
      ttl=14;
      check()
    }else pick=i
  }
  o.step=function(){
    if(ttl&&!--ttl){
      link=[];
      dirty=true
    }
  }
  o.hint=function(){
    var p=find();
    if(p){
      pick=p[0];
      link=path(p[0],p[1]);
      ttl=90
    }
  }
  o.draw=function(){
    b.base();
    o.info='Pary  '+o.score+' / '+n*m/2;
    a.forEach(function(v,i){
      if(v)b.tile(i,i==pick?gold:'#fff1d2',String.fromCharCode(64+v),palette[v%6])
    });
    for(var i=1;i<link.length;i++){
      var u=link[i-1],v=link[i];
      line(b.x(0)+u[0]*s,b.y(0)+u[1]*s,b.x(0)+v[0]*s,b.y(0)+v[1]*s,red,6)
    }
  }
}
