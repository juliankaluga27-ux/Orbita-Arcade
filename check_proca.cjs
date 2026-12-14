const fs=require('fs'),vm=require('vm')
const ctx={games:[],L:0,M:Math,A:Math.abs,cos:Math.cos,sin:Math.sin,limit:(x,a,b)=>Math.max(a,Math.min(x,b)),dist:Math.hypot,burst(){},say(){},result:null}
ctx.end=value=>{ctx.result=value}
vm.createContext(ctx)
let source=fs.readFileSync('games/11.js','utf8').replace('  o.hint=function(){',`  o.snapshot=function(){return {shots,parts:parts.map(function(p){return Object.assign({},p)})}}
  o.load=function(snapshot){
    shots=snapshot.shots
    ammo=eggs[eggs.length-shots]
    parts=snapshot.parts.map(function(p){return Object.assign({},p)})
    drag=false; wait=0; flight=0; x=163; y=490; balls=[]; sparks=[]; shells=[]
    o.flying=false; o.used=false
  }
  o.hint=function(){`)
vm.runInContext(source,ctx)
function fire(game,before,x,y,power){
  ctx.result=null
  game.load(before)
  game.input(0,163,490)
  game.input(2,x,y)
  for(let t=0;t<150&&ctx.result===null;t++){
    if(t===power&&game.flying)game.input(0,200,112)
    game.step()
    if(t>=145&&game.flying)throw Error('shot never ended')
  }
  const after=game.snapshot()
  let rank=0
  for(let i=0;i<after.parts.length;i++){
    const p=after.parts[i],original=before.parts[i]
    if(p.k>=3){
      if(p.hp<=0)rank+=1000
      else if(p.k===4)rank+=(2-p.hp)*33
    }else if(p.hp<=0)rank+=(p.k===2?14:10)
    else rank+=Math.max(0,original.hp-p.hp)*1.5
  }
  return {state:after,rank,shot:[x,y,power],won:ctx.result===true}
}
const solutions=[
  [[122,597,12]],
  [[122,605,0]],
  [[122,597,22]],
  [[72,549,42],[122,613,12]],
  [[112,613,12]],
  [[32,469,0],[62,565,52]],
  [[42,541,0],[122,613,12]],
  [[32,557,22],[122,581,12]],
  [[52,557,32],[122,613,32]],
  [[32,557,22],[112,613,-1]]
]
for(let level=0;level<solutions.length;level++){
  ctx.L=level
  const game={}
  ctx.games[11](game)
  let state=game.snapshot(), result=null
  for(const [x,y,t] of solutions[level]){
    if(state.shots<=0)throw Error('Ammunition exhausted at '+(level+1))
    result=fire(game,state,x,y,t)
    state=result.state
    if(result.won)break
  }
  if(!result||!result.won)throw Error('Failed to clear level '+(level+1))
}
console.log('All 10 Proca levels cleared with the new egg limits')
