// The multiplication game from multiplicatingkid.pl with the same rules, played without the internet.
games[71]=function(o){
  var endless=isEndless(),level=endless?1:L+1,correct=0,goal=10,left=0,whole=1,task=[2,2],answers=[],hidden=-1,wait=0,flash='',flashGood=true,flashTime=0,mistakes=[],given=[],counts={},recent=[],over=false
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
  function note(answer){given.push({a:task[0],b:task[1],answer:answer,timeMs:R(limit(whole-left,0,whole)*1000)})}
  function lose(answer){
    var right=task[0]*task[1]
    mistakes.push([task[0]+' × '+task[1],answer,right])
    o.lives--
    sound('lose')
    tell((answer===null?'Czas minął! ':'Nie! ')+task[0]+' × '+task[1]+' = '+right,false)
    if(o.lives>0)return ask()
    over=true
    // A whole game without help goes to the account when the internet is back.
    if(endless&&!hints)kidKeep(given)
    wait=20
    dirty=true
  }
  o.answer=function(k){
    if(over||wait||k==hidden)return
    wait=8
    note(answers[k])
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
    if(left<=0){note(null);lose(null)}
  }
  o.input=function(t,x,y){
    if(t)return
    if(over)return o.close()
    var k=kidAnswerAt(x,y)
    if(k>=0)o.answer(k)
  }
  o.hint=function(){
    // One wrong answer disappears.
    if(over||hidden>=0)return
    do hidden=rand(3)
    while(answers[hidden]==task[0]*task[1])
  }
  o.draw=function(){
    o.info=(endless?'Wynik  '+o.score:'Dobrze  '+correct+' / '+goal)+'    Poziom  '+level
    if(over){
      box(172,90,680,652,'rgba(18,30,66,.94)',26,'rgba(255,255,255,.35)')
      txt('KONIEC GRY',512,136,38,gold)
      txt('Twoje błędy i poprawne odpowiedzi',512,180,22)
      kidMistakes(mistakes,230)
      box(332,580,360,86,gold,20)
      txt('Dalej',512,624,32,navy)
      return
    }
    kidPicture({lives:o.lives,left:left,whole:whole,task:task,answers:answers,hidden:hidden,flash:flashTime?flash:'',good:flashGood,note:endless?'Następny poziom za '+(5-o.score%5)+' pkt':''})
    txt('multiplicatingkid.pl',512,710,20,'#7f93b8')
  }
}
