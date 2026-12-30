// Talks to Stockfish over UCI. Stockfish 19 needs WebAssembly SIMD (iOS 16.4 and newer); older 64-bit devices
// get Stockfish 10. Without either, or after a failure, the Orbita engine answers instead.
var stockfishState=0,stockfishWorker=null,stockfishWaiting=[],stockfishJob=null,stockfishOld=0,stockfishKind=0,stockfishFailed={}
var stockfishFits=(function(){
  try{return typeof Worker=='function'&&typeof WebAssembly=='object'&&typeof ReadableStream=='function'&&
    WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}
  catch(ignore){return false}
})()
var stockfishBasic=(function(){
  try{return typeof Worker=='function'&&typeof WebAssembly=='object'&&WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0]))}
  catch(ignore){return false}
})()
// The version to use now: 19, 10 or 0 for none.
function stockfishPick(){
  var wish=lab('engine'),order=wish=='orbita'?[]:wish=='sf19'?[19]:wish=='sf10'?[10]:[19,10]
  return order.filter(function(k){return (k==19?stockfishFits:stockfishBasic)&&!stockfishFailed[k]})[0]||0
}
function stockfishUsable(){return !!stockfishPick()}
function stockfishReady(){return stockfishState==2&&stockfishKind==stockfishPick()}
// Strength for a difficulty level; null leaves the move to the Orbita engine.
function stockfishLevel(level){
  if(!stockfishUsable())return null
  var time=lab('chessTime')*1000,depth=lab('depth')
  if(level==2)return {elo:2200,ms:time||900,depth:depth}
  if(level==4)return {elo:0,ms:time||saver(2000),depth:depth}
  if(level==3&&eloOf(18)>1300)return {elo:eloOf(18),ms:time||900,depth:depth}
  return null
}
// Ends the program, for example to save the battery in the menu. It starts again when it is needed.
function sleepStockfish(){
  if(stockfishWorker)stockfishWorker.terminate()
  if(stockfishJob)clearTimeout(stockfishJob.timer)
  stockfishWorker=stockfishJob=null
  stockfishState=stockfishOld=0
  var list=stockfishWaiting
  stockfishWaiting=[]
  list.forEach(function(fn){fn(false)})
}
function breakStockfish(){
  var job=stockfishJob,list=stockfishWaiting
  stockfishFailed[stockfishKind]=true
  stockfishWaiting=[]
  sleepStockfish()
  dirty=true
  // A version that fails to start gives way to the next one.
  list.forEach(function(fn){if(stockfishPick())wakeStockfish(fn);else fn(false)})
  if(job)job.done(null)
}
function wakeStockfish(done){
  var kind=stockfishPick()
  if(!kind)return done(false)
  if(stockfishState&&stockfishKind!=kind)sleepStockfish()
  if(stockfishState==2)return done(true)
  stockfishWaiting.push(done)
  if(stockfishState==1)return
  stockfishState=1
  stockfishKind=kind
  var mine=stockfishWorker={terminate:function(){}}
  function current(){return stockfishState==1&&(stockfishWorker===mine||stockfishWorker===mine.worker)}
  setTimeout(function(){if(current())breakStockfish()},12000)
  loadScript(kind==19?'stockfish/data.js':'stockfish/data10.js',function(ok){
    if(!current())return
    if(!ok||typeof stockfishFiles=='undefined')return breakStockfish()
    try{
      // The program asks for its .wasm file (19 with fetch, 10 with XMLHttpRequest); inside the application the bytes are handed over directly.
      var start='var orbitaBytes=(function(t){var s=atob(t),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b})("'+stockfishFiles.wasm+'");'+
        'self.fetch=function(){return Promise.resolve(new Response(orbitaBytes,{headers:{"Content-Type":"application/wasm"}}))};'+
        (kind==10?'self.XMLHttpRequest=function(){this.status=200;this.open=this.send=function(){};this.response=orbitaBytes.buffer};':'')+'\n'
      var worker=mine.worker=stockfishWorker=new Worker(URL.createObjectURL(new Blob([start,stockfishFiles.js],{type:'application/javascript'})))
      stockfishFiles=undefined
      worker.onmessage=function(e){if(worker===stockfishWorker)hearStockfish(String(e.data))}
      worker.onerror=function(e){if(e.preventDefault)e.preventDefault();if(worker===stockfishWorker)breakStockfish()}
      worker.postMessage('uci')
      worker.postMessage('isready')
    }catch(ignore){breakStockfish()}
  })
}
function hearStockfish(text){
  text.split('\n').forEach(function(line){
    if(line.indexOf('readyok')==0&&stockfishState==1){
      stockfishState=2
      var list=stockfishWaiting
      stockfishWaiting=[]
      list.forEach(function(fn){fn(true)})
    }
    var depth=/^info .*\bdepth (\d+).* pv /.exec(line),best=/^bestmove (\S+)/.exec(line)
    if(depth&&stockfishJob&&!stockfishOld){
      var worth=/ score (cp|mate) (-?\d+)/.exec(line)
      stockfishJob.depth=+depth[1]
      if(worth)stockfishJob.score=worth[1]=='cp'?+worth[2]:(+worth[2]>0?30000:-30000)-2*worth[2]
    }
    if(!best)return
    // Answers to cancelled questions still arrive; skip them.
    if(stockfishOld){stockfishOld--;return}
    var job=stockfishJob
    stockfishJob=null
    if(!job)return
    clearTimeout(job.timer)
    job.done(/^[a-h][1-8][a-h][1-8]/.test(best[1])?{move:[square64(best[1]),square64(best[1].slice(2)),{n:2,b:3,r:4,q:5}[best[1][4]]||0],depth:job.depth,score:job.score,stockfish:stockfishKind}:null)
  })
}
function square64(s){return (8-Number(s[1]))*8+s.charCodeAt(0)-97}
function squareName(i){return 'abcdefgh'.charAt(i%8)+(8-F(i/8))}
function chessFen(z){
  var rows=seq(8,function(y){
    var out='',gap=0
    for(var x=0;x<8;x++){
      var p=z.a[y*8+x],letter='pnbrqk'.charAt(A(p)-1)
      if(!p){gap++;continue}
      out+=(gap||'')+(p>0?letter.toUpperCase():letter)
      gap=0
    }
    return out+(gap||'')
  })
  var castle=[[8,'K'],[4,'Q'],[2,'k'],[1,'q']].map(function(q){return z.castle&q[0]?q[1]:''}).join('')
  return rows.join('/')+(z.turn>0?' w ':' b ')+(castle||'-')+' '+(z.ep<0?'-':squareName(z.ep))+' '+z.half+' 1'
}
function cancelStockfish(){
  if(!stockfishJob)return
  clearTimeout(stockfishJob.timer)
  stockfishJob=null
  stockfishOld++
  stockfishWorker.postMessage('stop')
}
// Stockfish 10 has no Elo setting, so a rating becomes its skill level, 0 to 20.
function skillOf(elo){return elo?limit(R(M.pow(M.max(0,elo-1346.6)/143.4,1/.806)),0,20):20}
// question: {from, line, elo, ms, depth, contempt}; line holds the quiet moves since "from", so repetitions are known.
function askStockfish(question,done){
  cancelStockfish()
  stockfishJob={done:done,depth:0,score:0,timer:setTimeout(breakStockfish,question.ms+7000)}
  var strength=stockfishKind==10?['setoption name Skill Level value '+skillOf(question.elo),'setoption name Contempt value '+question.contempt]:
    ['setoption name UCI_LimitStrength value '+(question.elo?'true':'false'),question.elo?'setoption name UCI_Elo value '+limit(question.elo,1320,3190):'']
  strength.concat([
    'position fen '+chessFen(question.from)+(question.line.length?' moves '+question.line.map(function(m){
      return squareName(m[0])+squareName(m[1])+['','','n','b','r','q'][m[2]]
    }).join(' '):''),
    'go movetime '+question.ms+(question.depth?' depth '+question.depth:'')]).forEach(function(text){if(text)stockfishWorker.postMessage(text)})
}
// Chess question for either engine: Stockfish when it is asked for and works, otherwise the Orbita engine.
function askChess(question,strength,done){
  stopEngine()
  if(!strength)return askEngine(question,done)
  var ticket=engineTicket
  wakeStockfish(function(ok){
    if(ticket!=engineTicket)return
    if(!ok)return askEngine(question,done)
    askStockfish({from:question.past.length?question.past[0]:question.position,line:question.line,elo:strength.elo,ms:strength.ms,depth:strength.depth,contempt:question.judge?0:[-60,24,90][lab('style')]},function(answer){
      if(ticket!=engineTicket)return
      var known=answer&&chessMoves(question.position).some(function(m){return m.join()==answer.move.join()})
      if(known){engineTicket++;done(answer)}
      else askEngine(question,done)
    })
  })
}
