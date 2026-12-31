games[20]=function(o){
  var n=D+4,s=F(624/n),b=board(n,n,s,512-n*s/2,104),a=seq(n*n,function(){
    return 0
  }),solution=a.slice(),tip=-1
  function toggle(i){
    solution[i]^=1;
    [i,i-n,i+n,i%n?i-1:-1,i%n<n-1?i+1:-1].forEach(function(j){
      if(j>=0&&j<n*n)a[j]^=1
    })
  }
  shuffle(seq(n*n,function(i){
    return i
  })).slice(0,4+D*5+L).forEach(toggle);
  if(!a.some(Boolean))toggle(0)
  o.keep=function(){return [a,solution]}
  o.restore=function(q){a=q[0];solution=q[1]}
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||i<0)return;
    tip=-1;
    toggle(i);
    o.score++;
    if(!a.some(Boolean))end(true)
  }
  o.hint=function(){
    tip=solution.indexOf(1)
  }
  o.draw=function(){
    o.info='Ruchy  '+o.score;
    b.base();
    a.forEach(function(v,i){
      b.tile(i,v?gold:'#293c58');
      if(i==tip)dot(b.x(i),b.y(i),21,red)
    })
  }
}
