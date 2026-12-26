games[4]=function(o){
  var food=seq(35,function(){
    return [45+rand(929),110+rand(625)]
  }),worms=seq(3+D,function(i){
    return {x:165+i*157,y:i%2?202:523,z:0,path:[],len:38}
  }),goal=12+L*2
  var stickX=132,stickY=642,stickRadius=57,stickTouch=null
  var stickOffsetX=0,stickOffsetY=0,heading=0
  o.live=true
  o.input=function(type,x,y,origin,pointer){
    if(type==0){
      if(stickTouch!==null||dist(x-stickX,y-stickY)>stickRadius+24)return
      stickTouch=pointer
    }
    if(stickTouch!==pointer)return
    if(type==2){o.cancelInput();return}
    var rawX=x-stickX,rawY=y-stickY,displacement=dist(rawX,rawY)
    var factor=M.min(1,stickRadius/(displacement||1))
    stickOffsetX=rawX*factor
    stickOffsetY=rawY*factor
    if(displacement>=10){
      heading=M.atan2(rawY,rawX)
      o.run=true
    }
  }
  o.cancelInput=function(){
    stickTouch=null
    stickOffsetX=stickOffsetY=0
  }
  o.drawStick=function(x,y,size){
    dot(x,y,size+2,'rgba(8,19,37,.9)')
    dot(x,y,size,'#335476')
    dot(x,y,size*.8,'#1a304a')
    dot(x+stickOffsetX*size/stickRadius*.76,y+stickOffsetY*size/stickRadius*.76,size*.33,mint)
  }
  function range(w,p){
    var x=w.x-p[0],y=w.y-p[1]
    return x*x+y*y
  }
  // Rivals look ahead for walls and bodies, collect crystals and try to cut the player off.
  function danger(w,i,a){
    var risk=0
    for(var s=1;s<4;s++){
      var q=[w.x+cos(a)*s*32,w.y+sin(a)*s*32]
      if(q[0]<30||q[0]>994||q[1]<103||q[1]>738)risk+=5-s
      for(var j=0;j<worms.length;j++){
        if(j==i)continue
        for(var k=0;k<worms[j].path.length;k+=6)if(range({x:q[0],y:q[1]},worms[j].path[k])<900){risk+=8-s*2;break}
      }
    }
    return risk
  }
  function steer(w,i){
    var me=worms[0],target=food[0],top=1e9,ahead=70+D*25
    food.forEach(function(q){var r=range(w,q);if(r<top){top=r;target=q}})
    var away=range(w,[me.x,me.y])
    if(i<=D+1&&away<90000&&away>2500&&me.path.length>10)target=[me.x+cos(me.z)*ahead,me.y+sin(me.z)*ahead]
    var want=M.atan2(target[1]-w.y,target[0]-w.x),best=want,least=1e9
    ;[0,.5,-.5,1.1,-1.1,1.9,-1.9].forEach(function(q){
      var r=danger(w,i,want+q)*[.5,.8,1.1][D]+A(q)*.7
      if(r<least){least=r;best=want+q}
    })
    return best
  }
  o.step=function(){
    if(!o.run)return;
    worms.forEach(function(w,i){
      if(i&&(tick+i)%4==0||w.want===undefined)w.want=i?steer(w,i):0
      var d=(i?w.want:heading)-w.z;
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
        if(range(w,q)<484){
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
        for(var k=3;k<v.path.length;k+=3)if(range(w,v.path[k])<484){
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
    if(!portrait)o.drawStick(stickX,stickY,stickRadius)
    if(!o.run&&!portrait)txt('Przesuń joystick, aby zacząć',590,711,24,white)
  }
  o.hint=function(){
    say('Trzymaj joystick w kierunku, w którym chcesz skręcić. Po puszczeniu wąż zachowa ostatni kierunek.')
  }
}
