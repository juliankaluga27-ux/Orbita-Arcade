// Draw and guess: ready drawings appear line by line and the word is spelled from letters, against three bots.
// Two people can also share one device: one draws, the other guesses.
games[98]=function(o){
  liveSaves()
  var lang=english()?1:0,all=bigLoad(98)||{right:0,drawn:0,best:0,bestRow:0,row:0},view='new',pair=false,round=0,word=null,tiles=[],typed=[],time=0,points=[0,0,0,0],got=[],strokes=[],ink=navy,thick=7,choices=[],last=[],used=[],drawer=0,pen=null,after=0,wrong=0
  var people=[duo('Ty','You'),'Bolt',duo('Iskra','Spark'),duo('Rdza','Rusty')],colors=['#3fb6ff','#ff6a5a','#ffc53a','#b06ae0'],inks=[navy,'#e0483c','#2f8a4a','#2f74d0','#e8a020','#8a5a34','#9a4ac0','#ff8ad8']
  // Words with drawings in a 200 x 200 field: p points, c circle x,y,r, a arc x,y,r,from,to in degrees. A letter before @ picks the ink.
  var list=[
    ['DOM','HOUSE','5@p40,90 100,40 160,90|p50,85 50,165 150,165 150,85|1@p85,165 85,120 115,120 115,165|3@p60,100 80,100 80,120 60,120 60,100'],
    ['KOT','CAT','0@c100,110,45|p65,80 62,45 88,68|p135,80 138,45 112,68|2@c84,102,5|c116,102,5|1@p95,118 105,118 100,125 95,118|0@p60,118 30,112|p60,126 32,132|p140,118 170,112|p140,126 168,132'],
    ['RYBA','FISH','3@p40,100 70,65 120,65 150,100 120,135 70,135 40,100|p150,100 180,70 180,130 150,100|0@c68,92,5|3@a95,100,22,-60,60'],
    ['SŁOŃCE','SUN','4@c100,100,36|p100,50 100,22|p100,150 100,178|p50,100 22,100|p150,100 178,100|p64,64 44,44|p136,64 156,44|p64,136 44,156|p136,136 156,156'],
    ['DRZEWO','TREE','5@p88,175 92,115|p112,175 108,115|2@c100,75,42|c66,95,24|c134,95,24'],
    ['AUTO','CAR','1@p25,130 25,100 60,95 80,65 130,65 150,95 178,100 178,130 25,130|3@p70,93 86,74 102,74 102,93 70,93|0@c62,132,17|c142,132,17'],
    ['KWIAT','FLOWER','2@p100,180 100,105|p100,150 70,130|p100,150 130,130|1@c100,55,16|c75,75,16|c125,75,16|c85,102,16|c115,102,16|4@c100,80,13'],
    ['JABŁKO','APPLE','1@c84,110,38|c116,110,38|5@p100,76 106,48|2@p106,58 130,42 138,58 106,58'],
    ['ŁÓDKA','BOAT','5@p30,130 170,130 145,162 55,162 30,130|p100,130 100,35|1@p100,38 155,112 100,112|3@p12,172 40,165 70,172 100,165 130,172 160,165 188,172'],
    ['CHMURA','CLOUD','3@a65,110,28,90,270|a90,82,32,180,330|a130,88,28,220,380|a146,112,26,-80,90|p65,138 146,138'],
    ['GWIAZDA','STAR','4@p100,25 120,80 178,80 131,114 149,170 100,136 51,170 69,114 22,80 80,80 100,25'],
    ['SERCE','HEART','1@p100,165 40,100 36,70 55,48 80,50 100,75 120,50 145,48 164,70 160,100 100,165'],
    ['LODY','ICE CREAM','5@p68,100 100,178 132,100 68,100|p80,128 118,128|7@a100,98,34,180,360|1@c100,56,9'],
    ['KLUCZ','KEY','4@c55,100,26|c55,100,10|p81,100 168,100|p150,100 150,124|p168,100 168,120'],
    ['PARASOL','UMBRELLA','6@a100,100,70,180,360|p30,100 170,100|a53,100,23,180,360|a100,100,23,180,360|a147,100,23,180,360|5@p100,100 100,160|a88,160,12,0,180'],
    ['ROWER','BIKE','0@c52,130,30|c148,130,30|1@p52,130 82,80 128,80 100,130 52,130|p82,80 100,130|p128,80 148,130|0@p128,80 122,58 142,56|p82,80 78,64|p66,64 92,64'],
    ['RAKIETA','ROCKET','3@p100,20 125,60 125,135 75,135 75,60 100,20|c100,75,13|1@p75,105 50,145 75,135|p125,105 150,145 125,135|4@p85,138 100,180 115,138'],
    ['OKULARY','GLASSES','0@c60,100,30|c140,100,30|p90,96 110,96|p30,92 12,80|p170,92 188,80'],
    ['GRZYB','MUSHROOM','1@a100,95,60,180,360|p40,95 160,95|5@p84,95 78,165 122,165 116,95|1@c75,68,8|c110,55,8|c135,76,8'],
    ['BAŁWAN','SNOWMAN','3@c100,145,36|c100,85,26|c100,42,18|0@p82,26 118,26|p88,26 88,8 112,8 112,26|4@p100,42 118,47 100,48|0@c94,38,2|c107,38,2|5@p126,80 158,58|p74,80 42,58'],
    ['MOTYL','BUTTERFLY','0@p100,60 100,145|p100,60 86,40|p100,60 114,40|6@c68,78,30|c132,78,30|7@c74,124,22|c126,124,22'],
    ['ŚLIMAK','SNAIL','5@c95,95,40|c95,95,25|c95,95,10|2@p25,150 165,150 175,110 155,110 140,135 50,137 25,150|p170,110 180,88|p160,110 158,88'],
    ['KUBEK','MUG','3@p55,60 62,160 128,160 135,60 55,60|a138,102,24,-70,80|0@p80,48 86,34 80,20|p106,48 112,34 106,20'],
    ['KORONA','CROWN','4@p35,150 30,65 70,105 100,45 130,105 170,65 165,150 35,150|1@c100,130,7|3@c65,130,6|c135,130,6'],
    ['PAJĄK','SPIDER','0@c100,110,28|c100,72,15|p75,100 35,80 22,110|p74,112 32,112 22,145|p125,100 165,80 178,110|p126,112 168,112 178,145|p82,132 56,162|p118,132 144,162|1@c94,70,3|c106,70,3'],
    ['ZEGAR','CLOCK','0@c100,100,68|p100,100 100,52|p100,100 136,116|1@c100,100,5|0@p100,36 100,44|p164,100 156,100|p100,164 100,156|p36,100 44,100'],
    ['POCIĄG','TRAIN','1@p30,130 30,85 100,85 100,50 150,50 150,130 30,130|3@p112,62 138,62 138,85 112,85 112,62|0@p45,85 45,58 62,58 62,85|c55,144,14|c95,144,14|c135,144,14'],
    ['LATARNIA','LAMP','0@p100,178 100,80|p75,178 125,178|4@p78,80 122,80 114,40 86,40 78,80|p60,60 38,52|p140,60 162,52|0@p80,38 120,38'],
    ['TORT','CAKE','7@p40,165 40,110 160,110 160,165 40,165|5@p60,110 60,75 140,75 140,110|3@p80,75 80,48|p100,75 100,48|p120,75 120,48|4@c80,40,5|c100,40,5|c120,40,5'],
    ['ŻÓŁW','TURTLE','2@a100,120,55,180,360|p45,120 155,120|c172,108,15|p65,120 60,145 80,145 82,122|p120,120 122,145 142,145 138,122|p70,95 100,70 130,95|0@c176,104,2'],
    ['GITARA','GUITAR','5@c80,140,34|c100,100,24|0@c88,125,10|5@p110,86 160,30|p118,94 168,38|p156,24 176,44'],
    ['BALON','BALLOON','1@c100,75,46|p94,120 106,120 100,110|0@p100,122 92,142 106,160 98,184'],
    ['PIES','DOG','5@c100,95,42|p64,72 42,80 44,125 62,112|p136,72 158,80 156,125 138,112|0@c84,88,5|c116,88,5|c100,106,8|p100,114 100,124 86,130|p100,124 114,130'],
    ['SAMOLOT','PLANE','3@p20,100 50,88 150,88 180,100 150,112 50,112 20,100|p85,88 110,40 126,40 118,88|p85,112 110,160 126,160 118,112|p40,90 28,64 42,64 58,88'],
    ['KSIĘŻYC','MOON','4@a95,100,62,40,320|a125,100,46,64,296'],
    ['NOŻYCZKI','SCISSORS','1@c60,150,20|c140,150,20|0@p72,134 135,30|p128,134 65,30|c100,86,4'],
    ['BANAN','BANANA','4@p45,50 55,100 95,140 155,145 160,130 115,115 80,85 62,46 45,50|5@p45,50 42,36 56,34 62,46'],
    ['MARCHEWKA','CARROT','4@p70,65 130,65 100,180 70,65|p82,95 106,95|p92,125 114,125|2@p88,62 72,22|p100,62 100,16|p112,62 128,22'],
    ['DINOZAUR','DINOSAUR','2@p25,130 60,105 110,100 130,60 168,58 172,76 146,82 138,125 128,165 112,165 108,138 78,138 74,165 58,165 56,132 25,130|0@c154,68,3'],
    ['ROBOT','ROBOT','3@p65,30 135,30 135,82 65,82 65,30|p55,92 145,92 145,155 55,155 55,92|1@c85,55,7|c115,55,7|0@p85,70 115,70|p100,30 100,14|p55,105 32,130|p145,105 168,130|p78,155 78,182|p122,155 122,182']]
  function label(q){return q[lang]}
  function parse(text){
    var out=[],k=navy
    text.split('|').forEach(function(s){
      var at=s.indexOf('@');if(at>0){k=inks[+s.slice(0,at)];s=s.slice(at+1)}
      var v=s.slice(1).split(/[ ,]/).map(Number),pts=[],i
      if(s.charAt(0)=='p')for(i=0;i<v.length;i+=2)pts.push([v[i]/200,v[i+1]/200])
      else{var from=s.charAt(0)=='a'?v[3]:0,to=s.charAt(0)=='a'?v[4]:360,n=M.max(8,R((to-from)/12));for(i=0;i<=n;i++){var a=(from+(to-from)*i/n)*PI/180;pts.push([(v[0]+cos(a)*v[2])/200,(v[1]+sin(a)*v[2])/200])}}
      // Short pieces make the line grow evenly.
      var fine=[pts[0]]
      for(i=1;i<pts.length;i++){var p=pts[i-1],q=pts[i],m=M.max(1,F(dist(q[0]-p[0],q[1]-p[1])*25));for(var z=1;z<=m;z++)fine.push([p[0]+(q[0]-p[0])*z/m,p[1]+(q[1]-p[1])*z/m])}
      out.push({k:k,w:6,p:fine})
    })
    return out
  }
  function pick(){var left=list.filter(function(q){return used.indexOf(q[1])<0});if(!left.length){used=[];left=list}var q=left[rand(left.length)];used.push(q[1]);return q}
  function spell(){
    var s=label(word).replace(/ /g,''),abc=lang?'ABCDEFGHIKLMNOPRSTUW':'AĄBCDEĘIKLŁMNOPRSTUWYZ',letters=s.split('')
    while(letters.length<M.max(10,M.min(14,s.length+4)))letters.push(abc.charAt(rand(abc.length)))
    tiles=shuffle(letters).map(function(q){return {s:q,used:false}})
    typed=[]
  }
  function nextRound(){
    round++
    if(round>8){view='end';o.live=false;all.best=M.max(all.best,points[0]);bigSave(98,all);sound('win');return}
    word=pick();strokes=parse(word[2]);spell();got=[];time=30*45;wrong=0;after=0;view='guess';o.live=true
    last=seq(3,function(){return 30*(12+rand(30))})
  }
  function beginBots(){pair=false;round=0;points=[0,0,0,0];nextRound()}
  function offer(){choices=[pick(),pick(),pick()];view='choose';o.live=false}
  function beginPair(){pair=true;round=1;drawer=0;points=[0,0,0,0];offer()}
  function startDrawing(q){word=q;strokes=[];pen=null;time=30*60;view='draw';o.live=true}
  function handOver(){if(o.net)return;if(!strokes.length)return say('Najpierw coś narysuj.');view='pass';o.live=false}
  function startGuess(){spell();got=[];time=30*60;after=0;wrong=0;view='guess';o.live=true}
  function answer(){
    var s=typed.map(function(i){return tiles[i].s}).join('')
    if(s!=label(word).replace(/ /g,''))return
    if(o.net){if(!o.sentGot||o.sentGot!=turn+1){o.sentGot=turn+1;o.net.send('got',{n:turn},true);after=1}return}
    var v=pair?50+F(time/30):M.max(20,100-got.length*20)+F(time/90)
    if(pair){points[1-drawer]+=v;points[drawer]+=F(v*.7);all.drawn++}
    else{points[0]+=v;got.push(0)}
    all.right++;all.row++;all.bestRow=M.max(all.bestRow,all.row);bigSave(98,all)
    sound('win');after=70;last.won=v
  }
  function press(i){
    if(view!='guess'||after||tiles[i].used)return
    var s=label(word).replace(/ /g,'')
    if(typed.length>=s.length)return
    tiles[i].used=true;typed.push(i);sound('tap')
    if(typed.length==s.length){answer();if(!after)wrong=18}
  }
  function back(){if(after||!typed.length)return;tiles[typed.pop()].used=false}
  function missed(){all.row=0;bigSave(98,all);after=70;last.won=0;sound('lose')}
  function shown(){var n=0;strokes.forEach(function(q){n+=q.p.length});return pair||o.net?n:F(n*M.min(1,(30*45-time)/(30*26)))}
  // ---- Online: everyone draws in turn, the others spell the word. The drawing travels piece by piece. ----
  var turn=-1,sentAt=0,sentStroke=0,sentPoint=0,turns=0
  if(o.net){
    people=o.net.names;colors=colors.concat(['#3fc77a','#ff8ad8','#8ad8ff','#ffa04a'])
    points=people.map(function(){return 0})
    turns=people.length<4?people.length*2:people.length
    time=60;view='next'
    o.live=true
  }
  function nextDrawer(){
    turn++
    // Skip those who have left.
    while(turn<turns&&!o.net.stays(turn%people.length))turn++
    if(turn>=turns)return -1
    return turn
  }
  o.netEvent=function(type,d,i,own){
    if(type=='turn'){
      if(d.n<0||d.n>=turns){
        view='over';time=0
        o.net.places(points.map(function(v){return [1+points.filter(function(w){return w>v}).length,v]}))
        say(both('Koniec gry!','Game over!'))
        return
      }
      turn=d.n;drawer=turn%people.length;got=[];strokes=[];typed=[];word=null;after=0;sentStroke=sentPoint=0;time=30*20
      view='pick';choices=d.w.map(function(k){return list[k]});return
    }
    if(d.n!==turn)return
    if(type=='word'){word=choices[d.k];strokes=[];pen=null;sentStroke=sentPoint=0;spell();time=30*80;view=drawer==o.net.side?'draw':'guess'}
    if(type=='ink'&&!own){var s=strokes[d.s]=strokes[d.s]||{k:d.k,w:d.w,p:[]};s.p=s.p.slice(0,d.f).concat(d.p.map(function(v,j){return j%2?null:[v/1000,d.p[j+1]/1000]}).filter(Boolean))}
    if(type=='undo'&&!own)strokes.length=M.max(0,d.s)
    if(type=='got'&&got.indexOf(i)<0){
      got.push(i);points[i]+=M.max(30,110-got.length*15);points[drawer]+=25
      if(!own){sound('tap')}else{sound('win');last.won=M.max(30,110-got.length*15)}
      if(got.length>=people.filter(function(s,k){return k!=drawer&&o.net.here(k)}).length)finishWord()
    }
    if(type=='stop')finishWord()
  }
  function finishWord(){if(view=='draw'||view=='guess'){view='show';time=30*5}}
  function ship(force){
    if(!force&&tick-sentAt<5)return
    sentAt=tick
    while(sentStroke<strokes.length){
      var s=strokes[sentStroke],part=s.p.slice(sentPoint,sentPoint+120)
      if(part.length){var flat=[];part.forEach(function(v){flat.push(R(v[0]*1000),R(v[1]*1000))});o.net.send('ink',{n:turn,s:sentStroke,f:sentPoint,k:s.k,w:s.w,p:flat});sentPoint+=part.length}
      if(sentPoint<s.p.length)continue
      if(sentStroke<strokes.length-1){sentStroke++;sentPoint=0}else break
    }
  }
  function online(){
    var host=o.net.host(),me=o.net.side
    if(time>0)time--
    if(wrong&&!--wrong){while(typed.length)back()}
    if(view=='draw')ship()
    if(view=='next'||view=='show'){if(!time&&host&&!o.asked){o.asked=1;var n=nextDrawer(),w=[];while(w.length<3){var k=rand(list.length);if(w.indexOf(k)<0&&used.indexOf(k)<0)w.push(k)}used=used.concat(w);if(used.length>list.length-4)used=[];o.net.send('turn',{n:n,w:w},true)}}
    else o.asked=0
    // The one who draws says which word; after twenty seconds the first one is taken.
    if(view=='pick'&&!time&&!o.chosen&&(drawer==me||host&&!o.net.here(drawer))){o.chosen=1;o.net.send('word',{n:turn,k:0},true)}
    if(view!='pick')o.chosen=0
    if((view=='draw'||view=='guess')&&!time&&host&&!o.stopped){o.stopped=1;o.net.send('stop',{n:turn},true)}
    if(view!='draw'&&view!='guess')o.stopped=0
  }
  function waitScreen(){
    box(168,130,688,520,fade,28,'#8894bb')
    if(view=='pick'&&drawer==o.net.side){
      txt(duo('Rysujesz! Wybierz hasło:','You draw! Choose a word:'),512,190,32,gold)
      choices.forEach(function(q,i){slab(252,240+i*100,520,88,label(q),function(){if(!o.chosen){o.chosen=1;o.net.send('word',{n:turn,k:i},true)}},i==1?mint:null)})
      txt(M.ceil(time/30)+' s',512,580,26);return
    }
    txt(view=='pick'?people[drawer]+duo(' wybiera hasło…',' is choosing a word…'):view=='show'?duo('Hasło: ','The word: ')+label(word):view=='over'?duo('Koniec gry!','Game over!'):duo('Zaczynamy!','Here we go!'),512,186,32,gold,'center',620)
    var order=people.map(function(s,i){return i}).sort(function(a,b){return points[b]-points[a]||a-b}),h=M.min(60,400/order.length)
    order.forEach(function(i,k){var y=230+k*h;box(232,y,560,h-7,got.indexOf(i)>=0&&view=='show'?'#23563f':'#22314f',12);dot(262,y+h/2-3,12,colors[i]);txt(people[i],290,y+h/2-3,22,white,'left',330);txt(points[i]+'',770,y+h/2-3,24,gold,'right')})
  }
  o.probe=function(){return {view:view,drawer:drawer,word:word,tiles:tiles,typed:typed,press:press,points:points,got:got,round:round,all:all,bots:beginBots,pair:beginPair,choices:choices,start:startDrawing,hand:handOver,guess:startGuess,strokes:strokes,list:list,parse:parse,label:label,time:time}}
  o.menu=function(){view='new';o.live=false}
  o.hint=function(){
    if(view!='guess'||after)return say('Im szybciej zgadniesz, tym więcej punktów.')
    // The next correct letter, for a part of the remaining time.
    var s=label(word).replace(/ /g,'')
    while(typed.length&&typed.map(function(i){return tiles[i].s}).join('')!=s.slice(0,typed.length))back()
    for(var i=0;i<tiles.length;i++)if(!tiles[i].used&&tiles[i].s==s.charAt(typed.length)){time=M.max(60,time-150);press(i);return}
  }
  o.cancelInput=function(){pen=null}
  function undo(){if(!strokes.length)return;strokes.pop();if(o.net)cut()}
  function wipe(){strokes.length=0;if(o.net)cut()}
  function cut(){pen=null;sentStroke=strokes.length;sentPoint=0;o.net.send('undo',{n:turn,s:strokes.length})}
  o.step=function(){
    if(o.net)return online()
    if(view=='draw'){if(--time<=0){if(strokes.length)handOver();else{time=30*20}}return}
    if(view!='guess')return
    if(wrong&&!--wrong){while(typed.length)back()}
    if(after){
      if(--after)return
      if(!pair)return nextRound()
      drawer=1-drawer;if(!drawer)round++
      if(round>4){view='end';o.live=false;sound('win');return}
      return offer()
    }
    time--
    // The bots do not see the picture: each has its own moment, later ones may not make it.
    if(!pair)last.forEach(function(t,i){if(30*45-time==t){got.push(i+1);points[i+1]+=M.max(20,100-(got.length-1)*20)+F(time/90);sound('tap')}})
    if(time<=0)missed()
  }
  function paper(){var size=full()?M.min(740,(boardEnd()-80)*.48):view=='draw'?560:430;return {x:view=='draw'&&!full()?140:512-size/2,y:full()?150:view=='draw'?140:130,s:size}}
  o.input=function(t,x,y,a,k){
    if(view!='draw')return
    var q=paper(),u=(x-q.x)/q.s,v=(y-q.y)/q.s
    if(t==2){pen=null;return}
    if(t==0){if(u<0||v<0||u>1||v>1)return;pen=k;strokes.push({k:ink,w:thick,p:[[u,v]]})}
    else if(pen===k){var s=strokes[strokes.length-1],e=s.p[s.p.length-1];u=limit(u,0,1);v=limit(v,0,1);if(dist(e[0]-u,e[1]-v)>.008&&s.p.length<700)s.p.push([u,v])}
  }
  function picture(q,n){
    box(q.x-4,q.y+2,q.s+8,q.s+8,'rgba(0,0,0,.35)',18);box(q.x,q.y,q.s,q.s,'#fffdf6',14)
    c.save();c.lineCap=c.lineJoin='round'
    strokes.forEach(function(s){
      if(n<=0)return
      var m=M.min(n,s.p.length);n-=m
      c.strokeStyle=s.k;c.lineWidth=s.w*q.s/500;c.beginPath();c.moveTo(q.x+s.p[0][0]*q.s,q.y+s.p[0][1]*q.s)
      for(var i=1;i<m;i++)c.lineTo(q.x+s.p[i][0]*q.s,q.y+s.p[i][1]*q.s)
      if(m==1)c.lineTo(q.x+s.p[0][0]*q.s+.1,q.y+s.p[0][1]*q.s)
      c.stroke()
    })
    c.restore()
  }
  function clock(y){meter(136,y,752,14,time/(30*(o.net?80:pair?60:45)),time<300?red:mint)}
  function guessing(){
    var q=paper(),tall=full(),end=boardEnd(),s=label(word),n=s.length,i
    clock(tall?92:88);picture(q,shown())
    if(o.net){
      var per0=tall?4:2,small=people.length>4
      people.forEach(function(s,i){var w=tall?186:120,hh=tall?small?40:56:58,x=tall?132+i%4*191:i<4?134:770,y=tall?q.y+q.s+10+F(i/4)*(hh+4):136+i%4*66,done=got.indexOf(i)>=0;box(x,y,w,hh,i==drawer?'#5a4a1f':done?'#23563f':'#22314f',10,colors[i]);txt((i==drawer?'✎ ':'')+s+(done?' ✓':''),x+w/2,y+hh*.32,tall?17:15,colors[i],'center',w-8);txt(points[i]+'',x+w/2,y+hh*.73,tall?17:16)})
    }else if(!pair){
      // The others and who has already guessed.
      seq(4,function(i){var w=tall?186:120,x=tall?132+i*191:i<2?134:770,y=tall?q.y+q.s+14:150+i%2*92,done=got.indexOf(i)>=0;box(x,y,w,tall?56:82,done?'#23563f':'#22314f',12,colors[i]);txt(people[i],x+w/2,y+(tall?18:26),tall?20:18,colors[i],'center',w-10);txt(points[i]+(done?'  ✓':''),x+w/2,y+(tall?41:57),tall?20:19,white)})
    }
    // Word, letters and keys
    var y=tall?q.y+q.s+(pair?26:88):576,w=M.min(tall?70:54,748/n),x=512-w*n/2,at=0
    for(i=0;i<n;i++){
      if(s.charAt(i)==' ')continue
      var on=at<typed.length;box(x+i*w+3,y,w-6,tall?76:54,wrong?'#7a2f34':after&&last.won?'#23563f':'#101a2e',10,on?gold:'#50648a')
      if(after&&!last.won)txt(s.charAt(i),x+i*w+w/2,y+(tall?39:28),tall?38:30,gold);else if(on)txt(tiles[typed[at]].s,x+i*w+w/2,y+(tall?39:28),tall?38:30)
      at++
    }
    if(o.net&&after)return txt(duo('Brawo! Czekamy na innych.','Well done! Waiting for the others.'),512,tall?y+150:692,30,mint)
    if(after)return txt(last.won?duo('Brawo!  +','Well done!  +')+last.won:duo('Czas minął','Time is up'),512,tall?y+150:692,40,last.won?mint:red)
    var per=tall?M.ceil((tiles.length+1)/3):tiles.length+1,rows=tall?3:1,tw=760/per,top=tall?y+92:642,h=tall?M.min(112,(end-top)/rows):92
    tiles.concat(0).forEach(function(t,i){
      var X=132+i%per*tw,Y=top+F(i/per)*h
      if(!t)return slab(X,Y,tw-7,h-9,'⌫',back,'#5a3a4a')
      if(t.used)box(X,Y,tw-7,h-9,'#1a2538',12);else slab(X,Y,tw-7,h-9,t.s,function(){press(i)})
    })
  }
  function drawing(){
    var q=paper(),tall=full(),end=boardEnd()
    clock(88);txt(duo('Narysuj: ','Draw: ')+label(word),tall?512:140,122,26,gold,tall?'center':'left',540)
    picture(q,1e9)
    var x=tall?132:716,y=tall?q.y+q.s+18:140,cols=tall?8:2,w=tall?95:88,h=tall?84:64
    inks.forEach(function(k,i){var X=x+i%cols*w,Y=y+F(i/cols)*h;box(X,Y,w-8,h-8,k,12,ink==k?gold:'rgba(255,255,255,.35)');if(ink==k)dot(X+w/2-4,Y+h/2-4,9,gold);hit(X,Y,w-8,h-8,function(){ink=k})})
    y+=h*(tall?1:4)+6
    var keys=[[duo('Cienka','Thin'),function(){thick=7},thick==7?gold:null],[duo('Gruba','Thick'),function(){thick=18},thick==18?gold:null],[duo('Cofnij','Undo'),undo],[duo('Wyczyść','Clear'),wipe]].concat(o.net?[]:[[duo('Gotowe','Done'),handOver,mint]])
    if(tall)return keyRows(keys,3,y,end)
    keys.forEach(function(b,i){slab(x,y+i*58,172,52,b[0],b[1],b[2])})
  }
  function screens(){
    box(168,130,688,520,fade,28,'#8894bb')
    if(view=='new'){
      txt(duo('Rysuj i zgaduj','Draw and Guess'),512,186,42,gold)
      lines(duo('Zgadnij, co powstaje na kartce, i ułóż słowo z liter. Kto pierwszy, ten ma więcej punktów.','Guess what appears on the paper and spell the word. The faster you are, the more points you get.'),512,244,620,23)
      slab(252,360,520,92,duo('Zgaduj z botami','Guess against bots'),beginBots,mint,duo('8 rysunków','8 drawings'));slab(252,468,520,92,duo('2 osoby','2 players'),beginPair,gold,duo('jedna rysuje, druga zgaduje','one draws, the other guesses'))
      txt(duo('Zgadnięte hasła: ','Words guessed: ')+all.right+duo('     Rekord: ','     Best: ')+all.best,512,604,21,'#afc3dc')
    }
    if(view=='choose'){
      txt(duo('Rysuje osoba ','Drawing: player ')+(drawer+1),512,186,34,colors[drawer]);txt(duo('Druga osoba nie patrzy. Wybierz hasło:','The other player looks away. Choose a word:'),512,236,22)
      choices.forEach(function(q,i){slab(252,280+i*96,520,84,label(q),function(){startDrawing(q)},i==1?mint:null)})
      txt(duo('Punkty  ','Points  ')+points[0]+' : '+points[1],512,606,24,gold)
    }
    if(view=='pass'){txt(duo('Oddaj urządzenie','Pass the device'),512,250,38,gold);txt(duo('Teraz zgaduje osoba ','Now guessing: player ')+(2-drawer),512,320,27,colors[1-drawer]);slab(352,420,320,90,duo('Zgaduję','I am guessing'),startGuess,mint)}
    if(view=='end'){
      var n=pair?2:4,order=seq(n,function(i){return i}).sort(function(a,b){return points[b]-points[a]})
      txt(pair?points[0]==points[1]?duo('Remis!','A draw!'):duo('Wygrywa osoba ','Winner: player ')+(order[0]+1):order[0]?people[order[0]]+duo(' wygrywa',' wins'):duo('Wygrywasz!','You win!'),512,184,42,gold)
      order.forEach(function(i,k){var y=232+k*64;box(232,y,560,56,'#22314f',12);dot(262,y+28,14,colors[i]);txt(pair?duo('Osoba ','Player ')+(i+1):people[i],290,y+29,25,white,'left');txt(points[i]+'',770,y+29,27,gold,'right')})
      slab(232,540,272,76,duo('Jeszcze raz','Again'),pair?beginPair:beginBots,gold);slab(520,540,272,76,duo('Menu','Menu'),o.menu)
    }
  }
  o.draw=function(){
    o.info=o.net?duo('Punkty ','Points ')+points[o.net.side]:view=='new'?duo('Rekord ','Best ')+all.best:pair?duo('Runda ','Round ')+M.min(4,round)+' / 4':duo('Rysunek ','Drawing ')+M.min(8,round)+' / 8    '+duo('Punkty ','Points ')+points[0]
    box(128,78,768,boardEnd()-74,'#1a2740')
    if(view=='guess')guessing();else if(view=='draw')drawing();else middle(130,650,o.net?waitScreen:screens)
  }
}
