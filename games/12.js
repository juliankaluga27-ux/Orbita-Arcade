games[12]=function(o){
  var n=[4,6,8][D],s=142,b=board(n,4,F(M.min(149,930/n)),512-n*F(M.min(149,930/n))/2,D==2?181:119),cards=shuffle(seq(n*4,function(i){
    return F(i/2)
  })),up=[],done={},wait=0,tries=n*5-L-1-D*2,show=0
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t||i<0||wait||done[i]||up.indexOf(i)>=0)return;
    up.push(i);
    if(up.length==2){
      tries--;
      wait=21
    }
  }
  o.step=function(){
    if(show&&!--show)dirty=true;
    if(wait&&!--wait){
      dirty=true;
      if(cards[up[0]]==cards[up[1]]){
        done[up[0]]=done[up[1]]=1;
        o.score++;
        burst(b.x(up[1]),b.y(up[1]))
      }
      up=[];
      if(o.score==n*2||tries<=0)end(o.score==n*2)
    }
  }
  o.hint=function(){
    show=42
  }
  o.draw=function(){
    o.info='Próby  '+tries+'     Pary  '+o.score;
    b.base();
    cards.forEach(function(v,i){
      var open=show||up.indexOf(i)>=0||done[i];
      b.tile(i,done[i]?'#267c80':open?'#fff1c8':'#3e5491');
      if(open)sprite(v,b.x(i),b.y(i),D==2?93:120);else{
        dot(b.x(i),b.y(i),39,'#24396b');
        txt('?',b.x(i),b.y(i),43,mint)
      }
    })
  }
}
