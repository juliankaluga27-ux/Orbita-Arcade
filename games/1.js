games[1]=function(o){
  var x,y,u,v,p=414,b=414,h=172-21*D,bot=0,delay=0
  function reset(){
    x=512;
    y=414;
    u=-(10+D+L*.4);
    v=rand(11)-5||4;
    delay=22
  }
  reset();
  o.live=true;
  o.input=function(t,X,Y){
    o.run=true;
    p=limit(Y,84+h/2,752-h/2)
  }
  o.step=function(){
    if(!o.run||delay-->0)return;
    x+=u;
    y+=v;
    if(y<98||y>739){
      y=limit(y,98,739);
      v=-v
    }
    var speed=4.4+D*1.75+L*.23;
    b=limit(b+limit((u>0?y:415)-b,-speed,speed),150,684)
    if((x<68&&u<0&&x>39&&A(p-y)<h/2+13)||(x>956&&x<985&&u>0&&A(b-y)<80)){
      v=limit((y-(u>0?b:p))*.15,-13,13);
      u=-limit(u*1.05,-22,22);
      burst(x,y)
    }
    if(x<0||x>1024){
      if(x<0)bot++;else o.score++;
      reset();
      if(bot==5||o.score==5)end(bot<5)
    }
  }
  o.draw=function(){
    o.info=o.score+'   :   '+bot;
    box(13,79,998,680,'rgba(8,18,55,.52)',32,mint);
    for(var i=97;i<756;i+=36)line(512,i,512,i+14,white,3);
    box(32,p-h/2,19,h,mint,9);
    box(973,b-67,19,134,red,9);
    dot(x,y,18,gold);
    if(!o.run)promptBar('Przeciągnij paletkę po lewej')
  }
  o.hint=function(){
    say('Odbicie końcem paletki daje większy kąt. Celuj w przeciwległy róg.')
  }
}
