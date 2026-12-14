games[0]=function(o){
  var y=373,v=0,w=236-D*39-L*3,goal=7+L,s=5.3+D+L*.16,a=seq(4,function(i){
    return [565+i*344,251+rand(325)]
  })
  o.live=true;
  o.input=function(t){
    if(!t){
      o.run=true;
      v=-10
    }
  }
  o.step=function(){
    if(!o.run)return;
    y+=v+=.78;
    if(y<91||y>750)return end(false)
    a.forEach(function(p){
      p[0]-=s+(isEndless()?M.min(1.6,o.score*.04):0);
      if(A(p[0]-210)<53&&A(p[1]-y)>w/2-18)end(false)
      if(p[0]<210&&!p[2]){
        p[2]=1;
        burst(210,y);
        if(++o.score==goal&&!isEndless())end(true)
      }
      if(p[0]<-70){
        p[0]+=1376;
        p[1]=248+rand(329);
        p[2]=0
      }
    })
  }
  o.draw=function(){
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal;
    a.forEach(function(p){
      var x=p[0]-34,b=p[1]-w/2,h=b+w;
      box(x,40,68,b-40,'#675d84',12,'#363051');
      island(x-9,b-21,86,24);
      island(x-7,h,82,800-h);
      if(!p[2])sprite(14,x+34,p[1],39)
    });
    sprite(0,210,y,67,v*.03);
    if(!o.run)promptBar('Dotknij, aby wzlecieć')
  }
  o.hint=function(){
    say('Wzbijaj się, kiedy smok jest odrobinę poniżej środka następnej bramy.')
  }
}
