// Chess and draughts engine written for Orbita. It runs in a background worker when the browser
// allows one, and otherwise on the main thread with a short time limit.
function orbitaEngine(){
  var stop=false,deadline=0,nodes=0,cap=0
  function clock(){if((++nodes&63)==0&&(Date.now()>deadline||cap&&nodes>cap))stop=true}
  // Approximate rating: fewer positions examined, and a less certain judgement of each move.
  function weaken(q){
    cap=0
    if(!q.elo)return 0
    var s=SCALE[q.game]
    if(q.elo>=2200)return 0
    cap=Math.round(300*Math.pow(2,(q.elo-400)/s[1]))
    return s[0]*Math.pow(Math.max(0,1-(q.elo-400)/s[2]),s[3])
  }
  // Uncertainty in points, rating per doubled search, rating without uncertainty, curve. Tuned with matches between levels.
  var SCALE={chess:[260,240,1800,1.2],draughts:[120,150,1500,1.5]}
  // Scores every legal move with a shared depth, then picks the best one after adding the uncertainty.
  function hesitant(count,spread,depth,score){
    var kept=null,reached=0
    for(var d=1;d<=depth&&!stop;d++){
      var row=[]
      for(var i=0;i<count&&!stop;i++)row.push(Math.max(-1500,Math.min(1500,score(i,d))))
      if(stop&&kept)break
      if(stop)row.pop()
      kept=row
      reached=d
    }
    var best=0,top=-1e9
    kept.forEach(function(v,i){
      v+=spread*(Math.random()+Math.random()+Math.random()+Math.random()-2)*1.73
      if(v>top){top=v;best=i}
    })
    return {index:best,depth:reached,score:Math.round(kept[best]||0)}
  }
  var seed=20261225
  function random(){
    // xorshift, 32 bits
    seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
    return seed|0
  }
  function table(bits){
    var n=1<<bits
    return {mask:n-1,key:new Int32Array(n),move:new Int32Array(n),score:new Int16Array(n),depth:new Int8Array(n),flag:new Int8Array(n)}
  }
  function wipe(t){for(var i=0;i<=t.mask;i++)t.flag[i]=0}

  // ---- Chess: 0x88 board, row 0 is the eighth rank, white pieces are positive ----
  var chess=(function(){
    var B=new Int8Array(128),side=1,castle=0,ep=-1,half=0,kings=[0,0],mid=0,end=0,phase=0,lo=0,hi=0
    var undo=[],keys=[],tt=null,killers=[],history=new Int32Array(13*128)
    var STEPS=[null,null,[-33,-31,-18,-14,14,18,31,33],[-17,-15,15,17],[-16,-1,1,16],[-17,-16,-15,-1,1,15,16,17],[-17,-16,-15,-1,1,15,16,17]]
    var MID=[0,88,325,338,490,985,0],END=[0,112,300,318,535,960,0],WEIGHT=[0,0,1,1,2,4,0],VALUE=[0,100,320,330,500,950,20000]
    var PM=[],PE=[],Z1=new Int32Array(13*128),Z2=new Int32Array(13*128),ZC=[],ZE=[],ZS=[random(),random()],i,p,q
    for(i=0;i<13*128;i++){Z1[i]=random();Z2[i]=random()}
    for(i=0;i<16;i++)ZC.push([random(),random()])
    for(i=0;i<8;i++)ZE.push([random(),random()])
    // Piece placement is computed from distance to the centre and advancement.
    for(p=0;p<7;p++){
      PM[p]=new Int16Array(128)
      PE[p]=new Int16Array(128)
      for(q=0;q<128;q++)if(!(q&136)){
        var r=q>>4,f=q&7,up=6-r,cf=Math.abs(f-3.5),cr=Math.abs(r-3.5),centre=7-cf-cr,m=0,e=0
        if(p==1){m=up*4+(cf<1?up*7:0)+(cf<2&&up>1?6:0)-(up==0&&cf<1?14:0);e=up*up*4}
        if(p==2){m=centre*9-34-(r==7?12:0);e=centre*7-22}
        if(p==3){m=centre*5-14-(r==7?10:0);e=centre*4-10}
        if(p==4){m=(r==1?22:0)+(cf<1?9:0);e=r<3?10:0}
        if(p==5){m=centre*2-6;e=centre*6-16}
        if(p==6){m=(r==7?(cf>1.6?30:cf<1?-8:4):-26-up*14)-(cf<1?10:0);e=centre*11-38}
        PM[p][q]=m+MID[p]
        PE[p][q]=e+END[p]
      }
    }
    function put(sq,piece){
      var white=piece>0,kind=white?piece:-piece,at=white?sq:sq^112,k=(piece+6)*128+sq
      B[sq]=piece
      mid+=white?PM[kind][at]:-PM[kind][at]
      end+=white?PE[kind][at]:-PE[kind][at]
      phase+=WEIGHT[kind]
      lo^=Z1[k];hi^=Z2[k]
      if(kind==6)kings[white?0:1]=sq
    }
    function take(sq){
      var piece=B[sq],white=piece>0,kind=white?piece:-piece,at=white?sq:sq^112,k=(piece+6)*128+sq
      B[sq]=0
      mid-=white?PM[kind][at]:-PM[kind][at]
      end-=white?PE[kind][at]:-PE[kind][at]
      phase-=WEIGHT[kind]
      lo^=Z1[k];hi^=Z2[k]
    }
    function load(z){
      for(var i=0;i<128;i++)B[i]=0
      mid=end=phase=lo=hi=0
      for(i=0;i<64;i++)if(z.a[i])put((i>>3)*16+(i&7),z.a[i])
      side=z.turn;castle=z.castle;half=z.half||0
      ep=z.ep<0?-1:(z.ep>>3)*16+(z.ep&7)
      if(ep>=0&&!epPossible())ep=-1
      lo^=ZC[castle][0];hi^=ZC[castle][1]
      if(ep>=0){lo^=ZE[ep&7][0];hi^=ZE[ep&7][1]}
      if(side<0){lo^=ZS[0];hi^=ZS[1]}
    }
    // The target counts only if a pawn stands ready to take, so repeated positions share a key.
    function epPossible(){
      var a=ep+side*16-1,b=a+2
      return !(a&136)&&B[a]==side||!(b&136)&&B[b]==side
    }
    function attacked(sq,by){
      var i,d,t,p
      d=by>0?16:-16
      if(!(sq+d-1&136)&&B[sq+d-1]==by||!(sq+d+1&136)&&B[sq+d+1]==by)return true
      for(i=0;i<8;i++){
        t=sq+STEPS[2][i];if(!(t&136)&&B[t]==2*by)return true
        t=sq+STEPS[6][i];if(!(t&136)&&B[t]==6*by)return true
      }
      for(i=0;i<8;i++){
        d=STEPS[5][i];t=sq+d
        while(!(t&136)){
          p=B[t]*by
          if(p){if(p==5||p==(d==1||d==-1||d==16||d==-16?4:3))return true;break}
          t+=d
        }
      }
      return false
    }
    // Move: from | to<<7 | promotion<<14 | special<<17 (1 en passant, 2 castling, 3 double step)
    function generate(list,noisy){
      var from,p,i,t,d,steps
      function pawn(t,special){
        var last=side>0?t<16:t>=112
        if(last){for(var k=5;k>1;k--)if(!noisy||k==5)list.push(from|t<<7|k<<14)}
        else list.push(from|t<<7|special<<17)
      }
      for(from=0;from<120;from++){
        if(from&136){from+=7;continue}
        p=B[from]*side
        if(p<=0)continue
        if(p==1){
          d=side>0?-16:16
          t=from+d
          if(!B[t]&&(!noisy||(side>0?t<16:t>=112))){
            pawn(t,0)
            if(!noisy&&(side>0?from>>4==6:from>>4==1)&&!B[t+d])list.push(from|(t+d)<<7|3<<17)
          }
          for(i=-1;i<2;i+=2){
            t=from+d+i
            if(t&136)continue
            if(B[t]*side<0)pawn(t,0)
            else if(t==ep)list.push(from|t<<7|1<<17)
          }
          continue
        }
        steps=STEPS[p]
        for(i=0;i<steps.length;i++){
          t=from+steps[i]
          while(!(t&136)){
            if(B[t]){if(B[t]*side<0)list.push(from|t<<7);break}
            if(!noisy)list.push(from|t<<7)
            if(p==2||p==6)break
            t+=steps[i]
          }
        }
        if(p==6&&!noisy){
          var bits=side>0?castle>>2:castle&3
          if(bits&&!attacked(from,-side)){
            if(bits&2&&!B[from+1]&&!B[from+2]&&!attacked(from+1,-side))list.push(from|(from+2)<<7|2<<17)
            if(bits&1&&!B[from-1]&&!B[from-2]&&!B[from-3]&&!attacked(from-1,-side))list.push(from|(from-2)<<7|2<<17)
          }
        }
      }
      return list
    }
    var KEEP=new Int8Array(128)
    for(i=0;i<128;i++)KEEP[i]=15
    KEEP[0]=14;KEEP[7]=13;KEEP[4]=12;KEEP[112]=11;KEEP[119]=7;KEEP[116]=3
    // Plays the move; returns false and restores the position if it leaves the king in check.
    function make(m){
      var from=m&127,to=m>>7&127,promo=m>>14&7,special=m>>17,piece=B[from],caught=B[to],at=to
      undo.push(castle,ep,half,lo,hi,0,m)
      keys.push(lo,hi)
      if(special==1){at=to+side*16;caught=B[at]}
      undo[undo.length-2]=caught
      if(caught)take(at)
      take(from)
      put(to,promo?promo*side:piece)
      if(special==2){
        if(to>from){take(from+3);put(from+1,4*side)}
        else{take(from-4);put(from-1,4*side)}
      }
      lo^=ZC[castle][0];hi^=ZC[castle][1]
      castle&=KEEP[from]&KEEP[to]
      lo^=ZC[castle][0];hi^=ZC[castle][1]
      if(ep>=0){lo^=ZE[ep&7][0];hi^=ZE[ep&7][1]}
      ep=-1
      half=caught||piece==side?0:half+1
      side=-side
      lo^=ZS[0];hi^=ZS[1]
      if(special==3){
        ep=(from+to)/2
        if(epPossible()){lo^=ZE[ep&7][0];hi^=ZE[ep&7][1]}else ep=-1
      }
      if(attacked(kings[side>0?1:0],side)){unmake();return false}
      return true
    }
    function unmake(){
      var m=undo.pop(),caught=undo.pop(),h2=undo.pop(),h1=undo.pop()
      half=undo.pop();ep=undo.pop();castle=undo.pop()
      keys.length-=2
      side=-side
      var from=m&127,to=m>>7&127,promo=m>>14&7,special=m>>17,piece=B[to]
      if(special==2){
        if(to>from){take(from+1);put(from+3,4*side)}
        else{take(from-1);put(from-4,4*side)}
      }
      take(to)
      put(from,promo?side:piece)
      if(caught)put(special==1?to+side*16:to,caught)
      lo=h1;hi=h2
    }
    var files=new Int8Array(20)
    function evaluate(){
      var sq,p,i,t,score,bw=0,bb=0,mobile=0,bonus=0,late=0
      for(i=0;i<20;i++)files[i]=0
      for(sq=0;sq<120;sq++){
        if(sq&136){sq+=7;continue}
        p=B[sq]
        if(p==1)files[(sq&7)+1]++
        else if(p==-1)files[(sq&7)+11]++
      }
      for(sq=0;sq<120;sq++){
        if(sq&136){sq+=7;continue}
        p=B[sq]
        if(!p)continue
        var s=p>0?1:-1,k=p*s,f=(sq&7)+1,own=s>0?0:10,other=10-own
        if(k==1){
          if(files[own+f]>1)bonus-=s*9
          if(!files[own+f-1]&&!files[own+f+1])bonus-=s*12
          if(!files[other+f]&&!files[other+f-1]&&!files[other+f+1]){
            var gone=s>0?6-(sq>>4):(sq>>4)-1
            bonus+=s*gone*4
            late+=s*gone*gone*5
          }
        }else if(k==3||k==4){
          if(k==3){if(s>0)bw++;else bb++}
          else if(!files[own+f])bonus+=s*(files[other+f]?9:17)
          for(i=0;i<4;i++){
            t=sq+STEPS[k][i]
            while(!(t&136)){mobile+=s;if(B[t])break;t+=STEPS[k][i]}
          }
        }else if(k==2){
          for(i=0;i<8;i++){t=sq+STEPS[2][i];if(!(t&136)&&B[t]*s<=0)mobile+=s}
        }else if(k==6&&phase>9){
          // Own pawns in front of the king.
          for(i=-1;i<2;i++){t=sq-s*16+i;if(!(t&136)&&B[t]==s)bonus+=s*9}
          if(!files[own+f])bonus-=s*18
        }
      }
      if(bw>1)bonus+=32
      if(bb>1)bonus-=32
      i=Math.min(24,phase)
      score=((mid+bonus)*i+(end+bonus+late)*(24-i))/24+mobile*3.2
      return Math.round(score*side)+8
    }
    function order(list,best,ply){
      var marks=[],i,m,to,caught
      for(i=0;i<list.length;i++){
        m=list[i];to=m>>7&127;caught=B[to]
        marks.push(m==best?1e9:caught||m>>14&7||m>>17==1?1e7+(caught?VALUE[Math.abs(caught)]*16:900)+(m>>14&7)*3000-Math.abs(B[m&127]):
          m==killers[ply*2]?9e6:m==killers[ply*2+1]?8e6:history[(B[m&127]+6)*128+to])
      }
      return marks
    }
    function pick(list,marks,i){
      var best=i
      for(var j=i+1;j<list.length;j++)if(marks[j]>marks[best])best=j
      var m=list[best],k=marks[best]
      list[best]=list[i];marks[best]=marks[i]
      list[i]=m;marks[i]=k
      return m
    }
    function quiet(alpha,beta,ply){
      clock()
      if(stop)return 0
      var checked=ply<40&&attacked(kings[side>0?0:1],-side),stand=0
      if(!checked){
        stand=evaluate()
        if(stand>=beta)return stand
        if(stand>alpha)alpha=stand
      }
      var list=generate([],!checked),marks=order(list,0,0),best=checked?-30000+ply:stand
      for(var i=0;i<list.length;i++){
        var m=pick(list,marks,i)
        if(!checked&&!(m>>14&7)&&stand+VALUE[Math.abs(B[m>>7&127])]+160<alpha)continue
        if(!make(m))continue
        var v=-quiet(-beta,-alpha,ply+1)
        unmake()
        if(stop)return 0
        if(v>best)best=v
        if(v>alpha)alpha=v
        if(alpha>=beta)break
      }
      return best
    }
    function repeated(){
      for(var i=keys.length-4,n=0;i>=0&&n<half;i-=4,n+=2)if(keys[i]==lo&&keys[i+1]==hi)return true
      return false
    }
    function bare(){
      // Neither side can mate with at most one minor piece on the board.
      if(phase>1)return false
      for(var i=0;i<120;i++){if(i&136){i+=7;continue}var p=Math.abs(B[i]);if(p==1||p>3&&p<6)return false}
      return true
    }
    var rootMove=0
    function search(depth,alpha,beta,ply,canNull){
      if(ply&&(half>=100||repeated()||bare()))return 0
      var checked=attacked(kings[side>0?0:1],-side)
      if(checked)depth++
      if(depth<=0||ply>60)return quiet(alpha,beta,ply)
      clock()
      if(stop)return 0
      var slot=lo&tt.mask,best=0,old=alpha,pv=beta-alpha>1
      if(tt.flag[slot]&&tt.key[slot]==hi){
        best=tt.move[slot]
        if(ply&&!pv&&tt.depth[slot]>=depth){
          var known=tt.score[slot],flag=tt.flag[slot]
          if(known>29000)known-=ply
          if(known<-29000)known+=ply
          if(flag==1||flag==2&&known>=beta||flag==3&&known<=alpha)return known
        }
      }
      if(canNull&&!pv&&!checked&&depth>2&&phase>3&&evaluate()>=beta){
        // Pass the move: if that is still good enough, this line needs no closer look.
        var pep=ep,ph=half
        if(ep>=0){lo^=ZE[ep&7][0];hi^=ZE[ep&7][1]}
        ep=-1;half=0;side=-side;lo^=ZS[0];hi^=ZS[1]
        var n=-search(depth-3-(depth>6?1:0),-beta,-beta+1,ply+1,false)
        side=-side;lo^=ZS[0];hi^=ZS[1];half=ph;ep=pep
        if(ep>=0){lo^=ZE[ep&7][0];hi^=ZE[ep&7][1]}
        if(stop)return 0
        if(n>=beta)return n>29000?beta:n
      }
      var list=generate([],false),marks=order(list,best,ply),top=-31000,choice=0,count=0
      for(var i=0;i<list.length;i++){
        var m=pick(list,marks,i),calm=!B[m>>7&127]&&!(m>>14&7)&&m>>17!=1
        if(!make(m))continue
        count++
        var v
        if(count==1)v=-search(depth-1,-beta,-alpha,ply+1,true)
        else{
          var less=calm&&!checked&&depth>2&&count>3?1+(count>10&&depth>4?1:0):0
          v=-search(depth-1-less,-alpha-1,-alpha,ply+1,true)
          if(!stop&&less&&v>alpha)v=-search(depth-1,-alpha-1,-alpha,ply+1,true)
          if(!stop&&v>alpha&&v<beta)v=-search(depth-1,-beta,-alpha,ply+1,true)
        }
        unmake()
        if(stop)return 0
        if(v>top){top=v;choice=m;if(!ply)rootMove=m}
        if(v>alpha)alpha=v
        if(alpha>=beta){
          if(calm){
            if(killers[ply*2]!=m){killers[ply*2+1]=killers[ply*2];killers[ply*2]=m}
            history[(B[m&127]+6)*128+(m>>7&127)]+=depth*depth
          }
          break
        }
      }
      if(!count)return checked?-30000+ply:0
      tt.key[slot]=hi
      tt.move[slot]=choice
      tt.score[slot]=top>29000?top+ply:top<-29000?top-ply:top
      tt.depth[slot]=depth
      tt.flag[slot]=top>=beta?2:top<=old?3:1
      return top
    }
    function plain(m){
      var a=m&127,b=m>>7&127
      return [(a>>4)*8+(a&7),(b>>4)*8+(b&7),m>>14&7]
    }
    function legal(){return generate([],false).filter(function(m){if(!make(m))return false;unmake();return true})}
    function perft(d){
      if(!d)return 1
      var list=generate([],false),n=0
      for(var i=0;i<list.length;i++)if(make(list[i])){n+=perft(d-1);unmake()}
      return n
    }
    return {
      perft:function(z,d){load(z);return perft(d)},
      think:function(q){
        if(!tt)tt=table(16)
        killers=[]
        for(var i=0;i<history.length;i++)history[i]=0
        keys=[];undo=[]
        var past=[]
        ;(q.past||[]).forEach(function(z){load(z);past.push(lo,hi)})
        load(q.position)
        keys=past
        var list=legal(),best=list[0],reached=0,score=0
        if(!list.length)return null
        if(list.length==1)return {move:plain(best),depth:0,score:0}
        var spread=weaken(q)
        if(spread){
          var guess=hesitant(list.length,spread,q.depth,function(i,d){
            make(list[i])
            var v=-search(d-1,-31000,31000,1,true)
            unmake()
            return v
          })
          return {move:plain(list[guess.index]),depth:guess.depth,score:guess.score}
        }
        for(var d=1;d<=q.depth;d++){
          rootMove=0
          // A narrow window around the last score; a miss repeats the depth with the full one.
          var a=d>4?score-45:-31000,b=d>4?score+45:31000
          var v=search(d,a,b,0,false)
          if(!stop&&(v<=a||v>=b))v=search(d,-31000,31000,0,false)
          if(stop){if(!reached&&rootMove)best=rootMove;break}
          best=rootMove;score=v;reached=d
          if(Math.abs(v)>29900-d||Date.now()>deadline-(deadline-q.started)*.45)break
        }
        return {move:plain(best),depth:reached,score:score}
      }
    }
  })()

  // ---- Draughts. Rules: size 8 or 10, long (flying) kings, most (the longest capture is obligatory) ----
  var draughts=(function(){
    var a,N,rules,rays,rows,side=1,tt=null,Z=null,path=[],R=[[-1,-1],[1,-1],[-1,1],[1,1]]
    var cache={}
    function setup(q){
      rules=q
      N=q.size
      if(!cache[N]){
        rays=[]
        for(var i=0;i<N*N;i++)rays.push(R.map(function(d){
          var out=[],x=i%N+d[0],y=Math.floor(i/N)+d[1]
          while(x>=0&&y>=0&&x<N&&y<N){out.push(y*N+x);x+=d[0];y+=d[1]}
          return out
        }))
        cache[N]=rays
      }
      rays=cache[N]
    }
    function captures(side){
      var out=[],most=0
      function follow(at,king,way,caught){
        var found=false
        for(var d=0;d<4;d++){
          var ray=rays[at][d],k=0
          if(king&&rules.long)while(k<ray.length&&!a[ray[k]])k++
          if(k+1>=ray.length||a[ray[k]]*side>=0||caught.indexOf(ray[k])>=0)continue
          var victim=ray[k]
          for(k++;k<ray.length&&!a[ray[k]];k++){
            found=true
            follow(ray[k],king,way.concat(ray[k]),caught.concat(victim))
            if(!king||!rules.long)break
          }
        }
        if(!found&&caught.length){
          if(rules.most&&caught.length<most)return
          if(rules.most&&caught.length>most){most=caught.length;out=[]}
          out.push({p:way,c:caught})
        }
      }
      for(var i=0;i<N*N;i++){
        var v=a[i]
        if(v*side<=0)continue
        // The moving piece leaves its square; captured ones stay until the end and block the way.
        a[i]=0
        follow(i,v*side==2,[i],[])
        a[i]=v
      }
      return out
    }
    function moves(side){
      var out=captures(side)
      if(out.length)return out
      for(var i=0;i<N*N;i++){
        var v=a[i]*side
        if(v<=0)continue
        for(var d=0;d<4;d++){
          if(v==1&&R[d][1]!=-side)continue
          var ray=rays[i][d]
          for(var k=0;k<ray.length&&!a[ray[k]];k++){
            out.push({p:[i,ray[k]],c:[]})
            if(v==1||!rules.long)break
          }
        }
      }
      return out
    }
    function crowned(v,to){return v==1&&to<N?2:v==-1&&to>=N*N-N?-2:v}
    function play(m){
      var from=m.p[0],to=m.p[m.p.length-1],v=a[from],old=[v]
      a[from]=0
      for(var i=0;i<m.c.length;i++){old.push(a[m.c[i]]);a[m.c[i]]=0}
      a[to]=crowned(v,to)
      return old
    }
    function back(m,old){
      a[m.p[m.p.length-1]]=0
      a[m.p[0]]=old[0]
      for(var i=0;i<m.c.length;i++)a[m.c[i]]=old[i+1]
    }
    function key(){
      var h=side>0?0:Z[499],g=side>0?0:Z[999]
      for(var i=0;i<N*N;i++)if(a[i]){var k=i*4+(a[i]>0?a[i]-1:1-a[i]);h^=Z[k];g^=Z[500+k]}
      return [h,g]
    }
    function evaluate(){
      var men=0,kings=0,place=0,total=0
      for(var i=0;i<N*N;i++){
        var v=a[i]
        if(!v)continue
        total++
        var s=v>0?1:-1,y=Math.floor(i/N),x=i%N,up=v>0?N-1-y:y
        if(v==s){
          men+=s
          place+=s*(up*3+(up==0?9:0)-(x==0||x==N-1?3:0)+(x>1&&x<N-2?2:0))
          // A man with a friend behind it is hard to capture.
          if(y+s>=0&&y+s<N&&(x>0&&a[i+s*N-1]*s>0||x<N-1&&a[i+s*N+1]*s>0))place+=s*3
        }else{
          kings+=s
          place+=s*(rules.long&&(x==N-1-y)?12:0)
        }
      }
      var value=men*100+kings*(rules.long?310:165)+place
      // With an advantage, exchanges are welcome.
      value+=(men+kings*2.5)*Math.max(0,24-total)*1.5
      return Math.round(value*side)
    }
    var rootIndex=0
    function search(depth,alpha,beta,ply){
      clock()
      if(stop)return 0
      var k=key(),i
      if(ply)for(i=path.length-2;i>=0;i-=2)if(path[i]==k[0]&&path[i+1]==k[1])return 0
      var list=moves(side)
      if(!list.length)return -30000+ply
      if(depth<=0&&!list[0].c.length||ply>70)return evaluate()
      if(list.length==1&&ply)depth++
      var slot=k[0]&tt.mask,hint=-1,old=alpha,top=-31000,choice=0
      if(tt.flag[slot]&&tt.key[slot]==k[1]){
        hint=tt.move[slot]
        if(ply&&tt.depth[slot]>=depth){
          var known=tt.score[slot],flag=tt.flag[slot]
          if(known>29000)known-=ply
          if(known<-29000)known+=ply
          if(flag==1||flag==2&&known>=beta||flag==3&&known<=alpha)return known
        }
      }
      path.push(k[0],k[1])
      for(i=-1;i<list.length;i++){
        // Remembered best move first, then the rest in order.
        var n=i<0?hint:i
        if(n<0||n>=list.length||i==hint&&i>=0)continue
        var m=list[n],kept=play(m),v
        side=-side
        if(top==-31000)v=-search(depth-1,-beta,-alpha,ply+1)
        else{
          v=-search(depth-1,-alpha-1,-alpha,ply+1)
          if(!stop&&v>alpha&&v<beta)v=-search(depth-1,-beta,-alpha,ply+1)
        }
        side=-side
        back(m,kept)
        if(stop)break
        if(v>top){top=v;choice=n;if(!ply)rootIndex=n}
        if(v>alpha)alpha=v
        if(alpha>=beta)break
      }
      path.length-=2
      if(stop)return 0
      tt.key[slot]=k[1]
      tt.move[slot]=choice
      tt.score[slot]=top>29000?top+ply:top<-29000?top-ply:top
      tt.depth[slot]=Math.min(100,depth)
      tt.flag[slot]=top>=beta?2:top<=old?3:1
      return top
    }
    function perft(d){
      if(!d)return 1
      var list=moves(side),n=0
      for(var i=0;i<list.length;i++){
        var kept=play(list[i])
        side=-side
        n+=perft(d-1)
        side=-side
        back(list[i],kept)
      }
      return n
    }
    return {
      moves:function(q,s,r){setup(r);a=q.slice();return moves(s)},
      play:function(q,m,r){setup(r);a=q.slice();play(m);return a},
      perft:function(q,s,r,d){setup(r);a=q.slice();side=s;return perft(d)},
      think:function(q){
        if(!tt)tt=table(16)
        if(!Z){Z=[];for(var i=0;i<1000;i++)Z.push(random())}
        // Rules and board size change the meaning of a key.
        wipe(tt)
        setup(q.rules)
        path=[]
        ;(q.past||[]).forEach(function(z){a=z[0].slice();side=z[1];var k=key();path.push(k[0],k[1])})
        a=q.position.slice()
        side=q.side
        var list=moves(side),best=0,reached=0,score=0
        if(!list.length)return null
        if(list.length==1)return {move:list[0],depth:0,score:0}
        var spread=weaken(q)
        if(spread){
          var guess=hesitant(list.length,spread,q.depth,function(i,d){
            var kept=play(list[i])
            side=-side
            var v=-search(d-1,-31000,31000,1)
            side=-side
            back(list[i],kept)
            return v
          })
          return {move:list[guess.index],depth:guess.depth,score:guess.score}
        }
        for(var d=1;d<=q.depth;d++){
          rootIndex=0
          var v=search(d,-31000,31000,0)
          if(stop){if(!reached)best=rootIndex;break}
          best=rootIndex;score=v;reached=d
          if(Math.abs(v)>29000||Date.now()>deadline-(deadline-q.started)*.45)break
        }
        return {move:list[best],depth:reached,score:score}
      }
    }
  })()
  return {
    chess:chess,
    draughts:draughts,
    think:function(q){
      stop=false
      nodes=0
      q.started=Date.now()
      deadline=q.started+q.ms
      var answer=(q.game=='chess'?chess:draughts).think(q)
      if(answer){answer.nodes=nodes;answer.time=Math.max(1,Date.now()-q.started)}
      return answer
    }
  }
}

var localEngine=orbitaEngine()
var engineWorker=null,engineBroken=false,engineTicket=0,engineBusy=false,engineSpeed=0
function startEngineWorker(){
  if(engineWorker||engineBroken)return
  try{
    var code='var engine=('+orbitaEngine+')();onmessage=function(e){var a=engine.think(e.data);postMessage({ticket:e.data.ticket,answer:a})}'
    engineWorker=new Worker((window.URL||window.webkitURL).createObjectURL(new Blob([code],{type:'application/javascript'})))
  }catch(ignore){engineBroken=true}
}
function stopEngine(){
  engineTicket++
  if(typeof cancelStockfish=='function')cancelStockfish()
  if(engineBusy&&engineWorker){engineWorker.terminate();engineWorker=null}
  engineBusy=false
}
// Asks for a move without blocking the screen. Slow devices get less time instead of long waits.
function askEngine(question,done){
  stopEngine()
  startEngineWorker()
  var ticket=engineTicket,timer
  if(engineSpeed&&engineSpeed<12)question.ms=Math.min(question.ms,question.ms>4000?2400:1100)
  function finish(answer){
    if(ticket!=engineTicket)return
    clearTimeout(timer)
    engineTicket++
    engineBusy=false
    if(answer&&answer.time>60)engineSpeed=answer.nodes/answer.time
    done(answer)
  }
  function here(){
    if(ticket!=engineTicket)return
    engineBroken=true
    if(engineWorker){engineWorker.terminate();engineWorker=null}
    question.ms=Math.min(question.ms,220)
    finish(localEngine.think(question))
  }
  if(!engineWorker)return setTimeout(here,30)
  engineBusy=true
  engineWorker.onmessage=function(e){if(e.data.ticket==ticket)finish(e.data.answer)}
  engineWorker.onerror=function(e){if(e.preventDefault)e.preventDefault();here()}
  // A worker that never answers must not hang the game.
  timer=setTimeout(here,question.ms+6000)
  question.ticket=ticket
  try{engineWorker.postMessage(question)}catch(ignore){here()}
}
// Three strengths: a shallow look with occasional slips, a short search, and the full engine.
function engineLimits(level,game){
  if(level==3)return {depth:40,ms:2200,elo:eloOf(game)}
  return [{depth:1,ms:200},{depth:4,ms:600},{depth:40,ms:2200},null,{depth:60,ms:5000,master:true}][level]
}
function engineNote(answer){return answer&&answer.depth?(answer.stockfish?'Stockfish • ':'')+'Głębokość '+answer.depth:''}
