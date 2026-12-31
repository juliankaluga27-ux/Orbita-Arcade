// Finds deals that can be won, by playing them to the end with the rules in games/72.js and games/73.js.
// node solitaire-deals.js prints the lists for cards.js; --check plays every listed deal again.
const fs=require('fs'),path=require('path')
function make(game,level){
  const code=fs.readFileSync(path.join(__dirname,'cards.js'),'utf8')+';'+fs.readFileSync(path.join(__dirname,`games/${game}.js`),'utf8')
  return new Function('number',`var M=Math,F=M.floor,A=M.abs,PI=M.PI,D=${level},L=0,tick=0,games=[],dirty,gold,mint,white,portrait=false
    function seq(n,f){var a=[];for(var i=0;i<n;i++)a.push(f(i));return a} function rand(){return 0} function classic(){return false} function burst(){} function sound(){} function say(){} function end(){} function dist(x,y){return M.sqrt(x*x+y*y)}
    ${code};klondikeDeals=[[number],[number]];spiderDeals=[[number],[number],[number]];var o={};games[${game}](o);return o`)
}
// Random games led by the same judgement as hints. Winning once proves that the deal can be won.
function winnable(factory,number,tries,steps,random){
  for(let t=0;t<tries;t++){
    const o=factory(number),seen=new Set();let idle=0
    for(let n=0;n<steps;n++){
      const s=o.probe().s;if(s.found?s.found.reduce((a,b)=>a+b)===52:s.done.length===8)return n
      const list=o.moves();let best=null,top=-1e9
      for(const m of list){const w=o.worth(m);if(w<=(t%3?-4:0)&&m[0]!=='deal')continue;const v=w+random()*(t?18:2);if(v>top){top=v;best=m}}
      if(!best)break
      const k=JSON.stringify(s);if(best[0]!=='deal'&&seen.has(k)&&++idle>25)break
      seen.add(k);if(best[0]==='deal'){if(++idle>70)break}else if(best[2]===7||best[1]===7||best[1]===0)idle=0
      o.play(best,true)
    }
  }
  return -1
}
const jobs=[[72,0,'klondikeDeals',70,900],[72,1,'klondikeDeals',160,1300],[73,0,'spiderDeals',40,900],[73,1,'spiderDeals',160,900]]
if(require.main===module){
  let n=20261230;const random=()=>(n=n*16807%2147483647)/2147483647
  const check=process.argv[2]==='--check',only=process.argv[2]&&!check?[jobs[+process.argv[2]]]:jobs,want=+process.argv[3]||60,seconds=+process.argv[4]||50
  const lists=new Function('F',fs.readFileSync(path.join(__dirname,'cards.js'),'utf8')+';return {klondikeDeals,spiderDeals}')(Math.floor);let bad=0
  for(const [game,level,name,tries,steps] of only){const f=make(game,level)
    if(check){const l=lists[name][level]||[];let k=0;for(const d of l){n=d*7919;if(winnable(f,d,tries*12,steps,random)>=0)k++;else{bad++;console.log('not won again',d)}}console.log(name,level,k+'/'+l.length);continue}
    const out=[],until=Date.now()+seconds*1000;let d=100,tried=0;while(out.length<want&&Date.now()<until){d++;tried++;if(winnable(f,d,tries,steps,random)>=0)out.push(d)}
    console.log(name,level,out.length+' of '+tried,JSON.stringify(out))}
  process.exitCode=bad?1:0
}
