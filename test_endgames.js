// The draughts endgame table must agree with the rules in engine.js, and the engine must finish won endgames.
const fs=require('fs'),assert=require('assert')
const source=fs.readFileSync('engine.js','utf8')
const engine=new Function(source.slice(0,source.indexOf('var localEngine'))+';return orbitaEngine()')()
engine.draughts.endgames(new Uint8Array(fs.readFileSync('draughts-endgames.bin')))
const rules={size:8,long:true,most:true},D=engine.draughts
let seed=+process.argv[2]||41
const rnd=n=>(seed=seed*16807%2147483647)%n
function position(own,other){
  const a=Array(64).fill(0)
  for(const [side,count] of [[1,own],[-1,other]])for(let i=0;i<count;){
    const at=rnd(64),y=at>>3,king=rnd(3)>0
    if(!((at+y)%2)||a[at]||!king&&y==(side>0?0:7))continue
    a[at]=side*(king?2:1);i++
  }
  return a
}
const kinds=[[1,1],[2,1],[1,2],[3,1],[1,3],[2,2]]
let checked=0
for(let n=0;n<12000;n++){
  const [m,k]=kinds[n%6],a=position(m,k),side=n%4<2?1:-1
  const value=D.known(a,side,rules),next=D.moves(a,side,rules).map(q=>{const b=D.play(a,q,rules);return b.some(v=>v*side<0)?D.known(b,-side,rules):2})
  const expected=!next.length?2:next.includes(2)?1:next.every(v=>v==1)?2:0
  assert.strictEqual(value,expected,JSON.stringify([a,side,value,next]));checked++
}
const played={},ms=+process.argv[3]||60,until=Date.now()+(+process.argv[4]||40)*1000
let won=0,all=0
for(let n=0;n<400&&Date.now()<until;n++){
  const kind=[[3,1],[2,2],[2,1],[1,1]][n%4];let a=position(...kind),side=1
  if(D.known(a,1,rules)!=1){n--;continue}
  let past=[],calm=0,done=false
  for(let ply=0;ply<250;ply++){
    if(!D.moves(a,side,rules).length){done=side<0;break}
    const r=engine.think({game:'draughts',position:a,side,rules,past:past.slice(-40),depth:40,ms})
    const man=Math.abs(a[r.move.p[0]])==1
    past.push([a,side]);a=D.play(a,r.move,rules);side=-side
    if(man||r.move.c.length){calm=0;past=[]}else calm++
    if(calm>=50||past.filter(p=>p[1]==side&&p[0].join()==a.join()).length>=2)break
  }
  const k=kind.join('v');played[k]=played[k]||[0,0];played[k][1]++;all++
  if(done){won++;played[k][0]++}
}
console.log('Table agrees in',checked,'positions; won endgames finished',won+'/'+all,JSON.stringify(played))
assert(won>=all*.9)
