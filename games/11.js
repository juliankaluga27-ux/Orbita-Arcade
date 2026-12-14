games[11]=function(o){
  // Every layout specifies the position, floor count, shell, core and occupants of each tower.
  // d = wood, g = glass, m = steel. r = robot, c = cannon.
  var campaign=[
    {eggs:[0,1,2,0,1], towers:[[509,'dg','r'],[817,'dg','c']]},
    {eggs:[1,0,2,0,2], towers:[[552,'gd','c'],[835,'dggd','r']]},
    {eggs:[0,2,1,2,0], towers:[[511,'mdgd','r'],[824,'gmdg','c']]},
    {eggs:[2,0,1,0,2], towers:[[492,'mg','c'],[709,'dgmd','r'],[915,'gg','r']]},
    {eggs:[1,0,2,0,1,2], towers:[[489,'gmdd','r'],[715,'md','c'],[919,'mdgg','r']]},
    {eggs:[0,2,1,0,2,0], towers:[[495,'md','c'],[700,'dgmggd','r'],[920,'gm','c']]},
    {eggs:[1,0,2,2,0,2], towers:[[490,'mgmg','c'],[706,'gd','r'],[910,'mgdd','c']]},
    {eggs:[0,1,2,0,1,2], towers:[[478,'md','c'],[687,'mgdgmd','r'],[914,'dmmd','c']]},
    {eggs:[2,0,1,0,2,0], towers:[[488,'mgdg','r'],[692,'mmgd','c'],[920,'mgdgmg','c']]},
    {eggs:[0,2,1,0,2,2], towers:[[506,'mdgmdg','c'],[719,'mgmg','c'],[930,'mg','r']]}
  ][L]
  var eggs=campaign.eggs.slice(0,L<3?4:3), shots=eggs.length,ammo=eggs[0]
  var balls=[],parts=[],sparks=[],shells=[],drag=false,x=163,y=490
  var assist=false,flight=0,wait=0,gravity=.47,ground=656
  var types=['Ciężka','Odłamki','Impuls'],colors=['#2f4965','#ff8a40','#05b8d2']
  var floorMaterials={d:0,g:1,m:2}
  var cannonPeriod=51-3*L
  function block(x,y,w,h,kind,hp){
    var piece={x:x,y:y,w:w,h:h,k:kind,hp:hp,v:0,angle:-.22,charge:0}
    parts.push(piece)
    return piece
  }
  campaign.towers.forEach(function(tower){
    var X=tower[0],Y=ground
    for(var i=0;i<tower[1].length;i+=2){
      for(var side=0;side<2;side++){
        var material=floorMaterials[tower[1][i+side]]
        block(X+(side?39:-39),Y-38,25,76,material,material==2?3:1)
      }
      Y-=76
      block(X,Y-10,134,20,0,1)
      Y-=20
    }
    var cannon=tower[2]=='c'
    block(X,Y-26,cannon?60:50,52,cannon?4:3,cannon?2:1)
  })
  function cannon(p){
    box(p.x-28,p.y+5,56,17,'#485571',5,navy)
    dot(p.x,p.y-3,20,'#a2b3c9')
    dot(p.x,p.y-3,12,'#63798e')
    var frontX=p.x-38*cos(p.angle),frontY=p.y-8-38*sin(p.angle)
    line(p.x,p.y-8,frontX,frontY,navy,19)
    line(p.x,p.y-8,frontX,frontY,p.charge>cannonPeriod-13?red:'#698ca7',12)
    dot(frontX,frontY,5,p.charge>cannonPeriod-13?gold:navy)
    if(p.hp>1)box(p.x+21,p.y-27,10,7,mint,2)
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
    if(p.k==4)return cannon(p)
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
      a.v*=.48;
      a.p=3;
      a.armored=true
    }
    if(ammo==1)for(var d=-1;d<=1;d+=2)balls.push({x:a.x,y:a.y,u:a.u*.94,v:a.v+d*6,r:13,p:1})
    if(ammo==2){
      parts.forEach(function(p){
        var distance=dist(p.x-a.x,p.y-a.y)
        if(distance<138){
          damage(p,distance<66?3:2)
          if(p.hp>0)p.v=-M.max(0,7-distance*.05)
        }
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
  function stepCannons(){
    var egg=balls[0]
    if(egg)parts.forEach(function(p){
      if(p.k!=4||p.hp<=0||p.x-egg.x<82||dist(egg.x-p.x,egg.y-p.y)>650)return
      var lead=limit((p.x-egg.x)/32,3,14)
      p.angle=M.atan2(p.y-8-(egg.y+egg.v*lead),p.x-(egg.x+egg.u*lead))
      if(++p.charge<cannonPeriod)return
      p.charge=0
      shells.push({x:p.x-41*cos(p.angle),y:p.y-8-41*sin(p.angle),u:-8.8*cos(p.angle),v:-8.8*sin(p.angle),life:105})
    })
    shells=shells.filter(function(shell){
      shell.x+=shell.u
      shell.y+=shell.v
      for(var i=balls.length-1;i>=0;i--){
        var egg=balls[i]
        if(dist(shell.x-egg.x,shell.y-egg.y)<egg.r+8){
          burst(egg.x,egg.y)
          if(egg.armored)egg.armored=false
          else balls.splice(i,1)
          return false
        }
      }
      return --shell.life>0&&shell.x>207&&shell.y>80&&shell.y<ground
    })
  }
  o.step=function(){
    if(o.flying)stepCannons()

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
          if(a.spent||p.hp<=0||A(p.x-a.x)>p.w/2+a.r||A(p.y-a.y)>p.h/2+a.r||a.last==p)return
          a.last=p;
          damage(p,a.p);
          a.impacts=(a.impacts||0)+1
          if(a.impacts>=(a.p>=3?3:2))a.spent=true;
          a.u*=p.hp>0?-.41:.76;
          a.v=-A(a.v)*.37-1.6
        })
        if(a.y>=ground-a.r){
          a.y=ground-a.r;
          a.v=-A(a.v)*.42;
          a.u*=.75
        }
        return !a.spent&&a.x<1065&&a.x>0&&A(a.u)>1.1&&flight<115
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
          if(p.v>(p.k>=3?6:11))damage(p,p.k==4?2:1);
          p.v=0
        }
      })
    }
    if(!parts.some(function(p){
      return p.k>=3&&p.hp>0
    })){
      o.penalty=M.max(0,2-shots)
      return end(true)
    }
    if(o.flying){
      flight++;
      if(!balls.length){
        o.flying=false;
        wait=25
        shells=[]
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
    o.info='Jajka '+shots+'   •   Cele '+parts.filter(function(p){return p.k>=3&&p.hp>0}).length;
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
    shells.forEach(function(shell){dot(shell.x,shell.y,8,navy);dot(shell.x,shell.y,3,red)})
    balls.forEach(function(a){
      ball(a.x,a.y,a.r,ammo)
    })
    sparks.forEach(function(a){
      box(a[0],a[1],9,7,[gold,mint,white,red,red][a[5]],2)
    })
    for(i=0;i<shots;i++)ball(44+i*42,715,14,eggs[eggs.length-shots+i])
    txt(o.flying&&!o.used?'Dotknij teraz, aby użyć mocy':['Przyspieszenie','Rozdzielenie na trzy','Impuls uszkadza bloki wokół jajka'][ammo],976,717,23,white,'right')
  }
  o.hint=function(){
    assist=true;
    say('Rozbij podpory pod armatą lub traf ją wspomaganym ciężkim jajkiem. Stuknij w locie, aby użyć mocy.')
  }
}
