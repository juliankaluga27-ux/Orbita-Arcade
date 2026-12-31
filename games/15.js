games[15]=function(o){
  var view={},asked=null,story=[],rules=draughtsRules(),N=rules.size,S=632/N,b=board(N,N,S,196,102)
  var a=draughtsStart(N),side=1,sel=-1,walked=[],hist=[],past=[],calm=0,tip=null,trail=null,reply,thinking=false,delay=0,info='',coach=null,coachFor=null
  var legal
  function refresh(){legal=localEngine.draughts.moves(a,side,rules)}
  refresh()
  // Later stages begin after a few random moves.
  for(var j=0;j<L*2;j++){
    var opening=legal[rand(legal.length)],before=a
    a=localEngine.draughts.play(a,opening,rules)
    side=-side
    refresh()
    if(!legal.length){a=before;side=-side;refresh();break}
  }
  if(side<0&&!o.local)delay=14
  // Captures go square by square, so different routes to one field stay distinguishable.
  function options(){
    return legal.filter(function(m){
      return m.p[0]==sel&&walked.every(function(q,i){return m.p[i+1]==q})
    })
  }
  function myTurn(){return side>0||o.local}
  function finish(m){
    if(myTurn())hist.push({a:a,side:side,calm:calm,past:past.slice(),steps:story.length})
    if(hist.length>120)hist.shift()
    var man=A(a[m.p[0]])==1
    past.push([a,side])
    story.push({a:a,side:side,move:m,past:past.slice(0,-1)})
    a=localEngine.draughts.play(a,m,rules)
    if(m.c.length||man){calm=0;past=[]}else calm++
    trail=m
    side=-side
    sel=-1
    walked=[]
    tip=null
    sound('point')
    refresh()
    if(!legal.length){
      if(o.local)o.result=side<0?'Wygrywają jasne!':'Wygrywają ciemne!'
      return end(side<0)
    }
    var same=past.filter(function(q){return q[1]==side&&q[0].join()==a.join()}).length
    if(same>=2||calm>=50){
      o.result='Remis'
      o.penalty=2
      return end(true)
    }
    if(!myTurn())delay=8
  }
  function think(){
    var limits=engineLimits(D,15)
    thinking=true
    if(!D&&rand(4)==0){reply={move:legal[rand(legal.length)]};return}
    askEngine({game:'draughts',position:a,side:side,rules:rules,past:past.slice(-40),depth:limits.depth,ms:limits.ms,elo:limits.elo},function(answer){if(g===o)reply=answer||{move:legal[0]}})
  }
  o.probe=function(){return {a:a,side:side,legal:legal,rules:rules,thinking:thinking,board:b,view:view}}
  function judge(a,side,past,ms,done){
    askEngine({game:'draughts',position:a,side:side,rules:rules,past:past.slice(-40),depth:40,ms:ms,judge:true,style:1},done)
  }
  // Hidden engine settings: advantage bar and best move for the current position.
  function watch(){
    if(!save.lab||!lab('bar')&&!lab('best')||view.a===a||asked===a||delay||thinking||!legal.length)return
    var at=asked=a,who=side
    judge(a,side,past,350,function(answer){if(g===o&&a===at&&answer){view={a:at,score:answer.score*who,move:answer.move};dirty=true}})
  }
  // The finished game, position by position, for the review screen.
  o.review=function(){
    if(!story.length)return null
    var all=story.concat([{a:a,side:side,past:past}])
    return {all:all,moves:story.map(function(q){return q.move}),side:function(i){return all[i].side},mine:function(i){return o.local||all[i].side>0},
      name:function(m){
        function field(i){return 'abcdefghij'.charAt(i%N)+(N-F(i/N))}
        return field(m.p[0])+(m.c.length?' × ':'–')+field(m.p[m.p.length-1])
      },
      ask:function(i,done){
        var q=all[i]
        if(!localEngine.draughts.moves(q.a,q.side,rules).length)return done({score:-30000})
        judge(q.a,q.side,q.past,200,done)
      },
      draw:function(i,best){drawPosition(all[i].a,i?story[i-1].move:null,best)}}
  }
  function piece(v,x,y,fadeOut){
    var r=S*.39
    if(fadeOut)c.globalAlpha=.35
    dot(x,y+4,r+1,'#311620')
    dot(x,y,r,v>0?white:navy)
    dot(x,y,r*.74,v>0?'#e7bc83':'#43506a')
    if(A(v)==2)sprite(14,x,y,S*.55)
    c.globalAlpha=1
  }
  function route(m){
    c.globalAlpha=.8
    m.p.forEach(function(q,i){if(i){line(b.x(m.p[i-1]),b.y(m.p[i-1]),b.x(q),b.y(q),mint,8);dot(b.x(q),b.y(q),S*.17,mint)}})
    c.globalAlpha=1
  }
  function drawPosition(a,trail,best){
    b.base()
    a.forEach(function(v,i){
      var dark=(i%N+F(i/N))%2,last=trail&&(trail.p[0]==i||trail.p[trail.p.length-1]==i)
      b.tile(i,dark?last?'#b5703f':'#8f4c31':'#ffce99')
      if(v)piece(v,b.x(i),b.y(i))
    })
    if(best)route(best)
  }
  o.keep=function(){return delay||thinking||reply||walked.length?null:[a,side,hist,past,calm,story]}
  o.restore=function(q){a=q[0];side=q[1];hist=q[2];past=q[3];calm=q[4];story=q[5];refresh()}
  o.step=function(){
    watch()
    if(reply){
      var answer=reply
      reply=null
      thinking=false
      info=engineNote(answer)
      dirty=true
      finish(answer.move)
    }else if(delay&&!--delay){think();dirty=true}
  }
  o.input=function(t,x,y){
    if(t||!myTurn()||thinking)return
    var i=b.at(x,y)
    if(i<0)return
    var k=walked.length+1,open=options().filter(function(m){return m.p[k]==i})
    if(sel>=0&&open.length){
      walked.push(i)
      var done=open.filter(function(m){return m.p.length==k+1})
      if(done.length)finish(done[0])
      return
    }
    // Tapping the last field directly works when only one capture leads there.
    var last=options().filter(function(m){return m.p[m.p.length-1]==i})
    if(sel>=0&&last.length==1)return finish(last[0])
    if(walked.length){walked=[];return}
    sel=a[i]*side>0?i:-1
    tip=null
    if(sel>=0&&!options().length)say(legal[0].c.length?(rules.most?'Bicie jest obowiązkowe, i to największe możliwe.':'Bicie jest obowiązkowe.'):'Ten pionek nie ma ruchu.')
  }
  o.hint=function(){
    if(!myTurn()||thinking)return
    var answer=localEngine.think({game:'draughts',position:a,side:side,rules:rules,past:past.slice(-40),depth:12,ms:engineSpeed&&engineSpeed<12?250:400})
    tip=answer&&answer.move
    walked=[]
    if(tip)sel=tip.p[0]
  }
  o.draw=function(){
    var who=o.local?(side>0?'Ruch: jasne':'Ruch: ciemne'):side<0?'Komputer myśli…':'Twój ruch'
    o.info=walked.length?'Kontynuuj bicie':who
    b.base()
    var at=walked.length?walked[walked.length-1]:sel,taken=walked.length&&options()[0]?options()[0].c.slice(0,walked.length):[]
    a.forEach(function(v,i){
      var dark=(i%N+F(i/N))%2,last=trail&&(trail.p[0]==i||trail.p[trail.p.length-1]==i)
      b.tile(i,i==at?gold:dark?last?'#b5703f':'#8f4c31':'#ffce99')
      if(v&&!(walked.length&&i==sel))piece(v,b.x(i),b.y(i),taken.indexOf(i)>=0)
    })
    if(walked.length)piece(a[sel],b.x(at),b.y(at))
    if(myTurn()&&mode=='play'){
      if(sel<0)legal.forEach(function(m){if(m.c.length){c.strokeStyle=mint;c.lineWidth=4;c.beginPath();c.arc(b.x(m.p[0]),b.y(m.p[0]),S*.43,0,TA);c.stroke()}})
      options().forEach(function(m){var q=m.p[walked.length+1];dot(b.x(q),b.y(q),S*.15,mint)})
    }
    if(save.lab&&view.move){
      if(lab('bar'))evalBar(150,102,632,view.score,'W')
      if(lab('best')&&view.a===a&&mode=='play'&&!walked.length)route(view.move)
    }
    if(quiet()&&side>0&&!thinking&&legal.length){
      if(coachFor!==a){coachFor=a;coach=localEngine.think({game:'draughts',position:a,side:1,rules:rules,past:past.slice(-40),depth:14,ms:150})}
      if(coach)coach.move.p.forEach(function(q){whisper(b.x(q)+S*.4,b.y(q)+S*.4)})
    }
    if(tip)tip.p.forEach(function(q,i){if(i){line(b.x(tip.p[i-1]),b.y(tip.p[i-1]),b.x(q),b.y(q),gold,6);dot(b.x(q),b.y(q),S*.17,gold)}})
    if(!portrait){
      txt(rules.name,925,250,19,mint,'center',180)
      if(!o.local&&(info||D==3))txt(D==3?'Bot: Elo '+eloOf(15):info,925,284,18,white,'center',180)
    }
    btn(849,364,151,55,'Cofnij',function(){
      if(!hist.length)return
      stopEngine()
      var q=hist.pop()
      a=q.a;side=q.side;calm=q.calm;past=q.past;story.length=q.steps
      sel=-1;walked=[];tip=trail=reply=null
      thinking=false
      delay=0
      refresh()
    })
  }
}
function draughtsStart(N){
  var rows=N/2-1
  return seq(N*N,function(i){
    var y=F(i/N)
    return (i%N+y)%2?(y<rows?-1:y>=N-rows?1:0):0
  })
}
