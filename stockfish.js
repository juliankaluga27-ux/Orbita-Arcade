// Talks to Stockfish over UCI. Used for chess on devices with WebAssembly SIMD (iOS 16.4 and newer);
// anywhere else, or after any failure, the Orbita engine answers instead.
var stockfishState=0,stockfishWorker=null,stockfishWaiting=[],stockfishJob=null,stockfishOld=0
var stockfishFits=(function(){
  try{return typeof Worker=='function'&&typeof WebAssembly=='object'&&typeof ReadableStream=='function'&&
    WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}
  catch(ignore){return false}
})()
function stockfishUsable(){return stockfishFits&&stockfishState<3}
function stockfishReady(){return stockfishState==2}
// Strength for a difficulty level; null leaves the move to the Orbita engine.
function stockfishLevel(level){
  if(!stockfishUsable())return null
  if(level==2)return {elo:2200,ms:900}
  if(level==4)return {elo:0,ms:2000}
  if(level==3&&eloOf(18)>1300)return {elo:eloOf(18),ms:900}
  return null
}
function breakStockfish(){
  stockfishState=3
  if(stockfishWorker)stockfishWorker.terminate()
  stockfishWorker=null
  var list=stockfishWaiting,job=stockfishJob
  stockfishWaiting=[]
  stockfishJob=null
  list.forEach(function(fn){fn(false)})
  if(job){clearTimeout(job.timer);job.done(null)}
}
function wakeStockfish(done){
  if(!stockfishUsable())return done(false)
  if(stockfishState==2)return done(true)
  stockfishWaiting.push(done)
  if(stockfishState==1)return
  stockfishState=1
  setTimeout(function(){if(stockfishState==1)breakStockfish()},12000)
  loadScript('stockfish/data.js',function(ok){
    if(stockfishState!=1)return
    if(!ok||typeof stockfishFiles=='undefined')return breakStockfish()
    try{
      // The program asks for its .wasm file with fetch; inside the application the bytes are handed over directly.
      var start='var orbitaBytes=(function(t){var s=atob(t),b=new Uint8Array(s.length);for(var i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b})("'+stockfishFiles.wasm+'");'+
        'self.fetch=function(){return Promise.resolve(new Response(orbitaBytes,{headers:{"Content-Type":"application/wasm"}}))};\n'
      stockfishWorker=new Worker(URL.createObjectURL(new Blob([start,stockfishFiles.js],{type:'application/javascript'})))
      stockfishFiles=undefined
      stockfishWorker.onmessage=function(e){hearStockfish(String(e.data))}
      stockfishWorker.onerror=function(e){if(e.preventDefault)e.preventDefault();breakStockfish()}
      stockfishWorker.postMessage('uci')
      stockfishWorker.postMessage('isready')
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
    if(depth&&stockfishJob&&!stockfishOld)stockfishJob.depth=+depth[1]
    if(!best)return
    // Answers to cancelled questions still arrive; skip them.
    if(stockfishOld){stockfishOld--;return}
    var job=stockfishJob
    stockfishJob=null
    if(!job)return
    clearTimeout(job.timer)
    job.done(/^[a-h][1-8][a-h][1-8]/.test(best[1])?{move:[square64(best[1]),square64(best[1].slice(2)),{n:2,b:3,r:4,q:5}[best[1][4]]||0],depth:job.depth,stockfish:true}:null)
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
// question: {from, line, elo, ms}; line holds the quiet moves since "from", so repetitions are known.
function askStockfish(question,done){
  cancelStockfish()
  stockfishJob={done:done,depth:0,timer:setTimeout(breakStockfish,question.ms+7000)}
  ;['setoption name UCI_LimitStrength value '+(question.elo?'true':'false'),
    question.elo?'setoption name UCI_Elo value '+limit(question.elo,1320,3190):'',
    'position fen '+chessFen(question.from)+(question.line.length?' moves '+question.line.map(function(m){
      return squareName(m[0])+squareName(m[1])+['','','n','b','r','q'][m[2]]
    }).join(' '):''),
    'go movetime '+question.ms].forEach(function(text){if(text)stockfishWorker.postMessage(text)})
}
// Chess question for either engine: Stockfish when it is asked for and works, otherwise the Orbita engine.
function askChess(question,strength,done){
  stopEngine()
  if(!strength)return askEngine(question,done)
  var ticket=engineTicket
  wakeStockfish(function(ok){
    if(ticket!=engineTicket)return
    if(!ok)return askEngine(question,done)
    askStockfish({from:question.past.length?question.past[0]:question.position,line:question.line,elo:strength.elo,ms:strength.ms},function(answer){
      if(ticket!=engineTicket)return
      var known=answer&&chessMoves(question.position).some(function(m){return m.join()==answer.move.join()})
      if(known){engineTicket++;done(answer)}
      else askEngine(question,done)
    })
  })
}
