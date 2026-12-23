games[46]=function(o){
  var COLS=5,ROWS=4,S=122,b=board(COLS,ROWS,S,207,126),free=classic(46),kept=free&&save.critters
  var cells=seq(20,function(){return 0}),coins=0,fast=0,better=0,found=1,timer=0,drag=null,tip=[],grown=null,ask=0,eggs=0,golden=-1,task=null
  var goal=5+D*2+F(L/4),time=free?0:(150+D*170+L*9)*30
  var species=['','Kropek','Listuś','Bąbel','Rogatek','Pasiak','Trójok','Kolczak','Falbak','Ognik','Mrozek','Skrzydlak','Orbitek']
  if(kept&&kept.cells&&kept.cells.length==20){
    cells=kept.cells.slice();coins=kept.coins;task=kept.task||null;fast=kept.fast;better=kept.better;found=kept.found
  }else{cells[7]=cells[12]=1}
  o.live=true
  function keep(){
    if(free){save.critters={cells:cells,coins:coins,fast:fast,better:better,found:found,task:task};persist()}
  }
  // A task asks for a few creatures of one species and pays in coins.
  function newTask(){
    var v=limit(found-rand(2),2,11),n=1+rand(3)
    task={v:v,n:n,left:n,pay:n*M.pow(2,v)}
  }
  if(!task)newTask()
  function hatch(){
    var open=[]
    cells.forEach(function(v,i){if(!v&&i!=golden&&!(drag&&drag.i==i))open.push(i)})
    if(!open.length)return false
    var at=open[rand(open.length)]
    cells[at]=1+better
    if(++eggs%9==0&&golden<0){cells[at]=0;golden=at}
    found=M.max(found,1+better)
    return true
  }
  function price(kind){return kind=='fast'?15*M.pow(2,fast):60*M.pow(4,better)}
  o.buy=function(kind){
    if(kind=='fast'?fast>=8:better>=4)return false
    if(coins<price(kind)){say('Brakuje monet. Łącz stworki, żeby je zdobyć.');return false}
    coins-=price(kind)
    if(kind=='fast')fast++
    else better++
    keep()
    return true
  }
  o.merge=function(from,to){
    if(from==to||!cells[from]||to==golden)return false
    if(!cells[to]){cells[to]=cells[from];cells[from]=0;keep();return true}
    if(cells[from]!=cells[to]||cells[to]>=12){
      var v=cells[to];cells[to]=cells[from];cells[from]=v
      return false
    }
    var level=++cells[to]
    cells[from]=0
    tip=[]
    coins+=M.pow(2,level-1)
    if(task.v==level&&--task.left<=0){
      coins+=task.pay
      say('Zlecenie wykonane: +'+task.pay+' monet')
      newTask()
    }
    grown={i:to,t:14}
    burst(b.x(to),b.y(to))
    if(level>found){
      found=level
      say('Nowy gatunek: '+species[level])
    }
    keep()
    if(free&&level==12){
      o.result='Wszystkie gatunki odkryte!'
      delete save.critters
      end(true)
    }else if(!free&&level>=goal)end(true)
    return true
  }
  o.cells=function(){return cells.slice()}
  o.open=function(){
    if(golden<0)return
    var v=limit(1+better+1+rand(2),1,M.max(2,found))
    cells[golden]=v
    burst(b.x(golden),b.y(golden))
    say('Złote jajko: '+species[v])
    golden=-1
    keep()
  }
  o.cancelInput=function(){drag=null}
  o.input=function(t,x,y,start,k){
    var i=b.at(x,y)
    if(!t&&i>=0&&i==golden)return o.open()
    if(!t){if(i>=0&&cells[i]&&!drag)drag={i:i,x:x,y:y,k:k};return}
    if(!drag||drag.k!=k)return
    drag.x=x
    drag.y=y
    if(t==2){
      var from=drag.i
      drag=null
      if(i>=0)o.merge(from,i)
    }
  }
  function every(){return M.max(24,84-fast*7)}
  o.step=function(){
    if(ask)ask--
    if(grown&&!--grown.t)grown=null
    if(++timer>=every()){
      if(hatch()){timer=0;keep()}
      else timer=every()
    }
    if(!free&&--time<=0)end(false)
  }
  function critter(v,x,y,s){
    var ink=['','#8ddc5a','#4fc48b','#5bc8ff','#ff9f4a','#ffcf50','#c583ff','#ff6965','#ff9ad0','#ff7a3c','#a8e6ff','#8f9bff','#fff0b8'][v],i
    var wave=sin(tick*.12+x)*2
    y+=wave
    if(v==11||v==12)for(i=-1;i<2;i+=2)box(x+i*s*.62-s*.24,y-s*.34,s*.48,s*.36,'rgba(230,240,255,.85)',s*.18)
    if(v==4||v==7||v==9)for(i=-1;i<2;i++)arrow(x+i*s*.26,y-s*.5,-PI/2,v==9?gold:navy,s*.15)
    if(v==2)arrow(x,y-s*.54,-PI/3,'#2f8a4c',s*.17)
    if(v==8)for(i=0;i<8;i++)dot(x+cos(i*TA/8)*s*.42,y+sin(i*TA/8)*s*.42,s*.15,'#ffd0e8')
    if(v==12){c.strokeStyle=gold;c.lineWidth=s*.07;c.beginPath();c.arc(x,y,s*.58,0,TA);c.stroke()}
    dot(x,y,s*.44,ink)
    if(v==3||v==10)dot(x-s*.17,y-s*.2,s*.1,'rgba(255,255,255,.75)')
    if(v==5)for(i=-1;i<2;i++)box(x-s*.4+A(i)*s*.06,y+i*s*.2-s*.03+s*.05,s*.8-A(i)*s*.12,s*.07,'#a9702a',3)
    var eyes=v==1?1:v==6?3:2
    for(i=0;i<eyes;i++){
      var ex=x+(i-(eyes-1)/2)*s*.27
      dot(ex,y-s*.07,s*.12,white);dot(ex+1,y-s*.06,s*.06,navy)
    }
    line(x-s*.1,y+s*.18,x+s*.1,y+s*.18,navy,s*.045)
  }
  o.hint=function(){
    tip=[]
    for(var i=0;i<20;i++)for(var j=i+1;j<20;j++)if(cells[i]&&cells[i]==cells[j]&&cells[i]<12&&!tip.length)tip=[i,j]
    say(tip.length?'Te dwa stworki można połączyć.':'Poczekaj na następne jajko.')
  }
  o.draw=function(){
    o.info='Monety  '+coins+(free?'    '+found+' / 12':'    '+M.max(0,M.ceil(time/30))+' s')
    b.base()
    cells.forEach(function(v,i){
      b.tile(i,tip.indexOf(i)>=0?'#8a6d1f':drag&&drag.i!=i&&v&&v==cells[drag.i]?'#2c6f66':'#23385a')
      if(v&&!(drag&&drag.i==i))critter(v,b.x(i),b.y(i),grown&&grown.i==i?88+grown.t*2:88)
    })
    if(golden>=0){
      var ex=b.x(golden),ey=b.y(golden)+sin(tick*.2)*3
      box(ex-28,ey-38,56,74,gold,28,white);txt('?',ex,ey,38,navy)
    }
    txt('Zlecenie: '+species[task.v]+'  '+(task.n-task.left)+' / '+task.n+'   nagroda '+task.pay,512,97,22,gold,'center',610)
    box(207,634,610,18,navy,9)
    box(207,634,M.max(18,610*timer/every()),18,mint,9)
    txt(free?'Następne jajko':'Cel: '+species[goal]+' (gatunek '+goal+')',512,680,24)
    if(drag)critter(cells[drag.i],drag.x,drag.y-20,104)
    btn(838,230,172,58,fast>=8?'Jajka: maks.':'Szybciej '+price('fast'),function(){o.buy('fast')},coins>=price('fast')&&fast<8?mint:null)
    btn(838,312,172,58,better>=4?'Gatunek: maks.':'Lepsze '+price('better'),function(){o.buy('better')},coins>=price('better')&&better<4?mint:null)
    if(free)btn(838,394,172,58,ask?'Na pewno?':'Nowa hodowla',function(){
      if(!ask){ask=90;return}
      delete save.critters
      persist()
      start()
    })
  }
}
