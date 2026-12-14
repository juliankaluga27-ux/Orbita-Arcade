games[21]=function(o){
  var n=18+D*4,s=F(619/n),b=board(n,n,s,512-s*n/2,108),a=seq(n*n,function(){
    return rand(100)<23?1:0
  }),run=false,goal=15+D*20+L*3,lastCell=-1
  function next(){
    a=a.map(function(v,i){
      var z=0;
      for(var y=-1;y<=1;y++)for(var x=-1;x<=1;x++)if(x||y)z+=a[((F(i/n)+y+n)%n)*n+(i%n+x+n)%n];
      return +(z==3||v&&z==2)
    });
    o.score++;
    dirty=true;
    if(!a.some(Boolean))end(false);else if(!classic(id)&&o.score>=goal)end(true)
  }
  o.step=function(){
    if(run&&tick%5==0)next()
  }
  o.input=function(t,x,y){
    var i=b.at(x,y);
    if(t==2){
      lastCell=-1;
      return
    }
    if(i>=0&&i!=lastCell){
      a[i]^=1;
      lastCell=i
    }
  }
  o.hint=function(){
    var k=F(n/2)*n+F(n/2);
    for(var y=-2;y<=2;y++)for(var x=-2;x<=2;x++)a[k+x+y*n]=+(y==0&&A(x)<=1);
    say('Trzy komórki w linii tworzą oscylator.')
  }
  o.draw=function(){
    o.info='Pokolenie  '+o.score+(classic(id)?'':' / '+goal);
    b.base();
    a.forEach(function(v,i){
      box(b.x(i)-s/2,b.y(i)-s/2,s-2,s-2,v?mint:'#23364f',2)
    })
    btn(21,253,149,56,run?'Stop':'Start',function(){
      run=!run
    });
    btn(21,329,149,56,'Krok',function(){
      run=false;
      next()
    });
    btn(21,405,149,56,'Wyczyść',function(){
      run=false;
      o.score=0;
      a=a.map(function(){
        return 0
      })
    })
  }
}
