games[50]=function(o){
  // The tune is composed on the spot from a five-note scale, so every stage has its own melody.
  var scale=[0,2,4,7,9,12,14,16],colors=[red,gold,mint,'#a891ff'],notes=[],beat=0,time=-50,energy=100,streak=0,top=0,good=0,passed=0,flash=[0,0,0,0],judge='',judgeAt=0,step=3
  var gap=isEndless()?12:14-F(L*.5),TRAVEL=48,last=0,motif=[]
  function pitch(n){return 262*M.pow(2,(scale[n]+[0,2,-3,5][L%4])/12)}
  function compose(bars){
    for(var b=0;b<bars;b++){
      // Four-beat phrases: two of three repeat the opening motif.
      if(!motif.length||b%3==2)motif=seq(4,function(){step=limit(step+rand(5)-2,0,7);return [step,rand(10)<(isEndless()?3:1+F(L/3)),rand(9)==0&&b>1]})
      motif.forEach(function(m){
        if(!m[2])notes.push({at:last,n:m[0],lane:m[0]%4})
        if(m[1]&&!m[2])notes.push({at:last+gap/2,n:limit(m[0]+1,0,7),lane:(m[0]+1)%4})
        last+=gap
      })
      if(isEndless()&&gap>7&&b%4==3)gap-=.5
    }
  }
  compose(isEndless()?8:11+L)
  var total=notes.length
  o.live=true
  o.probe=function(){return {time:time,notes:notes,energy:energy}}
  o.input=function(t,x,y){
    if(t)return
    o.run=true
    var lane=F((x-212)/150)
    if(lane>=0&&lane<4)o.tap(lane)
  }
  o.tap=function(lane){
    o.run=true
    flash[lane]=5
    var hit=null
    for(var i=0;i<notes.length&&notes[i].at<time+6;i++)if(!notes[i].done&&notes[i].lane==lane&&A(notes[i].at-time)<=5.5){hit=notes[i];break}
    judgeAt=16
    if(!hit){
      if(time>-8){energy-=2;streak=0;judge='Za wcześnie'}
      return
    }
    var sharp=A(hit.at-time)<=2.5
    hit.done=true
    good++
    streak++
    top=M.max(top,streak)
    energy=M.min(100,energy+(sharp?3:1))
    o.score+=(sharp?20:10)*(1+M.min(3,F(streak/10)))
    judge=sharp?'Idealnie!':'Dobrze'
    playNote(pitch(hit.n),.22,.11,'triangle')
  }
  o.step=function(){
    if(!o.run)return
    time++
    if(judgeAt)judgeAt--
    flash=flash.map(function(v){return M.max(0,v-1)})
    // A quiet bass keeps the beat.
    if(time>=-28&&(time+28)%14==0)playNote(pitch([0,3,4,2][F((time+28)/56)%4])/2,.12,.045,'sine')
    while(notes.length&&notes[0].at<time-6){
      var q=notes.shift()
      passed++
      if(!q.done){energy-=9;streak=0;judge='Pominięte';judgeAt=16}
    }
    if(isEndless()&&notes.length<30)compose(4)
    if(energy<=0)return end(false)
    if(!notes.length){
      var part=good/total
      o.penalty=part>.93?0:part>.8?1:2
      end(true)
    }
  }
  o.draw=function(){
    o.info=(isEndless()?'Wynik  '+o.score:F(M.min(1,passed/total)*100)+'%')+'    Seria  '+streak
    box(0,72,1024,696,grad(72,696,'#120f33','#3a1a56'))
    for(var i=0;i<24;i++)dot(i*331%1024,90+(i*137+tick)%680,2+i%3,'rgba(255,255,255,.18)')
    for(i=0;i<4;i++){
      box(216+i*150,72,142,696,flash[i]?'rgba(255,255,255,.2)':'rgba(255,255,255,.06)')
      c.strokeStyle=colors[i];c.lineWidth=flash[i]?9:5;c.beginPath();c.arc(287+i*150,640,46,0,TA);c.stroke()
    }
    notes.forEach(function(q){
      if(q.done||q.at>time+TRAVEL)return
      var y=640-(q.at-time)/TRAVEL*560
      if(y<60||y>760)return
      dot(287+q.lane*150,y,39,colors[q.lane])
      dot(287+q.lane*150,y,27,'rgba(255,255,255,.35)')
    })
    box(48,130,26,560,navy,12,white)
    if(energy>3)box(51,133+554*(1-energy/100),20,554*energy/100,energy<30?red:mint,9)
    txt('Energia',61,712,17,white)
    if(judgeAt&&judge)txt(judge,512,470,40,judge.charAt(0)=='P'||judge.charAt(0)=='Z'?red:white)
    if(streak>9)txt('×'+(1+M.min(3,F(streak/10))),930,200,54,gold)
    if(!o.run)promptBar('Dotknij toru, żeby zacząć')
  }
  o.hint=function(){energy=M.min(100,energy+25);say('Dotykaj toru w chwili, gdy kółko wchodzi w obręcz. Dostajesz trochę energii.')}
}
