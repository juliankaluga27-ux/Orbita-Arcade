games[37]=function(o){
  var y=0,v=0,floors=[{x:0,w:300,ink:0}],slab=null,combo=0,cam=0,goal=10+L*2+D*5,pause=20,hearts=0
  var H=46
  o.live=true
  function next(){
    var level=isEndless()?M.min(14,o.score*.28):D*3+L*.6
    slab={side:rand(2)?1:-1,w:210+rand(90),ink:rand(6),speed:7.5+level*.75+rand(3)*.8}
    // Golden floors pay more, a heart saves once, and restless floors stop and then dash.
    slab.kind=o.score>3?['gold','heart','restless'][rand(18)]||'':''
    if(slab.kind=='heart'&&hearts)slab.kind='gold'
    slab.x=slab.side*(512+slab.w/2+30)
  }
  o.probe=function(){return {slab:slab,y:y,base:floors.length*H-H}}
  o.input=function(t){
    if(t)return
    o.run=true
    if(!v&&y==floors.length*H-H){v=17;sound('jump')}
  }
  o.step=function(){
    var base=floors.length*H-H
    cam+=(base-cam)*.12
    if(!o.run)return
    if(v||y>base){
      y+=v
      v-=1.25
    }
    if(slab){
      var gap=A(slab.x)-slab.w/2
      if(slab.kind=='restless'&&!slab.waited&&gap<330){slab.waited=1;slab.stop=14}
      if(slab.stop)slab.stop--
      else slab.x-=slab.side*slab.speed
      var over=A(slab.x)<slab.w/2+15
      if(over&&y>=base+H-20&&v<=0&&y<=base+H+6){
        // Landed on the new floor.
        var exact=A(slab.x)<18
        combo=exact?combo+1:0
        if(slab.kind=='gold'){o.score+=5;say('Złote piętro: +5')}
        if(slab.kind=='heart'){hearts=1;say('Masz serce: jedno zepchnięcie nie kończy gry.')}
        o.score+=1+(exact?M.min(3,combo):0)
        floors.push({x:slab.x,w:slab.w,ink:slab.ink})
        y=base+H
        v=0
        slab=null
        pause=7
        burst(512,560)
        if(exact)say(combo>1?'Idealnie  ×'+combo:'Idealnie!')
        if(!isEndless()&&floors.length>goal)return end(true)
        return
      }
      if(over&&y<base+H-20){
        if(!hearts)return end(false)
        hearts=0
        slab=null
        pause=16
        burst(512,560)
        sound('lose')
        return
      }
      if(slab.side>0?slab.x<-512-slab.w:slab.x>512+slab.w)slab=null
    }else if(--pause<=0){next();pause=7}
    if(y<base){y=base;v=0}
  }
  o.draw=function(){
    o.info=isEndless()?'Wynik  '+o.score:'Piętra  '+(floors.length-1)+' / '+goal
    var world=[['#3f8fd2','#c9ecff'],['#e0705a','#ffd9a0'],['#3a2a78','#c06fae'],['#070b24','#33407e']][M.min(3,F(floors.length/18))]
    if(hearts)o.info+='    ♥'
    box(0,72,1024,696,grad(72,696,world[0],world[1]))
    for(var i=0;i<6;i++)box((i*233+90)%1000-50,(i*151+cam*.4)%760+20,130,30,'rgba(255,255,255,.4)',15)
    function floor(x,w,ink,base){
      var Y=610-(base-cam)
      if(Y>800)return
      box(512+x-w/2,Y,w,H-3,palette[ink],8,'rgba(255,255,255,.4)')
      for(var k=0;k<4;k++)box(512+x-w/2+22+k*(w-60)/3,Y+13,16,18,'rgba(255,236,170,.85)',3)
    }
    for(i=M.max(0,floors.length-9);i<floors.length;i++)floor(floors[i].x,floors[i].w,floors[i].ink,i*H-H)
    if(slab){
      floor(slab.x,slab.w,slab.ink,floors.length*H-H)
      var sy=610-(floors.length*H-H-cam)+20
      if(slab.kind=='gold')box(512+slab.x-slab.w/2,sy-20,slab.w,H-3,'rgba(255,207,80,.75)',8,white)
      if(slab.kind=='heart')bonusIcon('heart',512+slab.x,sy,19)
      if(slab.kind=='restless')txt('!',512+slab.x,sy,32,white)
    }
    var Y=610-H-(y-cam)+H
    dot(512,Y-20,20,'#ff8f5a');dot(505,Y-24,5,white);dot(519,Y-24,5,white);dot(506,Y-24,2,navy);dot(520,Y-24,2,navy)
    line(503,Y-38,498,Y-48,'#ff8f5a',6);line(521,Y-38,526,Y-48,'#ff8f5a',6)
    if(!o.run)promptBar('Dotknij, żeby skoczyć na piętro')
  }
  o.hint=function(){say('Skacz, gdy piętro jest o dwie swoje szerokości od ciebie. Równe trafienia dają premię.')}
}
