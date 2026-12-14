games[4]=function(o){
  var food=seq(35,function(){
    return [45+rand(929),110+rand(625)]
  }),worms=seq(3+D,function(i){
    return {x:165+i*157,y:i%2?202:523,z:0,path:[],len:38}
  }),target=[735,523],goal=12+L*2
  o.live=true;
  o.input=function(t,x,y){
    target=[x,y];
    o.run=true
  }
  function range(w,p){
    return dist(w.x-p[0],w.y-p[1])
  }
  o.step=function(){
    if(!o.run)return;
    worms.forEach(function(w,i){
      var p=i?food.reduce(function(a,b){
        return range(w,a)<range(w,b)?a:b
      }):target
      var d=M.atan2(p[1]-w.y,p[0]-w.x)-w.z;
      w.z+=limit(M.atan2(sin(d),cos(d)),-.23,.23)
      var s=i?3.45+D*.68+(isEndless()?M.min(.7,o.score*.02):0):5.5;
      w.x+=cos(w.z)*s;
      w.y+=sin(w.z)*s
      if(w.x<23||w.x>1001||w.y<96||w.y>745){
        if(!i)return end(false);
        w.z+=PI;
        w.x=limit(w.x,30,994);
        w.y=limit(w.y,106,733)
      }
      w.path.unshift([w.x,w.y]);
      if(w.path.length>w.len)w.path.pop()
      food.forEach(function(q,j){
        if(range(w,q)<22){
          food[j]=[49+rand(920),120+rand(597)];
          w.len=M.min(360,w.len+5);
          if(!i){
            burst(w.x,w.y);
            if(++o.score==goal&&!isEndless())end(true)
          }
        }
      })
      worms.forEach(function(v,j){
        if(j==i)return;
        for(var k=3;k<v.path.length;k+=3)if(range(w,v.path[k])<22){
          if(!i)return end(false);
          w.x=80+rand(820);
          w.y=155;
          w.path=[];
          w.len=25;
          break
        }
      })
    })
  }
  o.draw=function(){
    box(9,81,1006,678,'rgba(7,14,35,.6)',22,mint);
    o.info=isEndless()?'Wynik  '+o.score:o.score+' / '+goal;
    food.forEach(function(p){
      sprite(12,p[0],p[1],25)
    });
    worms.forEach(function(w,i){
      for(var j=w.path.length-1;j>=0;j-=2)dot(w.path[j][0],w.path[j][1],13,[mint,gold,red,'#b483ff','#ef88ca'][i]);
      sprite(i?3:4,w.x,w.y,42)
    });
    if(!o.run)promptBar('Ty sterujesz fioletowym wężem')
  }
  o.hint=function(){
    var w=worms[0];
    target=food.reduce(function(a,b){
      return range(w,a)<range(w,b)?a:b
    });
    say('Obrano kurs na najbliższy kryształ. Omijaj krawędzie.')
  }
}
