// The multiplication game from multiplicatingkid.pl with the same rules, played without the internet.
games[71]=function(o){
  var endless=isEndless(),level=endless?1:L+1,correct=0,goal=10,left=0,whole=1,task=[2,2],answers=[],hidden=-1,wait=0,flash='',flashGood=true,flashTime=0,mistakes=[],counts={},recent=[],over=false
  o.score=0
  o.lives=3
  function step5(){return F((level-1)/5)}
  function timeLimit(){return M.max(3,10-(level-1)*.65-step5()*.15)}
  // The least used tasks come first and the last few never return at once.
  function pick(){
    var top=M.min(12,M.max(5,5+level+step5())),list=[]
    for(var x=2;x<=top;x++)for(var y=x;y<=top;y++)if(!recent.some(function(q){return q[0]==x&&q[1]==y}))list.push([x,y])
    var last=recent[recent.length-1],other=list.filter(function(q){return !last||q[0]*q[1]!=last[0]*last[1]})
    if(other.length)list=other
    var least=M.min.apply(M,list.map(function(q){return counts[q]||0}))
    list=list.filter(function(q){return (counts[q]||0)==least})
    var chosen=list[rand(list.length)]
    counts[chosen]=(counts[chosen]||0)+1
    recent.push(chosen)
    while(recent.length>M.min(12,top*(top-1)/2-1))recent.shift()
    return rand(2)?chosen:[chosen[1],chosen[0]]
  }
  function ask(){
    task=pick()
    var right=task[0]*task[1],near=M.max(4,F(M.sqrt(right+1))+3)
    answers=[right]
    while(answers.length<3){
      var v=right-near+rand(near*2+1)
      if(v>0&&answers.indexOf(v)<0)answers.push(v)
    }
    shuffle(answers)
    hidden=-1
    whole=left=timeLimit()
    dirty=true
  }
  function tell(s,good){flash=s;flashGood=good;flashTime=55}
  function lose(given){
    var right=task[0]*task[1]
    mistakes.push([task[0]+' × '+task[1],given,right])
    o.lives--
    sound('lose')
    tell((given===null?'Czas minął! ':'Nie! ')+task[0]+' × '+task[1]+' = '+right,false)
    if(o.lives>0)return ask()
    over=true
    wait=20
    dirty=true
  }
  o.answer=function(k){
    if(over||wait||k==hidden)return
    wait=8
    if(answers[k]!=task[0]*task[1])return lose(answers[k])
    o.score++
    correct++
    var before=level
    if(endless)level=F(o.score/5)+1
    tell(level>before?'Nowy poziom!':'Dobrze!',true)
    sound('point')
    if(!endless&&correct==goal)return end(true)
    ask()
  }
  o.probe=function(){return {task:task,answers:answers,left:left,level:level,over:over,wait:wait,mistakes:mistakes,limit:timeLimit()}}
  o.close=function(){if(over&&!wait)end(false)}
  ask()
  o.live=true
  o.step=function(){
    if(wait)wait--
    if(flashTime)flashTime--
    if(over)return
    left-=1/30
    if(left<=0)lose(null)
  }
  function answerX(k){return 296+k*216}
  o.input=function(t,x,y){
    if(t)return
    if(over)return o.close()
    for(var k=0;k<3;k++)if(A(x-answerX(k))<100&&A(y-590)<72)return o.answer(k)
  }
  o.hint=function(){
    // One wrong answer disappears.
    if(over||hidden>=0)return
    do hidden=rand(3)
    while(answers[hidden]==task[0]*task[1])
  }
  o.draw=function(){
    o.info=(endless?'Wynik  '+o.score:'Dobrze  '+correct+' / '+goal)+'    Poziom  '+level
    box(172,90,680,652,'rgba(18,30,66,.94)',26,'rgba(255,255,255,.35)')
    if(over){
      txt('KONIEC GRY',512,136,38,gold)
      txt('Twoje błędy i poprawne odpowiedzi',512,180,22)
      mistakes.slice(-3).forEach(function(q,k){
        box(212,214+k*104,600,88,'rgba(255,255,255,.09)',16)
        txt(q[0]+' = '+q[2],232,258+k*104,34,mint,'left',270)
        txt(q[1]===null?'czas minął':'Twoja: '+q[1],792,258+k*104,24,red,'right',270)
      })
      box(332,580,360,86,gold,20)
      txt('Dalej',512,624,32,navy)
      return
    }
    for(var k=0;k<3;k++)txt('♥',232+k*44,134,40,k<o.lives?red:'rgba(255,255,255,.2)')
    txt(left.toFixed(1).replace('.',',')+' s',820,134,28,white,'right')
    var ratio=limit(left/whole,0,1)
    box(212,176,600,18,'rgba(255,255,255,.14)',9)
    if(ratio>.02)box(212,176,600*ratio,18,ratio>.5?'#4fd08a':ratio>.25?gold:red,9)
    txt('Ile to jest?',512,250,27,'#afc3dc')
    txt(task[0]+' × '+task[1],512,356,112)
    if(flashTime)txt(flash,512,464,30,flashGood?mint:'#ff9b98')
    else if(endless)txt('Następny poziom za '+(5-o.score%5)+' pkt',512,464,22,'#afc3dc')
    answers.forEach(function(v,k){
      var x=answerX(k)
      if(k==hidden)return box(x-98,520,196,140,'rgba(255,255,255,.06)',24)
      box(x-98,526,196,140,'#071323',24)
      box(x-98,520,196,140,['#4f6bff','#b05cff','#ff7a59'][k],24,'rgba(255,255,255,.4)')
      txt(v,x,592,60)
    })
    txt('multiplicatingkid.pl',512,710,20,'#7f93b8')
  }
}
