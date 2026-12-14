games[17]=function(o){
  var w=171-20*D-L,x=512,y=621,p=512,u=6,v=-10-D,a=[],bonus=[],wide=0
  for(var i=0;i<10*(4+D+F(L/3));i++)if((i+L)%9!=1)a.push([48+i%10*93,123+F(i/10)*43,rand(16)<D*3+F(L/2)?2:1])
  o.live=true;
  o.input=function(t,X){
    p=limit(X,w/2,1024-w/2);
    o.run=true
  }
  o.step=function(){
    if(!o.run)return;
    if(wide)wide--;
    x+=u;
    y+=v;
    if(x<16||x>1008){
      x=limit(x,16,1008);
      u=-u
    }
    if(y<91){
      y=91;
      v=A(v)
    }
    if(v>0&&y>=643&&y<665&&A(x-p)<w/2+(wide?50:0)+10){
      v=-A(v);
      u=limit((x-p)*.14,-13,13)||1
    }
    for(var j=0;j<a.length;j++){
      var z=a[j];
      if(x>z[0]-13&&x<z[0]+101&&y>z[1]-13&&y<z[1]+50){
        v=-v;
        burst(x,y);
        if(!--z[2]){
          a.splice(j,1);
          if(!rand(5))bonus.push([x,y])
        }
        break
      }
    }
    bonus=bonus.filter(function(t){
      t[1]+=6;
      if(A(t[1]-660)<11&&A(t[0]-p)<w/2+40){
        wide=250;
        return false
      }
      return t[1]<765
    })
    if(!a.length)end(true);
    if(y>780){
      if(!--o.lives)return end(false);
      x=p=512;
      y=621;
      v=-11;
      o.run=false
    }
  }
  o.draw=function(){
    o.info='♥ '+o.lives+'    Cegły  '+a.length;
    a.forEach(function(t){
      box(t[0],t[1],87,37,t[2]==2?white:[mint,gold,red,'#b586ff'][F(t[1]/43)%4],9,navy);
      box(t[0]+5,t[1]+3,77,9,'rgba(255,255,255,.35)',6)
    });
    bonus.forEach(function(t){
      sprite(14,t[0],t[1],36)
    });
    dot(x,y,15,white);
    box(p-w/2-(wide?50:0),660,w+(wide?100:0),26,mint,13,white);
    if(!o.run)promptBar('Dotknij i przesuwaj paletkę')
  }
  o.hint=function(){
    wide=200;
    say('Paletka jest teraz szersza. Łap gwiazdy, żeby przedłużyć efekt.')
  }
}
