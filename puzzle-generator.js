// Makes chess puzzles from games that Stockfish plays with deliberate mistakes.
// node puzzle-generator.js <path to a Node build of Stockfish> <seed> <seconds> prints puzzles as JSON lines.
// With a fourth argument it looks for mates in three in random positions with few pieces instead.
// Every puzzle has one solution: the second best move does not mate at all (mates) or leaves no clear advantage (tactics).
const fs=require('fs'),path=require('path'),{spawn}=require('child_process')
const source=fs.readFileSync(path.join(__dirname,'games/18.js'),'utf8'),rules=new Function(`var M=Math,F=M.floor,A=M.abs,games=[];function seq(n,f){var a=[];for(var i=0;i<n;i++)a.push(f(i));return a};${source};return {chessStart,chessNext,chessMoves,checked}`)()
const letters=' PNBRQK'
function fen(z){let s='';for(let r=0;r<8;r++){let n=0;for(let i=0;i<8;i++){const p=z.a[r*8+i];if(!p){n++;continue}if(n)s+=n;n=0;s+=p>0?letters[p]:letters[-p].toLowerCase()}if(n)s+=n;if(r<7)s+='/'}return s}
const square=i=>'abcdefgh'[i%8]+(8-Math.floor(i/8)),uci=m=>square(m[0])+square(m[1])+(m[2]?' pnbrq'[m[2]]:'')
// The side to move always becomes white, without castling or capturing in passing.
function turned(z){const a=z.turn>0?z.a.slice():z.a.map((_,i)=>-z.a[(7-Math.floor(i/8))*8+i%8]);return {a:a.map(v=>v||0),turn:1,castle:0,ep:-1,half:0}}
module.exports={rules,fen,uci,square}
if(require.main===module){
  let seed=+process.argv[3];const rand=n=>(seed=seed*16807%2147483647)%n,until=Date.now()+process.argv[4]*1000
  const engine=spawn('node',[process.argv[2]]);let text='',wait=null
  engine.stdout.on('data',d=>{text+=d;if(wait&&/bestmove.*\n/.test(text)){const t=text;text='';const w=wait;wait=null;w(t)}})
  engine.stdin.write('uci\nsetoption name Hash value 32\n')
  const ask=(z,depth,n)=>new Promise(done=>{wait=t=>{const out=[];for(const l of t.split('\n')){const m=l.match(/ depth (\d+).* multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/);if(m&&!/bound/.test(l))out[m[2]-1]={mate:m[3]==='mate'?+m[4]:0,score:m[3]==='mate'?(m[4]>0?30000:-30000)-m[4]*10:+m[4],pv:m[5].trim().split(' ')}}done(out)};text='';engine.stdin.write(`setoption name MultiPV value ${n}\nposition fen ${fen(z)} ${z.turn>0?'w':'b'} - - 0 1\ngo depth ${depth}\n`)})
  const apply=(z,u)=>{const m=rules.chessMoves(z).find(m=>uci(m)===u);return m&&rules.chessNext(z,m)}
  const material=z=>z.a.reduce((n,p)=>n+Math.sign(p)*[0,1,3,3,5,9,0][Math.abs(p)],0),seen={}
  async function puzzle(z,limit=900){
    const start=turned(z),moves=rules.chessMoves(start);if(moves.length<6||rules.checked({...start,turn:-1}))return
    let r=await ask(start,15,2);if(r.length<2)return
    const [a,b]=r,line=[]
    if(a.mate>0&&a.mate<=3&&b.mate<=0){
      if(b.score>limit)return
      let q=start,n=a.mate
      for(let k=0;k<n;k++){const s=k?(await ask(q,14,1))[0]:a;if(!s||s.mate!==n-k)return;line.push(s.pv[0]);q=apply(q,s.pv[0]);if(!q)return
        if(k<n-1){const d=(await ask(q,14,1))[0];if(!d||d.mate!==-(n-k-1))return;line.push(d.pv[0]);q=apply(q,d.pv[0]);if(!q)return}}
      if(rules.chessMoves(q).length||!rules.checked(q))return
      return {k:n===1?0:n===2?1:3,f:fen(start),m:line.join(' '),w:moves.length+start.a.filter(Boolean).length}
    }
    if(a.mate||b.mate||a.score<350||b.score>90||b.score<-500)return
    let q=start;const before=material(start)
    for(let k=0;k<3;k++){
      const s=k?await ask(q,15,2):r;if(!s[0]||s[0].mate<0)break
      if(k&&s[1]&&(s[0].score-s[1].score<220||s[1].score>200))break
      const next=apply(q,s[0].pv[0]);if(!next)break;line.push(s[0].pv[0]);q=next
      const d=(await ask(q,14,1))[0];if(!d)break;const after=apply(q,d.pv[0]);if(!after)break;line.push(d.pv[0]);q=after
    }
    line.pop();if(line.length<3)return
    // The line itself must win something.
    let end=start;for(const u of line)end=apply(end,u);if(material(end)-before<2)return
    const m=moves.find(m=>uci(m)===line[0]);if(start.a[m[1]]&&-start.a[m[1]]>=start.a[m[0]]+1)return
    return {k:2,f:fen(start),m:line.join(' '),w:line.length*10+moves.length}
  }
  function sparse(){
    const a=Array(64).fill(0),put=v=>{let i;do i=rand(64);while(a[i]||Math.abs(v)===1&&(i<8||i>55));a[i]=v},sets=[[5,4],[5,3],[4,4,2],[4,3,2],[5,2,1],[4,3,3],[5,1,1]]
    put(6);put(-6);sets[rand(sets.length)].concat([1,1].slice(rand(3))).forEach(put);for(let i=0;i<3+rand(3);i++)put(-[1,1,1,2,3,4][rand(6)])
    const z={a,turn:1,castle:0,ep:-1,half:0};return rules.checked({...z,turn:-1})||rules.checked(z)?null:z
  }
  ;(async()=>{
    while(process.argv[5]&&Date.now()<until){
      const z=sparse(),r=z&&await ask(z,8,2)
      if(r&&r[1]&&r[0].mate===3&&r[1].mate<=0&&r[1].score<2500){const p=await puzzle(z,2500);if(p&&p.k===3&&!seen[p.f]){seen[p.f]=1;console.log(JSON.stringify(p))}}
    }
    while(Date.now()<until){
      let z=rules.chessStart();const blunder=4+rand(7)
      for(let ply=0;ply<110&&Date.now()<until;ply++){
        const legal=rules.chessMoves(z);if(!legal.length||z.half>30)break
        let move
        if(ply<6)move=legal[rand(legal.length)]
        else{
          const r=await ask(z,5,4);if(!r.length||r[r.length-1].score>900||r[0].score<-1200)break
          if(r[0].score>250&&r[1]&&(r[0].mate>0&&r[0].mate<4&&r[1].mate<=0||r[1].score<150)){const p=await puzzle(z);if(p&&!seen[p.f]){seen[p.f]=1;console.log(JSON.stringify(p))}}
          const pick=rand(blunder)===0?legal[rand(legal.length)]:null,s=r[Math.min(r.length-1,rand(3)?0:rand(4))];move=pick||legal.find(m=>uci(m)===s.pv[0])||legal[0]
        }
        z=rules.chessNext(z,move)
      }
    }
    engine.kill();process.exit()
  })()
}
