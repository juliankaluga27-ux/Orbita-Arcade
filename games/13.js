games[13]=function(o){
  var n=8+D*2,b=board(n,n,F(610/n),208,115),mine={},open={},flag={},flags=false,count=8+D*11+L,ready=false
  function num(i){
    return adjacent(i,n).filter(function(j){
      return mine[j]
    }).length
  }
  function reveal(i){
    if(open[i]||flag[i])return;
    if(!ready){
      ready=true;
      shuffle(seq(n*n,function(j){
        return j
      }).filter(function(j){
        return j!=i&&adjacent(i,n).indexOf(j)<0
      })).slice(0,count).forEach(function(j){
        mine[j]=1
      })
    }
    if(mine[i])return end(false);
    open[i]=true;
    if(!num(i))adjacent(i,n).forEach(reveal);
    if(Object.keys(open).length==n*n-count)end(true)
  }
  o.keep=function(){return ready?[mine,open,flag]:null}
  o.restore=function(q){mine=q[0];open=q[1];flag=q[2];ready=true}
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||i<0||open[i])return;
    if(flags){
      if(flag[i])delete flag[i];else flag[i]=1
    }else reveal(i)
  }
  o.hint=function(){
    for(var i=0;i<n*n;i++)if(!open[i]&&!mine[i]){
      delete flag[i];
      return reveal(i)
    }
  }
  o.draw=function(){
    o.info='Miny  '+count+'    Flagi  '+Object.keys(flag).length;
    b.base();
    btn(29,311,146,62,'Odkrywaj',function(){
      flags=false
    },flags?null:mint);
    btn(29,394,146,62,'Flaga',function(){
      flags=true
    },flags?gold:null)
    for(var i=0;i<n*n;i++){
      var r=open[i]?num(i):0;
      b.tile(i,open[i]?navy:'#ba7845',r||'',[white,mint,gold,red][r]);
      if(flag[i])sprite(5,b.x(i),b.y(i),41);
      if(mode=='lost'&&mine[i])sprite(13,b.x(i),b.y(i),41)
    }
  }
}
