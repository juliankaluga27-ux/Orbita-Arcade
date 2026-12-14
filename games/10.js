games[10]=function(o){
  var x=110,y=580,v=0,cam=0,on=true,last=0,a=[[0,610,324]],count=9+L,help=false
  for(var i=1;i<=count;i++){
    var p=a[i-1];
    a.push([p[0]+p[2]+68+rand(49)+D*14+L,limit(p[1]+rand(135)-70,347,610),215+rand(92),i<count&&rand(4)<=D,1])
  }
  o.live=true;
  o.input=function(t,X,Y){
    if(!t&&X>550&&on){
      v=-18;
      on=false
    }
  }
  o.step=function(){
    var d=0;
    Object.keys(active).forEach(function(k){
      var u=active[k][0];
      if(u<550)d=u<163?-1:1
    })
    x=M.max(27,x+7*d);
    cam=M.max(0,x-328);
    var old=y;
    y+=v+=.91;
    on=false
    a.forEach(function(p,i){
      var u=p[0],w=p[2],h=p[1],z=u+w*.5+sin(tick*.046+i)*53
      if(x>u-13&&x<u+w+13&&old+30<=h+.01&&y+30>=h&&v>=0){
        y=h-30;
        on=true;
        v=0;
        last=i
      }
      if(p[4]&&dist(x-u-47,y-h+71)<44){
        p[4]=0;
        o.score++;
        burst(x-cam,y)
      }
      if(p[3]&&A(x-z)<39&&A(y-(h-23))<46){
        if(v>0&&old<h-51){
          p[3]=0;
          v=-12;
          burst(z-cam,h-20)
        }else fail()
      }
      if(i==count&&x>u+w-70&&y<h)end(true)
    })
    if(y>812)fail()
  }
  function fail(){
    if(--o.lives<=0)return end(false);
    x=a[last][0]+30;
    y=a[last][1]-30;
    v=0;
    o.penalty=1
  }
  o.draw=function(){
    o.info='♥ '+o.lives+'    ★ '+o.score+' / '+count
    a.forEach(function(p,i){
      var u=p[0]-cam,h=p[1],w=p[2];
      if(u>1040||u+w<0)return;
      island(u,h,w,820-h);
      if(p[3])sprite(15,u+w*.5+sin(tick*.046+i)*53,h-23,52);
      if(p[4])sprite(14,u+47,h-71,47);
      if(i==count)sprite(5,u+w-50,h-60,128);
      if(help)dot(u+w-32,h-11,9,gold)
    })
    sprite(10,x-cam,y,74);
    if(portrait)return;
    box(27,655,126,87,fade,23);
    box(173,655,126,87,fade,23);
    arrow(90,698,PI,white,24);
    arrow(236,698,0,white,24);
    box(794,655,200,87,fade,23);
    txt('SKOK',894,699,28,gold)
  }
  o.hint=function(){
    help=true;
    say('Trzymaj prawą strzałkę i skacz przy złotej kropce drugim palcem.')
  }
}
