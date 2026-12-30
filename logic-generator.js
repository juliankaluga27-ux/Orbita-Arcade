// Makes the boards of the logic games added in 4.2 and appends them to games/N.js.
// Usage: node logic-generator.js [game ids]     writes boards
//        node logic-generator.js --check        proves again that every shipped board has one solution
const fs=require('fs')
let seed=20261230
const rand=n=>{seed=seed*16807%2147483647;return Math.floor(seed*n/2147483647)}
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),pick=a=>a[rand(a.length)]
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const bits=v=>{let n=0;for(;v;v&=v-1)n++;return n}
const near=(i,W,H)=>[i%W?i-1:-1,i%W<W-1?i+1:-1,i-W,i+W<W*H?i+W:-1].filter(j=>j>=0)

// Latin squares with an extra rule: options(a,i) narrows the digits allowed in a field.
function latin(N,given,narrow,most){
  const a=given.slice();let found=0,first=null,nodes=0
  ;(function go(){
    if(++nodes>60000){found=99;return}
    let best=-1,low=99,mask=0
    for(let i=0;i<N*N;i++)if(!a[i]){
      let m=(1<<N+1)-2;for(let k=0;k<N;k++)m&=~(1<<a[i-i%N+k])&~(1<<a[k*N+i%N])
      m=narrow(a,i,m);const n=bits(m);if(n<low){low=n;best=i;mask=m;if(n<2)break}}
    if(best<0){found++;first=first||a.slice();return}
    for(const v of shuffle(seq(N,k=>k+1)))if(mask>>v&1){a[best]=v;go();a[best]=0;if(found>=most)return}
  })()
  return {found,first}
}
const anyLatin=N=>latin(N,Array(N*N).fill(0),(a,i,m)=>m,1).first
// 59: frames with sums
function cageRule(cages,sol,N){
  const groups={};cages.forEach((q,i)=>(groups[q]=groups[q]||[]).push(i))
  const sums={};for(const q in groups)sums[q]=groups[q].reduce((s,i)=>s+sol[i],0)
  return (a,i,m)=>{
    const list=groups[cages[i]];let left=sums[cages[i]],open=-1,used=0
    for(const j of list)if(a[j]){left-=a[j];used|=1<<a[j]}else open++
    let out=0;const free=[];for(let v=1;v<=N;v++)if(!(used>>v&1))free.push(v)
    for(const v of free)if(m>>v&1){const rest=free.filter(q=>q!==v);if(rest.length<open)continue
      const low=rest.slice(0,open).reduce((s,q)=>s+q,0),high=open?rest.slice(-open).reduce((s,q)=>s+q,0):0
      if(left-v>=low&&left-v<=high)out|=1<<v}
    return out}
}
const make={
  59(k){const D=k/10|0,L=k%10,N=4+D
    for(;;){const sol=anyLatin(N),cage=Array(N*N).fill(-1);let n=0;const single=Math.max(0,[4,3,3][D]-(L/3|0)),ones=shuffle(seq(N*N,i=>i)).slice(0,single)
      ones.forEach(i=>cage[i]=n++)
      for(const i of shuffle(seq(N*N,i=>i)))if(cage[i]<0){const list=[i];cage[i]=n;const size=2+(rand(10)<2+D+L/3?1:0)
        while(list.length<size){const next=[].concat(...list.map(j=>near(j,N,N))).filter(j=>cage[j]<0&&!list.some(q=>sol[q]===sol[j]));if(!next.length)break;const j=pick(next);cage[j]=n;list.push(j)}n++}
      const alone=seq(n,q=>cage.filter(v=>v===q).length).filter(v=>v===1).length
      if(alone<=single+2&&check[59]([N,sol.join(''),cage.map(v=>String.fromCharCode(97+v)).join('')]))return [N,sol.join(''),cage.map(v=>String.fromCharCode(97+v)).join('')]}},
  60(k){const D=k/10|0,L=k%10,N=4+D
    for(;;){const sol=anyLatin(N),given=Array(N*N).fill(1),signs=Array(2*N*N).fill(1)
      seq(N*N,i=>{if(i%N===N-1)signs[i]=0;if(i>=N*N-N)signs[N*N+i]=0})
      const pack=()=>[N,sol.join(''),given.join(''),signs.slice(0,N*N).join(''),signs.slice(N*N).join('')]
      const keep=[3,4,6][D]-(L/4|0),marks=[9,14,20][D]-(L/3|0)
      for(const i of shuffle(seq(N*N,i=>i))){if(given.filter(Boolean).length<=keep)break;given[i]=0;if(!check[60](pack()))given[i]=1}
      for(const i of shuffle(seq(2*N*N,i=>i)))if(signs[i]){if(signs.filter(Boolean).length<=marks)break;signs[i]=0;if(!check[60](pack()))signs[i]=1}
      if(given.filter(Boolean).length<=keep+1)return pack()}},
  61(k){const D=k/10|0,L=k%10,N=6+2*D,all=suns(N,Array(N*N).fill(-1),1).first,given=Array(N*N).fill(1),left=Math.round(N*N*([.4,.34,.31][D]-L*.008))
    for(const i of shuffle(seq(N*N,i=>i))){if(given.filter(Boolean).length<=left)break;given[i]=0;if(!check[61]([N,all.join(''),given.join('')]))given[i]=1}
    return [N,all.join(''),given.join('')]},
  62(k){const D=k/10|0,n=3+D
    for(;;){const w=shuffle(seq(9,i=>i+1)).slice(0,n),scales=[]
      for(let s=0;s<n;s++){const kinds=shuffle(seq(n,i=>i)),l=Array(n).fill(0),r=Array(n).fill(0);let number=0
        const numeric=s===0||(D<1?s<2:rand(3)===0)
        if(s===0&&D<2)l[kinds[0]]=2+rand(2)
        else{l[kinds[0]]=1+rand(2);if(n>2&&(numeric||rand(2)))l[kinds[1]]=1+rand(2)}
        const sum=l.reduce((t,v,i)=>t+v*w[i],0)
        if(!numeric){r[kinds[2]]=1+rand(3);if(n>3&&rand(2))r[kinds[3]]=1+rand(2);number=sum-r.reduce((t,v,i)=>t+v*w[i],0);if(number<0||number>9||l.concat(r).reduce((a,b)=>a+b)>6)break}else number=sum
        scales.push([l.join(''),r.join(''),number])}
      const q=[w.join(''),scales];if(scales.length===n&&check[62](q))return q}},
  63(k){const D=k/10|0,L=k%10,N=[5+(L>3),6+(L>2),8+(L>4)][D],count=N
    let best=null,low=99,path=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)path.push(y*N+(y%2?N-1-x:x))
    // Lines that touch themselves have a shorter way round, so the layout with the fewest of them wins.
    for(let tries=0;tries<150||!best;tries++){
      for(let s=0;s<N*N*(tries?3:40);s++){if(rand(2))path.reverse();const end=path[path.length-1],j=pick(near(end,N,N)),at=path.indexOf(j);if(at<path.length-2)path=path.slice(0,at+1).concat(path.slice(at+1).reverse())}
      for(let c=0;c<20;c++){
        const cuts=shuffle(seq(N*N-1,i=>i+1)).slice(0,count-1).sort((a,b)=>a-b),lines=[];let from=0;cuts.concat(N*N).forEach(q=>{lines.push(path.slice(from,q));from=q})
        if(lines.some(q=>q.length<3||near(q[0],N,N).includes(q[q.length-1])))continue
        const loose=lines.filter(q=>q.some((v,i)=>q.some((u,j)=>j>i+1&&near(v,N,N).includes(u)))).length
        if(loose<low){low=loose;best=lines}}}
    return [N,best]},
  64(k){const D=k/10|0,L=k%10,W=[6,8,10][D],H=[6,7,8][D],want=[6,11,17][D]+(L/2|0)
    for(;;){const node={},edge=[];node[rand(W*H)]=1
      const busy={}
      for(let t=0;t<400&&Object.keys(node).length<want;t++){const i=+pick(Object.keys(node)),d=pick([1,-1,W,-W]),len=2+rand(4);let j=i,way=[],ok=true
        for(let s=0;s<len;s++){const n=j+d;if(n<0||n>=W*H||(Math.abs(d)===1&&(n/W|0)!==(i/W|0))||busy[n]||node[n]){ok=false;break}j=n;way.push(n)}
        if(!ok||near(j,W,H).some(q=>node[q]))continue
        way.pop();way.forEach(q=>busy[q]=1);node[j]=1;edge.push([Math.min(i,j),Math.max(i,j),1+rand(2)])}
      if(Object.keys(node).length<want)continue
      const cells=Object.keys(node).map(Number).sort((a,b)=>a-b),lanes=laneList(W,H,cells),count=lanes.map(q=>{const e=edge.find(e=>e[0]===q[0]&&e[1]===q[1]);return e?e[2]:0})
      // Some extra bridges close loops.
      lanes.forEach((q,n)=>{if(!count[n]&&rand(2)&&!lanes.some((p,m)=>count[m]&&crossing(q,p)))count[n]=1+rand(2)})
      const need=cells.map(i=>lanes.reduce((s,q,n)=>s+(q[0]===i||q[1]===i?count[n]:0),0))
      const q=[W,H,cells,need.join(''),count.join('')];if(check[64](q))return q}},
  66(k){const D=k/10|0,L=k%10,W=[7,9,11][D],H=[7,8,9][D],goal=[3,6,9][D]+(L/2.5|0)
    for(;;){const rocks=seq(W*H,()=>rand(100)<[16,14,13][D]?1:0),start=rand(W*H),out=rand(W*H);rocks[start]=rocks[out]=0
      if(start===out)continue;if(slides(W,H,rocks,start,out)===goal)return [W,H,rocks.join(''),start,out,goal]}},
  69(k){const D=k/10|0,L=k%10,N=[6,8,10][D],want=[6,10,16][D]+(L>4?1:0)
    for(;;){const tent=Array(N*N).fill(0),tree=Array(N*N).fill(0);let n=0
      for(const i of shuffle(seq(N*N,i=>i))){if(n===want)break;if(tree[i]||around(i,N).some(j=>tent[j]))continue;const spots=near(i,N,N).filter(j=>!tree[j]&&!tent[j]);if(!spots.length)continue;tent[i]=1;tree[pick(spots)]=1;n++}
      const q=[N,tree.join(''),tent.join('')];if(n===want&&check[69](q))return q}},
  70(k){const D=k/10|0,L=k%10,N=[6,7,9][D]
    for(;;){const wall=Array(N*N).fill('.');seq(N*N>>1,i=>{if(rand(100)<22)wall[i]=wall[N*N-1-i]='#'})
      const lamp=Array(N*N).fill(0),lit=Array(N*N).fill(0);let open;while((open=seq(N*N,i=>i).filter(i=>wall[i]==='.'&&!lit[i])).length){const i=pick(open);lamp[i]=1;lit[i]=1;rays(i,N,wall).forEach(j=>lit[j]=1)}
      seq(N*N,i=>{if(wall[i]==='#')wall[i]=String(near(i,N,N).filter(j=>lamp[j]).length)})
      const pack=()=>[N,wall.join(''),lamp.join('')];if(!check[70](pack()))continue
      for(const i of shuffle(seq(N*N,i=>i)))if(wall[i]!=='.'&&rand(10)<3+D*2+L/3){const old=wall[i];wall[i]='#';if(!check[70](pack()))wall[i]=old}
      return pack()}}
}
const around=(i,N)=>{const out=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const a=i%N+x,b=(i/N|0)+y;if((x||y)&&a>=0&&b>=0&&a<N&&b<N)out.push(b*N+a)}return out}
function rays(i,N,wall){const out=[];for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=i%N+x,b=(i/N|0)+y;while(a>=0&&b>=0&&a<N&&b<N&&wall[b*N+a]==='.'){out.push(b*N+a);a+=x;b+=y}}return out}
function suns(N,start,most){const a=start.slice();let found=0,first=null,nodes=0
  const fits=(i,v)=>{const x=i%N,r=i-x;let n=0,m=0;for(let k=0;k<N;k++){if(a[r+k]===v)n++;if(a[k*N+x]===v)m++}if(n>=N/2||m>=N/2)return false
    const at=(q,w)=>q>=0&&q<N?a[w?q*N+x:r+q]:-2;for(const [p,w] of [[x,0],[i/N|0,1]]){if(at(p-1,w)===v&&(at(p-2,w)===v||at(p+1,w)===v)||at(p+1,w)===v&&at(p+2,w)===v)return false}return true}
  ;(function go(){if(++nodes>30000){found=99;return}let best=-1,low=3
    for(let i=0;i<N*N;i++)if(a[i]<0){const n=fits(i,0)+fits(i,1);if(n<low){low=n;best=i;if(n<2)break}else if(best<0)best=i}
    if(best<0){found++;first=first||a.slice();return}
    for(const v of shuffle([0,1]))if(fits(best,v)){a[best]=v;go();a[best]=-1;if(found>=most)return}})()
  return {found,first}}
// Neighbouring islands, to the right and below, in the order the game uses too.
function laneList(W,H,cells){const out=[];cells.forEach(i=>{for(let j=i+1;j%W;j++)if(cells.includes(j)){out.push([i,j]);break}for(let j=i+W;j<W*H;j+=W)if(cells.includes(j)){out.push([i,j]);break}});return out.map(q=>q.concat(W))}
function crossing(p,q){const W=p[2],flat=v=>v[1]-v[0]<W&&(v[0]/W|0)===(v[1]/W|0);if(flat(p)===flat(q))return false;const [a,b]=flat(p)?[p,q]:[q,p],y=a[0]/W|0,x=b[0]%W;return x>a[0]%W&&x<a[1]%W&&y>(b[0]/W|0)&&y<(b[1]/W|0)}
function slides(W,H,rocks,start,out){const seen={[start]:0},queue=[start];for(let n=0;n<queue.length;n++){const i=queue[n];for(const [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){let a=i%W,b=i/W|0;while(b*W+a!==out&&a+x>=0&&b+y>=0&&a+x<W&&b+y<H&&!rocks[(b+y)*W+a+x]){a+=x;b+=y}const j=b*W+a;if(seen[j]===undefined){seen[j]=seen[i]+1;if(j===out)return seen[j];queue.push(j)}}}return -1}
const digits=s=>s.split('').map(Number)
const check={
  59(q){const N=q[0],sol=digits(q[1]);return latin(N,Array(N*N).fill(0),cageRule(q[2].split(''),sol,N),2).found===1},
  60(q){const N=q[0],sol=digits(q[1]),rules=seq(N*N,()=>[]);const add=(i,j)=>{const less=sol[i]<sol[j];rules[i].push([j,less]);rules[j].push([i,!less])}
    seq(N*N,i=>{if(+q[3][i])add(i,i+1);if(+q[4][i])add(i,i+N)})
    return latin(N,sol.map((v,i)=>+q[2][i]?v:0),(a,i,m)=>{for(const [j,less] of rules[i]){if(less)m&=(1<<(a[j]||N))-1;else m&=~((2<<(a[j]||1))-1)}return m},2).found===1},
  61(q){return suns(q[0],digits(q[1]).map((v,i)=>+q[2][i]?v:-1),2).found===1},
  62(q){const w=digits(q[0]),n=w.length,s=q[1].map(p=>[digits(p[0]).map((v,i)=>v-+p[1][i]),p[2]]);let found=0
    for(let k=0;k<9**n;k++){let t=k;const a=[];for(let i=0;i<n;i++){a.push(t%9+1);t=t/9|0}if(s.every(([m,r])=>m.reduce((z,v,i)=>z+v*a[i],0)===r))found++}return found===1},
  64(q){const [W,H,cells,need]=q,lanes=laneList(W,H,cells),n=lanes.length,val=Array(n).fill(-1),cross=lanes.map((p,i)=>lanes.map((r,j)=>j).filter(j=>j!==i&&crossing(p,lanes[j]))),of=cells.map(i=>lanes.map((p,k)=>k).filter(k=>lanes[k][0]===i||lanes[k][1]===i));let found=0,nodes=0
    const joined=()=>{const seen=new Set([cells[0]]),queue=[cells[0]];while(queue.length){const i=queue.pop();lanes.forEach((p,k)=>{if(val[k]>0){const j=p[0]===i?p[1]:p[1]===i?p[0]:-1;if(j>=0&&!seen.has(j)){seen.add(j);queue.push(j)}}})}return seen.size===cells.length}
    ;(function go(){if(++nodes>20000){found=99;return}let best=-1,low=9,range=null
      for(let k=0;k<n;k++)if(val[k]<0){const out=[0,1,2].filter(v=>(!v||!cross[k].some(j=>val[j]>0))&&[0,1].every(e=>{const c=cells.indexOf(lanes[k][e]);let s=v,open=0;of[c].forEach(j=>{if(j!==k){if(val[j]<0)open+=cross[j].some(z=>val[z]>0||z===k&&v)?0:2;else s+=val[j]}});return s<=+need[c]&&s+open>=+need[c]}));if(out.length<low){low=out.length;best=k;range=out;if(low<2)break}}
      if(best<0){if(joined())found++;return}
      for(const v of range){val[best]=v;go();val[best]=-1;if(found>1)return}})()
    return found===1},
  69(q){const N=q[0],tree=digits(q[1]),sol=digits(q[2]),row=seq(N,y=>seq(N,x=>sol[y*N+x]).reduce((a,b)=>a+b)),col=seq(N,x=>seq(N,y=>sol[y*N+x]).reduce((a,b)=>a+b)),tent=Array(N*N).fill(0);let found=0,nodes=0
    const match=list=>{const by={};const go=(t,seen)=>near(t,N,N).some(j=>{if(!tree[j]||seen[j])return false;seen[j]=1;if(by[j]===undefined||go(by[j],seen)){by[j]=t;return true}return false});return list.every(t=>go(t,{}))}
    const cands=seq(N*N,i=>i).filter(i=>!tree[i]&&near(i,N,N).some(j=>tree[j])),r=row.slice(),c=col.slice()
    ;(function go(k,list){if(++nodes>200000){found=99;return}if(found>1)return
      const y=k<cands.length?cands[k]/N|0:N;if(r.some((v,i)=>i<y&&v))return
      if(k===cands.length){if(c.every(v=>!v)&&match(list)){if(new Set(list).size===list.length)found++}return}
      const i=cands[k],x=i%N;if(r[y]&&c[x]&&!around(i,N).some(j=>tent[j])){tent[i]=1;r[y]--;c[x]--;go(k+1,list.concat(i));tent[i]=0;r[y]++;c[x]++}
      go(k+1,list)})(0,[])
    return found===1},
  70(q){const N=q[0],wall=q[1].split(''),lit=Array(N*N).fill(0),lamp=Array(N*N).fill(0),no=Array(N*N).fill(0),see=seq(N*N,i=>wall[i]==='.'?rays(i,N,wall):[]);let found=0,nodes=0
    const nums=seq(N*N,i=>i).filter(i=>/\d/.test(wall[i]))
    const good=()=>nums.every(i=>{let s=0,open=0;near(i,N,N).forEach(j=>{if(lamp[j])s++;else if(wall[j]==='.'&&!lit[j]&&!no[j])open++});return s<=+wall[i]&&s+open>=+wall[i]})
    ;(function go(){if(++nodes>20000){found=99;return}if(!good())return;let best=-1,list=null
      for(let i=0;i<N*N;i++)if(wall[i]==='.'&&!lit[i]){const o=[i].concat(see[i]).filter(j=>!lit[j]&&!no[j]);if(!list||o.length<list.length){list=o;best=i;if(o.length<2)break}}
      if(best<0){found++;return}
      const banned=[];for(const j of list){lamp[j]=1;lit[j]++;see[j].forEach(z=>lit[z]++);go();lamp[j]=0;lit[j]--;see[j].forEach(z=>lit[z]--);if(found>1)break;no[j]=1;banned.push(j)}banned.forEach(j=>no[j]=0)})()
    return found===1}
}
const names={59:'frameBoards',60:'signBoards',61:'skyBoards',62:'scaleBoards',63:'trailBoards',64:'islandBoards',66:'iceBoards',69:'tentBoards',70:'lampBoards'}
if(process.argv[2]==='--check'){
  for(const id in names){const boards=new Function(fs.readFileSync('games/'+id+'.js','utf8').split('\n').filter(l=>l.startsWith('var '+names[id])).join('')+';return '+names[id])()
    if(boards.length!==30||new Set(boards.map(q=>JSON.stringify(q))).size!==30)throw Error('Boards of '+id)
    if(check[id])boards.forEach((q,k)=>{if(!check[id](q))throw Error('Game '+id+' board '+k+' has more than one solution')})}
  console.log('Every logic board has exactly one solution')
}else for(const id of process.argv.slice(2).length?process.argv.slice(2):Object.keys(names)){
  seed=20261230+id*977;const began=Date.now(),boards=seq(30,k=>make[id](k)),text='var '+names[id]+'='+JSON.stringify(boards)
  const file='games/'+id+'.js',old=fs.existsSync(file)?fs.readFileSync(file,'utf8').split('\n').filter(l=>!l.startsWith('var '+names[id])).join('\n').trimEnd()+'\n':''
  fs.writeFileSync(file,old+'// Boards from logic-generator.js, each with one solution unless the game accepts any.\n'.repeat(old.includes('logic-generator.js')?0:1)+text+'\n');console.log(id,text.length,'B',Date.now()-began,'ms',JSON.stringify(boards[25]).slice(0,150))
}
