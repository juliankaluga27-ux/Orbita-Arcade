games[11]=function(o){
  var eggs=[[0,0,1,2,0],[0,1,1,2,0],[2,0,1,0,2],[0,2,2,1,0],[1,0,2,1,0,2],[2,1,0,2,0],[1,2,2,0,1],[0,1,2,0,2],[2,0,1,2,1],[1,2,0,2,1,0]][L]
  var shots=eggs.length,ammo=eggs[0],balls=[],parts=[],sparks=[],drag=false,x=163,y=490,assist=false,flight=0,wait=0,gravity=.47,ground=656
  var types=['Ciężka','Odłamki','Impuls'],colors=['#2f4965','#ff8a40','#05b8d2']
  function block(x,y,w,h,kind,hp){
    parts.push({x:x,y:y,w:w,h:h,k:kind,hp:hp,v:0,angle:0})
  }
  var towers=L<4?2:3
  for(var i=0;i<towers;i++){
    var X=548+i*166+rand(31),Y=ground,n=1+rand(2)+(L>=7&&i==1?1:0)
    for(var j=0;j<n;j++){
      for(var q=-1;q<=1;q+=2){
        var kind=rand(L<3?2:3);
        block(X+q*39,Y-38,25,76,kind,kind==2?2:1)
      }
      Y-=76;
      block(X,Y-10,134,20,0,1);
      Y-=20
    }
    block(X,Y-26,50,52,3,1)
  }
  function robot(p){
    box(p.x-23,p.y-21,46,41,'#be4034',10,'#67281c');
    box(p.x-19,p.y-16,38,19,navy,7)
    for(var d=-1;d<=1;d+=2){
      dot(p.x+d*9,p.y-7,5,mint);
      box(p.x+d*15-7,p.y+18,14,7,navy,3)
    }
    line(p.x,p.y-21,p.x,p.y-30,navy,4);
    dot(p.x,p.y-31,5,gold);
    line(p.x-9,p.y+11,p.x+9,p.y+11,white,3)
  }
  function drawPiece(p){
    if(p.k==3)return robot(p)
    var a=p.x-p.w/2,b=p.y-p.h/2,t=p.k
    box(a,b,p.w,p.h,grad(b,p.h,['#f8b55a','#bdf9ff','#bbc9da'][t],['#984224','#24b4cc','#475770'][t]),4,['#723b25','#246382','#1f3149'][t])
    if(p.w>50){
      for(var i=0;i<4;i++)line(a+8+32*i,b+5,a+26+32*i,b+12,'#aa582c',2)
    }
    else{
      dot(p.x,b+9,4,navy);
      dot(p.x,b+p.h-9,4,navy);
      line(a+6,b+19,a+6,b+53,white,2)
    }
    if(p.k==2&&p.hp==1)line(a,b+32,a+p.w,b+47,navy,4)
  }
  function damage(p,power){
    if(p.hp<=0)return;
    p.hp-=power;
    if(p.hp<=0){
      burst(p.x,p.y);
      for(var k=0;k<8;k++)sparks.push([p.x,p.y,cos(k*3.4)*7,-2-k,24,p.k])
    }
  }
  function ball(X,Y,r,t){
    c.save();
    c.translate(X,Y);
    c.scale(.82,1);
    dot(0,0,r+2,navy);
    dot(0,0,r,colors[t]);
    c.restore();
    dot(X-r*.31,Y-r*.37,r*.29,white);
    line(X-r*.45,Y+r*.38,X+r*.45,Y+r*.38,gold,3)
  }
  function power(){
    if(!balls.length||o.used)return;
    o.used=true;
    var a=balls[0];
    burst(a.x,a.y)
    if(ammo==0){
      a.u*=1.6;
      a.v*=.55;
      a.p=3
    }
    if(ammo==1)for(var d=-1;d<=1;d+=2)balls.push({x:a.x,y:a.y,u:a.u,v:a.v+d*4,r:13,p:1})
    if(ammo==2){
      parts.forEach(function(p){
        if(dist(p.x-a.x,p.y-a.y)<125)damage(p,2)
      });
      balls=[]
    }
  }
  o.live=true;
  o.input=function(t,X,Y){
    if(o.flying){
      if(!t)power();
      return
    }
    if(wait||!shots)return
    if(!t)drag=dist(X-163,Y-490)<130
    if(!drag)return
    x=limit(X,32,163);
    y=limit(Y,441,618)
    if(t==2){
      drag=false;
      if(x>144){
        x=163;
        y=490;
        return
      }
      o.flying=true;
      o.used=false;
      flight=0;
      shots--;
      balls=[{x:x,y:y,u:(163-x)*.163,v:(490-y)*.163,r:21,p:ammo?1:2}]
    }
  }
  o.step=function(){
    sparks=sparks.filter(function(a){
      a[0]+=a[2];
      a[1]+=a[3]+=.66;
      return --a[4]>0
    })
    for(var k=0;k<2;k++){
      balls=balls.filter(function(a){
        a.x+=a.u*.5;
        a.y+=(a.v+=gravity*.5)*.5
        parts.forEach(function(p){
          if(p.hp<=0||A(p.x-a.x)>p.w/2+a.r||A(p.y-a.y)>p.h/2+a.r||a.last==p)return
          a.last=p;
          damage(p,a.p);
          a.u*=p.hp>0?-.41:.76;
          a.v=-A(a.v)*.37-1.6
        })
        if(a.y>=ground-a.r){
          a.y=ground-a.r;
          a.v=-A(a.v)*.42;
          a.u*=.75
        }
        return a.x<1065&&a.x>0&&A(a.u)>1.1&&flight<115
      })
      parts.forEach(function(p){
        if(p.hp<=0)return
        var floor=ground
        parts.forEach(function(b){
          if(p!==b&&b.hp>0&&b.y>p.y&&A(p.x-b.x)<(p.w+b.w)/2-1)floor=M.min(floor,b.y-b.h/2)
        })
        p.v+=.38;
        p.y+=p.v*.5
        if(p.y+p.h/2>=floor){
          p.y=floor-p.h/2;
          if(p.v>(p.k==3?6:11))damage(p,1);
          p.v=0
        }
      })
    }
    if(!parts.some(function(p){
      return p.k==3&&p.hp>0
    })){
      o.penalty=M.max(0,2-shots)
      return end(true)
    }
    if(o.flying){
      flight++;
      if(!balls.length){
        o.flying=false;
        wait=25
      }
    }
    if(wait&&!--wait){
      if(!shots)return end(false);
      ammo=eggs[eggs.length-shots];
      x=163;
      y=490
    }
  }
  o.draw=function(){
    o.info='Jajka  '+shots+'   •   '+types[ammo];
    box(0,ground,1024,120,grad(ground,120,'#cb8748','#663722'));
    for(var i=0;i<11;i++){
      box(i*96,ground,95,21,'#ffe1a0',5,'#814017');
      dot(i*96+12,ground+10,4,'#613a2a')
    }
    line(163,ground,163,546,'#45291d',35);
    line(163,ground,163,546,'#ba6b34',22)
    ;
    [-1,1].forEach(function(d){
      line(163,552,163+42*d,467,'#663318',25);
      line(163,552,163+42*d,467,'#d7843e',14);
      if(!o.flying&&!wait)line(163+42*d,467,x,y,navy,8)
    })
    parts.forEach(function(p){
      if(p.hp>0)drawPiece(p)
    })
    if(drag)for(var f=2;f<(assist?78:20);f+=2){
      var h=y+(490-y)*.163*f+gravity*f*(f+.5)/2;
      if(h>ground)break;
      dot(x+(163-x)*.163*f,h,5,navy);
      dot(x+(163-x)*.163*f,h,3,white)
    }
    if(!o.flying&&!wait){
      ball(x,y,22,ammo);
      if(assist&&!drag){
        var p=parts.filter(function(v){
          return v.hp>0&&v.k==3
        })[0];
        if(p){
          var n=44;
          dot(163-(p.x-163)/(.163*n-1),490-(p.y-490-gravity*n*(n+.5)/2)/(.163*n-1),12,mint)
        }
      }
    }
    balls.forEach(function(a){
      ball(a.x,a.y,a.r,ammo)
    })
    sparks.forEach(function(a){
      box(a[0],a[1],9,7,[gold,mint,white,red][a[5]],2)
    })
    for(i=0;i<shots;i++)ball(44+i*42,715,14,eggs[eggs.length-shots+i])
    txt(o.flying&&!o.used?'Dotknij teraz, aby użyć mocy':['Przyspieszenie','Rozdzielenie na trzy','Fala uderzeniowa'][ammo],976,717,23,white,'right')
  }
  o.hint=function(){
    assist=true;
    say('Celuj z turkusowego punktu. Szklane podpory pękają przy pierwszym trafieniu.')
  }
}
