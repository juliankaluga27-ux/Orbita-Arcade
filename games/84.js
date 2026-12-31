games[84]=function(o,k){
  var b=board(8,8,79,196,103),endless=isEndless()||!!daily,theme=F(D/puzzlePages),list=chessPuzzles[theme],used=[],z,line,at,legal,sel=-1,tip=[],last=null,delay=0,promo=null,wrong=0,shown=0,free=false,solved=0,number
  o.score=0
  o.lives=3
  function index(s){return (8-Number(s[1]))*8+s.charCodeAt(0)-97}
  function same(m,s){return m[0]==index(s)&&m[1]==index(s.slice(2))&&(m[2]||0)==(s[4]?' pnbrq'.indexOf(s[4]):0)}
  function open(n){
    var q=list[n].split(' '),a=[]
    number=n
    q[0].split('').forEach(function(p){
      if(p=='/')return
      if(+p){for(var i=0;i<+p;i++)a.push(0);return}
      var v=' pnbrqk'.indexOf(p.toLowerCase())
      a.push(p==p.toLowerCase()?-v:v)
    })
    z={a:a,turn:1,castle:0,ep:-1,half:0}
    line=q.slice(1)
    at=0
    free=false
    legal=chessMoves(z)
    sel=-1;tip=[];last=null;promo=null;shown=0
  }
  function another(){
    if(endless&&!daily){
      // Mates in one first, then harder themes of the chosen kind and above.
      theme=M.min(3,F(D/puzzlePages)+F(solved/6))
      list=chessPuzzles[theme]
    }
    var left=seq(list.length,function(i){return i}).filter(function(i){return used.indexOf(theme*1000+i)<0})
    if(!left.length){used=[];left=seq(list.length,function(i){return i})}
    var n=left[rand(left.length)]
    used.push(theme*1000+n)
    open(n)
  }
  if(endless)another();else open(D%puzzlePages*10+L)
  function mated(p){return checked(p)&&!chessMoves(p).length}
  // Is there a mate in one move against every reply?
  function mateNext(p){
    var replies=chessMoves(p)
    return replies.length>0&&replies.every(function(r){var q=chessNext(p,r);return chessMoves(q).some(function(m){return mated(chessNext(q,m))})})
  }
  function right(m,next){
    if(mated(next))return true
    if(!free&&same(m,line[at]))return true
    if(theme==2)return false
    var rest=(line.length-1-at)/2
    if(rest==1&&mateNext(next)){free=true;return true}
    return false
  }
  o.play=function(m){
    if(delay||mode!='play')return false
    var next=chessNext(z,m)
    promo=null
    sel=-1
    if(!right(m,next)){
      wrong++
      sound('lose')
      if(endless&&!daily){
        if(!--o.lives)return end(false),false
        say('To nie ten ruch. Zostało żyć: '+o.lives)
      }else say(theme==2?'Jest lepszy ruch. Szukaj dalej.':'Ten ruch nie prowadzi do mata na czas. Szukaj dalej.')
      return false
    }
    z=next
    last=m
    tip=[]
    shown=0
    at++
    legal=[]
    sound('point')
    if(mated(z)||at>=line.length){solved++;delay=-34;burst(b.x(m[1]),b.y(m[1]))}
    else delay=18
    return true
  }
  o.probe=function(){return {z:z,line:line,at:at,free:free,busy:!!delay,number:number,theme:theme}}
  o.keep=function(){return delay?null:{number:number,theme:theme,at:at,a:z.a,used:used,wrong:wrong,solved:solved,score:o.score,lives:o.lives,free:free}}
  o.restore=function(q){
    theme=q.theme;list=chessPuzzles[theme]
    open(q.number)
    z.a=q.a;at=q.at;used=q.used;wrong=q.wrong;solved=q.solved;o.score=q.score;o.lives=q.lives;free=q.free
    legal=chessMoves(z)
  }
  o.step=function(){
    if(delay>0&&!--delay){
      var replies=chessMoves(z),m=replies.filter(function(r){return !free&&same(r,line[at])})[0]||replies[0]
      last=m
      z=chessNext(z,m)
      at++
      legal=chessMoves(z)
      dirty=true
      sound('tap')
    }
    if(delay<0&&!++delay){
      dirty=true
      if(endless&&!daily){o.score++;another();return}
      o.penalty=M.min(2,wrong)
      o.result=theme==2?'Przewaga zdobyta!':'Mat!'
      end(true)
    }
  }
  o.hint=function(){
    if(delay)return
    var m=legal.filter(function(q){return !free&&same(q,line[at])||mated(chessNext(z,q))})[0]
    if(!m)return
    // First the piece, then the square.
    shown++
    tip=shown>1?[m[0],m[1]]:[m[0]]
    sel=m[0]
  }
  o.input=function(t,x,y){
    if(t||delay||promo)return
    var i=b.at(x,y)
    if(i<0)return
    var m=legal.filter(function(q){return q[0]==sel&&q[1]==i})
    if(m.length>1){promo=m;return}
    if(m.length)return o.play(m[0])
    sel=z.a[i]>0?i:-1
  }
  o.draw=function(){
    o.info=endless&&!daily?'Rozwiązane '+o.score+'    Życia '+o.lives:puzzleThemes[theme]
    b.base()
    z.a.forEach(function(p,i){
      var x=b.x(i),y=b.y(i),light=(i+F(i/8))%2==0
      box(x-39.5,y-39.5,79,79,i==sel?gold:tip.indexOf(i)>=0?mint:last&&(last[0]==i||last[1]==i)?light?'#e3cf7c':'#b89a4a':light?'#f0dbb7':'#aa805d')
      if(p)drawChessFigure(p,x,y)
      if(i>=56)txt('abcdefgh'[i-56],x+30,y+30,12,navy)
      if(i%8==0)txt(8-F(i/8),x-30,y-29,12,navy)
    })
    legal.forEach(function(m){if(m[0]==sel)dot(b.x(m[1]),b.y(m[1])+(z.a[m[1]]?26:0),tip[1]==m[1]?13:9,tip[1]==m[1]?red:'#198276')})
    if(delay<0)box(362,384,300,70,'rgba(8,16,36,.92)',18,gold),txt('Dobrze!',512,420,34,mint)
    if(quiet()&&!delay&&!promo&&!free)[0,2].forEach(function(k){var i=index(line[at].slice(k));whisper(b.x(i)+33,b.y(i)-33)})
    if(promo)promo.forEach(function(m,i){btn(838,178+i*70,172,54,['','','Skoczek','Goniec','Wieża','Hetman'][m[2]],function(){o.play(m)})})
  }
}
// Made by puzzle-generator.js. Each line: the position, white to move, and the solution with the best replies.
var chessPuzzles=[
 ['3n4/1p1b4/4P3/8/4Q3/2k1bR2/8/2K5 f3e3',
  '8/1pR4R/r4k2/4p2p/2n1P2P/8/1p2K3/3r4 h7h6',
  '3n3B/3n2p1/2p5/8/4P3/2K5/kB6/7R h1a1',
  '5R2/3N2R1/8/7k/8/1p6/6pr/K7 f8h8',
  '1Q1r1k2/5pp1/pp6/P7/1q6/5N1P/2PN3P/3K4 b8d8',
  '2k5/pp1bpn2/8/Q2N4/2P1P1p1/3PK3/6r1/8 a5c7',
  '2B5/1n4r1/1p1p4/1P2k2p/P7/2PK2PP/8/5R2 f1f5',
  '2k5/8/1Q2K3/8/8/7p/2b3P1/2R5 c1c2',
  '8/p7/2Q2p2/k7/5BKn/5p2/8/8 f4d2',
  '8/6Rb/8/5n2/2r4p/p1PK1k2/3P4/6Q1 g1f1',
  '8/5Q1K/1pPk4/5R2/8/8/1P1n1r2/8 f7d7',
  '8/4R3/2kp1p2/pp1N1PPr/1P2P3/P2P2q1/1KP5/8 e7c7',
  '8/5K2/8/1k6/1P1r4/2Q3b1/R7/8 c3c5',
  '5K2/1Q6/6k1/4R3/8/3P3r/3p1b2/8 b7g7',
  '2Q1r1kr/p4ppp/5Bb1/8/8/3r3P/P4PK1/8 c8e8',
  'N1kb2nr/pp3pp1/8/B1p3Pp/2P1p2P/5p2/PP3P2/3RK2R d1d8',
  '1n1k4/2b1n2r/2pqBQ1p/p4p2/N4P2/1P4P1/P2P4/3K4 f6f8',
  '5R2/p6k/q3b3/2B1PN2/2p2PQ1/P6r/3p4/6K1 g4g7',
  '4kr2/2Q5/3p4/2p1nPqp/PpP5/1P1P2b1/4R1B1/6KR g2c6',
  'rnbqkbnr/1pppp2p/p4p2/6p1/8/3KP3/PPPP1PPP/RNBQ1BNR d1h5',
  'rnbqkb1r/1pppp2p/p7/5pP1/4n3/2N1P3/PPPP2PP/R1BQKBNR d1h5',
  '3qkb1r/3pnp1p/bn6/rN1P4/8/8/1PPBQNPP/4KB1R b5d6',
  'r1bk3r/4ppb1/1n4pp/BB1pP3/R7/5NPP/1PP2P2/4K2R a5b6',
  'r1bqkb1r/1ppp3n/4n1pp/4PpBQ/P3P2P/2p5/2P2PP1/R3KBNR h5g6',
  'r1br4/1p2k1bp/n1pp4/7B/P1Q1pp2/BPN5/2PP3P/R2KN1q1 c4f7',
  'rnbqkbnr/ppppp3/6pp/5p1Q/4P3/7P/PPPP1PP1/RNB1KBNR h5g6',
  'rnbq2nr/2pp1Qp1/ppk4p/4P3/2BP4/2P5/P1K2PPP/RN5R f7d5',
  'rnbqkbnr/ppppp2p/8/5p2/1P2P3/6p1/PBPP1PPP/RN1QKBNR d1h5',
  'rnbqk1nr/1p3p1p/2pp3b/p3p1NQ/P3PP2/8/1PPP1KPP/RNB2B1R h5f7',
  'r1bq1k1r/p2pb3/n1p2nQp/4N3/3P4/8/PP2PP1P/R1B1KBR1 g6f7',
  '8/5k1K/5n2/5R2/4R1N1/8/1ppPp3/8 f5f6',
  '2Q5/6B1/p2B4/8/2bR4/4p2p/K1k3P1/8 c8c4',
  '2r1k3/pb1p4/p4Q2/3P1P2/P7/5K2/1P2q1PP/4R1R1 e1e2',
  '1R1r2k1/6p1/6K1/7P/p1P4P/4bp2/8/8 b8d8',
  '4n3/B7/p7/k1bR4/1NP5/K7/p5P1/8 d5c5',
  '8/6r1/7p/8/p4KP1/4PpB1/7Q/5k2 h2f2',
  '8/6p1/7P/7P/2p2P2/5KQ1/p2N2r1/6k1 g3g2',
  '1k1K4/1b6/1Q1P4/8/8/1p1n4/7p/7B b6b7',
  '8/5K2/8/7Q/1b3kP1/4r1p1/1P3P2/8 h5f5',
  '8/7R/1Rr2k2/4p2p/4P2P/6r1/1p2K3/8 b6c6',
  '2K1k3/4p1Q1/5B2/r7/5p2/6P1/5P2/4r3 g7g8',
  '4k3/6Q1/7K/6B1/8/3b4/b6p/n7 g7e7',
  'n7/K7/8/5p2/k1P5/2R5/2p5/1Q6 b1b5',
  '4k3/r1p3Q1/1R3p1P/1K6/1p6/8/3p4/8 b6b8',
  '5bk1/2B3B1/2pp1K2/8/3P4/1p6/7R/8 h2h8',
  '8/8/8/4b3/8/7k/Bn3Q2/2K5 a2e6',
  '4nR2/6Pk/8/8/7N/2BP4/2r5/6K1 f8h8',
  'r7/7p/pRb4k/4ppR1/3p3P/3p4/P2K4/8 b6c6',
  '8/7p/8/4R2p/8/1NR1bK2/8/4k3 c3c1',
  '8/2K1B3/k1N5/8/1R6/7p/4p3/8 b4b6',
  '7Q/r2p2Rp/2n1pk2/2P1p3/8/P3PP2/3q4/1b3K2 h8f8',
  '2R1Q3/5rk1/p5pp/1pP1p3/1P2P3/5PqP/3b4/1K6 e8h8',
  '8/KR3n2/8/8/k7/6r1/1Q3p2/3r4 b2b4',
  '8/3pb3/1n5p/2k5/3NP2P/1QP5/2K3b1/8 b3b4',
  '7k/3KR3/1R6/7r/6pp/6P1/8/8 b6b8',
  '3r4/6p1/1p6/8/2P1N3/K1P3Q1/8/5k2 g3f2',
  '8/3k1p2/1P1N1Q2/2PP4/5K2/4r3/n4b2/8 c5c6',
  '2R5/5pkp/1p5N/1n2PPP1/b2r4/P7/1K5P/8 c8g8',
  'r1k5/2p3p1/5p2/B1Q1p3/PP4Pp/8/6KP/3r4 c5c7',
  '1R3B2/1R6/P1k1p1p1/2bb4/3p1p1p/7P/5K2/8 b8c8',
  '8/p4R2/8/5r2/3K4/4Q3/6p1/2r2k2 f7f5',
  '4k3/1R4K1/8/3p1P2/2n4R/4p3/7N/8 h4h8',
  '7k/8/1p3rQ1/2P1B3/8/KP1p2p1/b7/8 e5f6',
  'QQ6/8/1r6/1k2p1pP/1P4b1/2K5/8/8 b8e5',
  '3r1k1r/ppp2pp1/5B2/8/P6p/2P4P/4PP1P/3RKB1q d1d8',
  'r7/7r/4P3/1B3K2/8/2p4k/5Q2/8 b5f1',
  '8/k7/8/1Q1BP1b1/8/1K6/1b3P2/8 b5b7',
  '8/K3pp2/8/2P2p2/1p1B2P1/4p1N1/3R4/6k1 d4e3',
  '8/5p2/1R5K/p1B3p1/k1N5/3P4/3P4/8 c4b2',
  '8/2p2K2/3k4/5Pp1/2Q4p/3Nb3/8/8 c4e6',
  '8/2K5/pp4pp/P6k/5Q2/7P/4p2P/8 f4g4',
  '4k3/4nr2/3R3p/p6p/2b1PpnP/7K/1q3PP1/3R4 d6d8',
  '4k3/8/3Q1pr1/7B/8/4P3/2K1P2p/8 h5g6',
  '4Q3/1p3B1p/2pk4/P5N1/3P2P1/P3b2P/5q2/3K4 e8d8',
  '4r3/r4n1p/7k/p4Qp1/P2P2P1/1PP5/3P4/1R1K4 f5f6',
  '3n4/1p6/8/3K2p1/1P4Qn/8/P6k/6R1 g4g3',
  '4R3/8/8/bK1k3n/8/1N3R2/4p1P1/8 f3d3',
  'b1k5/4Q3/3R3p/8/8/6K1/8/8 d6d8',
  '8/1pp1K3/8/4k3/5R2/6Rr/4N3/8 g3g5',
  '6r1/K7/1pP5/8/8/6r1/4Q3/1k2nR2 f1e1',
  'Q2K4/3n1P2/1k6/1r3b2/1Q2P3/1n6/8/8 b4d6',
  '1b6/8/8/4n3/1R6/2Q5/k7/6K1 c3b2',
  '8/3p4/3R4/pk4p1/3Q4/8/8/2K5 d6b6',
  '8/1K4pR/8/5p2/4N3/2P5/6R1/2k5 h7h1',
  '5k1r/5pp1/r6p/p3R3/6PP/1R6/8/4K3 b3b8',
  'r1b1Q3/p4Pkp/p7/4pp2/5P2/NP2P3/P1PP3K/5q2 f7f8q',
  '8/8/1K2b3/4Q3/8/B7/2b5/1k6 e5b2',
  '8/3NK3/6p1/8/8/6R1/p4R2/k7 g3g1',
  '8/4pbr1/2B5/k1B5/6p1/2R5/1K5p/8 c3a3',
  'k7/1p2Q3/1R5p/4K3/8/6n1/3P2P1/8 e7b7',
  '8/8/1K1R4/1pB2P1P/8/5B2/p6p/5k2 d6d1',
  '8/5p2/7b/7R/B1p2P2/2B2K2/1pb3P1/3k4 h5h1',
  '2K5/8/8/6B1/1p1P4/1pb4p/2Pp3k/5Q2 g5f4',
  '1n3k2/8/6Q1/3p4/1p1B4/6P1/p6K/8 d4c5',
  '6k1/3pQ3/2p3p1/1p6/3B4/8/K3P3/8 e7g7',
  'r1k2b2/1p1n1Q1p/1Pp2P2/p1qpp3/6P1/3PP3/P2NK3/5B2 f7e8',
  '6R1/5R2/P7/1np5/8/3Kp3/4N3/4k3 g8g1',
  '3Qr1kr/p4ppp/5Bb1/8/8/7P/P4PK1/8 d8e8',
  '8/1b4R1/2kpR3/2pN4/2B3p1/4P3/8/4K3 g7c7',
  '3rk2r/p3b1p1/2p5/5p1p/2qPQ3/P4P1P/1B2R2P/1R1K4 e4e7',
  '8/3n2Q1/8/2pP3k/7p/Q3p1P1/8/5K2 g3g4',
  '1Rb2Q2/3k4/1r1Pp1p1/n3P3/p1P4P/8/5PP1/q1B1K2R f8c8',
  'r3k2r/3p1pp1/2pP3p/R6P/1nb1P3/5P2/1PPKBq1P/2BQ3R a5a8',
  '3n4/2b5/7P/5Q1p/8/K3B3/4p3/3k4 f5b1',
  '8/5RK1/6R1/p3p3/1N2k3/P3p3/3P4/8 g6g4',
  '2R5/kr1Q4/P7/8/6K1/1n6/2n5/1n6 d7b7',
  '3Q1b2/3R4/kr6/2p2N1p/P4P2/P5P1/6rP/7K d8a8',
  '5k2/5p2/1p3P1r/1rp1P2p/P6P/1P4p1/2K1NPP1/3R4 d1d8',
  '6R1/5Q2/7k/pP6/3np3/b3K3/8/8 f7g6',
  'r3kr2/1p2b2p/B1p1PqpP/1N2p3/pP2P1P1/P7/2P2p2/3R1K1R b5c7',
  '4k2r/3npp1p/rp1p2pb/8/P7/Bb3P1P/4NKP1/2R5 c1c8',
  '2Qb1k2/3Q3p/8/8/7P/5p1p/p5N1/5K2 c8d8',
  '4rknr/6Rp/1p1N4/p3P3/1pP5/3K4/P2B4/8 g7f7',
  '1rb4r/1p6/kP4p1/p1pN4/2P2P1P/P2P4/4KP2/1R5R d5c7',
  '1R2Q2R/P5p1/3ppk2/8/5K2/8/8/N7 h8f8',
  '2kbR1n1/2p2Npp/rpB5/pPq5/P1P5/1R3P2/8/3K4 e8d8',
  'r2k4/pp2R3/3P1p1R/n1p5/6P1/2P3K1/P1P3P1/r5N1 h6h8',
  'r2k4/pp2R3/3P1p2/n1p5/6P1/2P3K1/P1P3P1/7R h1h8',
  'Q2B2K1/8/1p6/1k6/8/8/1bQ5/8 a8a4',
  '1Qq1k2r/4rppp/8/5Pn1/3p2P1/8/P1p1bK1P/R6R b8c8',
  '3qkb2/2pnnp2/1p2p3/4P1Nr/3P4/2P3P1/5Q2/1NB1KR2 f2f7',
  '3q2QQ/r3kr2/1p1bb3/8/P7/1P3p1R/2P2PP1/3K4 g8d8',
  '4Q3/4Q3/Bk1p4/2p5/6P1/6n1/3K4/3n4 e8b5',
  '4k1rQ/pr1qp2p/8/2pp1p2/2P5/8/P3P1PP/1RB1KB1R h8g8',
  '1r4kr/p2R4/1p2Np2/6pP/PBn1n1B1/2P4P/8/6K1 d7g7',
  'r2qk3/1np2R2/6Q1/1b1p1p2/3p4/P3P3/2P2PP1/3RK3 g6g8',
  'Q1q1kbnr/p3pppp/8/3p4/2P5/2N2P2/PPnK1PPP/R1B2B1R a8c8',
  'r1b1k3/p1B2p1p/3Qp3/2p3P1/3n2P1/2P2p2/q1P5/3RK2R d6d8',
  'rnbqkbnr/1pppp2p/p6p/5p2/8/3PP3/PPP2PPP/RN1QKBNR d1h5',
  'r3kb1R/1ppb4/n7/1q1p4/3PpQn1/4P3/P1P1B3/R4KN1 f4f8',
  '2Q4r/1p2kp2/p3pp1b/B2p3p/N2P3P/1P1K1b2/P4R2/8 a5b4',
  '7Q/3k1p2/1Q6/8/1P2P3/3p1K2/n1b5/N7 h8d8',
  '2k1n2r/p3R1p1/n1N5/Pr1P3p/4P2P/4B1P1/3KN1B1/8 g2h3',
  'rk5r/6R1/p1nq4/4pQ1p/3P2pP/B5P1/PP2b3/6K1 a3d6',
  '1rbqkbnr/ppppp2p/8/5pp1/2NnP3/7N/PPPP1PPP/R1BQKB1R d1h5',
  'rnbk4/2ppnQ2/1p1bp2p/8/1Pp5/P1P3P1/1B1K3P/2R2R2 f7f8',
  '1r5R/2b5/5p1Q/p1P1q3/1PPN2k1/P2b4/4p3/R3KN2 h6h4',
  'rnbqkbnr/ppppp3/5p1p/6p1/1P6/4P2P/P1PP1PP1/RNBQKBNR d1h5',
  '3Q2r1/3b1kp1/pp1rp1p1/2b5/2P2P2/3N4/PPP4R/3RK3 d3e5',
  '4rk2/p3bB2/6Pp/q2nQ3/P1ppN3/p5P1/2PP3P/R3K2R e5h8',
  'r3k2r/ppp1b1p1/2b5/2N1Q3/2q3pP/6Pn/PPP5/R2KR3 e5e7',
  'r1b3kr/p5pp/2p2p2/3p3Q/qP1NP3/8/3N2PP/2B1K2R h5e8',
  '3Q3b/1p3k1p/4pppP/pPB5/8/8/1P3PP1/3K3R d8f8',
  '1r1q3r/p1p1b3/1pb4n/3pNpp1/P2k2pP/B2P4/2P1PPB1/RN2K2R e5c6',
  'rnbqkbnr/ppppp3/B6p/5pp1/8/4P3/PPPP1PPP/RNBQK1NR d1h5',
  '1rb1kb1r/1p2pp1p/n1N2np1/6B1/1P6/2p3PP/2P1PPB1/3RK2R d1d8',
  '2Q5/1R6/3ppB2/k4P2/6rb/p7/3K4/4B3 c8a8',
  '2r4r/pp3Np1/Pk3p2/1b1p4/3P1Bp1/P7/1Q2B1PP/4K2R b2b5',
  '2Q4r/p2R1pbp/n1p1kqpn/4p3/2P1P3/1P3P1N/P5PP/4K2R c8c6',
  'rn1q3k/1pp3p1/3bQ3/p5N1/6P1/4PPp1/PPP1K2P/R1B4R h2g3',
  '1kn4r/1p1Q2p1/r1p1P1pp/3p4/4P3/2NP3q/P1PK3P/1R5R d7b7',
  'r2qkr1R/p2pp3/1pb3p1/2p3N1/2B1p3/2P1P3/P2P2P1/1RBK4 c4f7',
  '1rbqkbn1/pp1pp3/n5r1/4P1pQ/3p3p/1PN5/PBP2PPP/R3K2R h5g6',
  'r1b2R2/2q1kp2/1n2pN2/3pP1p1/pp1P4/1P6/2P2QB1/RN1K4 f8e8',
  'rnbqkbnr/p2pp3/2p4p/4Pp1p/1p1P4/P7/1PP1BPPP/RNB1K1NR e2h5',
  '1rb1kbr1/1p2pp1p/n1N2np1/1P4B1/8/2p3PP/2P1PPB1/3RK2R d1d8',
  '6R1/r1k5/1pBn1p1r/1Pp4n/p7/2NPP2P/P7/2K2R2 c3d5',
  'rnbqkbnr/1pppp3/6pp/p4P1Q/8/7N/PPPP1PPP/RNB1KB1R h5g6',
  'rnbqkb2/pppp4/4p3/3n2Br/2PPp2p/7P/PP3PP1/RN1QK1NR d1h5',
  '3q2kr/2pn2pp/1p4Q1/r1Pn4/p7/P3P3/1BP2PPP/R3K2R g6g7',
  'r2q3r/1p1npp1k/p3Nn2/3p1pQp/P2p3P/8/1PP2PP1/R3K2R g5g7',
  '3qkbnr/3bppp1/1p5p/1ppP4/r3N3/4QP2/1PP2N1P/R1B1K2R e4d6',
  'rnbq1k1r/ppp2p2/3pp2b/6Np/3P1QnP/8/PPP1PPP1/RN2KB1R f4f7',
  'r1bqk1nr/ppppb1Bp/2n1p3/5p2/1P3P2/3BP2P/P1PP2P1/1N1QK1NR d1h5',
  '1rbqkbn1/pp1pp3/6r1/1Nn1P1pQ/3p3p/1P6/PBP2PPP/R3K2R h5g6',
  'r4k2/p1qbbpp1/p4Nr1/2p3Np/7P/P2P4/1P2QPP1/R1B2K1R g5h7',
  '2r1k2r/4pp1n/p1p3q1/3p1Q1p/1P1P3P/2N1PPb1/1P1B2P1/R2K1R2 f5c8',
  'r1bq1bn1/1ppk4/p1n2ppr/2p1p2p/3N4/1Q1PP2N/PP3PPP/R1B1KB1R b3e6',
  'r3kb1r/3qpppp/n6n/pQppN3/8/2P4N/PP1PPPPP/R1B1KB1R b5d7',
  'r1bnkb2/1pppqp2/6pr/Q1PN3p/p3p2P/4PN2/PP1P1P2/R1B1KB1R d5c7',
  'rnbqkb1r/1pppp3/5npp/p4PNQ/8/8/PPPP1PPP/RNB1KB1R h5g6',
  'r2kq2r/1pp3Q1/2n2n2/pB1pB2p/P4P2/1P2P2b/2PP2PP/1N2K1R1 g7c7',
  'r1bqkb1r/1p1p1p1p/p1n1p3/2pn2N1/4N3/4PQ2/PPPP1PPP/R1B1KB1R f3f7',
  'rnb1kbnr/1pQ1ppp1/p7/7p/4q3/3P4/PP2PPPP/RNB1KBNR c7c8',
  'rnbqkbr1/3pnp2/1p5p/p1p1P2R/2N1P3/5P2/PPP3P1/R1BQKBN1 c4d6',
  'r3k2r/pp3pp1/2R1p1n1/3p1qBp/Q2P4/b2P3P/1P2PP1P/4KBR1 c6c8',
  'rnbqkb1r/1pppp2n/7p/p4pp1/3PP3/N1P4P/PP3PP1/R1BQKBNR d1h5',
  'r3kb1r/1pq1np2/p1p1b1p1/4P1Pp/1P2N3/4B2P/PP2NP2/R2QKB1R e4f6',
  'rkbq2r1/p7/Pp3n1p/1NppNppB/P7/2P5/3P1PPP/bQ1K3R e5c6',
  'rnbq1bnr/pp1pkppp/2p5/4p2Q/8/4P1P1/PPPP1P1P/RNB1KBNR h5e5',
  'rnb1qbnr/pppkpp1p/8/6Q1/2Pp4/3P4/PP2PPPP/RNB1KBNR g5d5',
  'r1bqkbnr/ppppp3/6pp/5p1Q/1n1PP3/7N/PPP2PPP/RNB1KB1R h5g6',
  'rnbq1knr/5pbp/pp1pp3/2p5/3PP2Q/1P3N2/PBPN1PP1/R3KB1R h4d8',
  'rn1qkbnN/pb1pp3/2p2ppp/7Q/3PP3/2p5/PPP2PPP/R1B1KB1R h5g6',
  'r2qkb1r/3bn1p1/3pp3/pNp4p/3PPBpP/8/PPPQBPP1/R3K2R b5d6',
  'rnbqkbnr/pp1pp3/6pp/2p2p1Q/2B1PP2/8/PPPP2PP/RNB1K1NR h5g6',
  'r2q1br1/pppk2p1/4p1Q1/P2PPn2/8/2N5/1PP2K2/R1B4R g6e6',
  'r1bq1knB/1p6/p1n1p2p/3p1pNQ/P1p2P2/bP2P1P1/2PP2BP/R3K2R h5f7',
  'rn1qkb1r/p2n1ppb/2p1p2p/P2pN2P/1p1P4/1P3QR1/2PN1P2/R1B1KB2 f3f7',
  'rnbq1knr/ppppp1bp/5p2/7Q/2B1Pp2/P7/1PPP2PP/RNB1K1NR h5f7',
  'r1bqkbnr/pp1pp3/B4ppp/7Q/PP1pP3/8/2P2PPP/RNB1K1NR h5g6',
  'rnbqkbnr/1pppp3/p4ppp/1B5Q/3PP3/8/PPP2PPP/RNB1K1NR h5g6',
  'rnbq1bnr/p1ppp1pp/1p2kp2/7Q/3PP3/8/PPP2PPP/RNB1KBNR h5d5'],
 ['4R3/7p/8/4n2p/8/1NR2K2/8/4k1b1 e8e5 g1e3 c3c1',
  '3n3B/3n2p1/2p5/8/4P2R/2K5/1B6/1k6 h4h1 b1a2 h1a1',
  '5b2/2B3Bk/2pp1K2/8/3P4/1p6/7b/7R h1h2 h7g8 h2h8',
  '6k1/3pQ3/1pp3p1/2B5/3b4/8/K3P3/8 c5d4 b6b5 e7g7',
  '8/5p2/1R1B2pK/p1r5/k1N5/3P4/3P4/8 d6c5 g6g5 c4b2',
  '1k6/8/2P5/Q6K/4p3/B3Pp2/7p/3n4 a3d6 b8c8 a5c7',
  '8/r1p2k2/1R3p1P/1K6/1p6/8/3p4/6Q1 g1g7 f7e8 b6b8',
  '8/6p1/6QP/7P/2p2P2/5Kn1/p2N3r/6k1 g6g3 h2g2 g3g2',
  '8/8/1K1R4/1pB2P1P/8/p7/7p/3B1k2 d1f3 a3a2 d6d1',
  '4k3/5p2/1P3Q2/2PP4/4NK2/4r3/n4b2/8 e4d6 e8d7 c5c6',
  '8/k7/8/1Q1nP1b1/4B3/1K6/5P2/b7 e4d5 a1b2 b5b7',
  '8/KR3n2/8/8/8/k5r1/2Q2p2/3r4 c2b2 a3a4 b2b4',
  '4k3/8/3Q1p2/8/6B1/4P3/2K1P2p/6r1 g4h5 g1g6 h5g6',
  '8/1pp1K3/8/5k2/3R4/6Rr/4N3/8 d4f4 f5e5 g3g5',
  '8/1b4R1/2kpR3/2pN2p1/2r5/4P3/8/4KB2 f1c4 g5g4 g7c7',
  '8/1R4K1/6R1/p3pk2/1N6/P3p3/3P4/8 b7f7 f5e4 g6g4',
  '6R1/7k/8/pP6/3np3/b3K3/8/5Q2 f1f7 h7h6 f7g6',
  '8/5K2/8/8/kP1r4/2Q3b1/r6R/8 h2a2 a4b5 c3c5',
  '8/2p2p2/3P4/7R/2p4P/5QK1/1ppk4/8 h5d5 d2c1 f3h1',
  'Q2K4/3n1P2/1k6/2r2b2/4P3/1nQ5/8/8 c3b4 c5b5 b4d6',
  'r1b2k2/p4P1p/p1Q5/4pp2/5P2/NP2P3/P1PP3K/5q2 c6e8 f8g7 f7f8q',
  '4Q3/2k5/B2p4/2p5/6P1/6n1/3K4/3nQ3 e1e7 c7b6 e8b5',
  'r3kbR1/1p1b1p2/p2q3Q/P3p3/RP1p4/2P4P/4pP2/1N2K3 h6d6 d4d3 d6f8',
  'r1b5/p1Bk1p1p/4p3/2p1Q1P1/3n2P1/2P2p2/q1P5/3RK2R e5d6 d7e8 d6d8',
  '1r5R/2b4Q/5p2/p1P1q1k1/1PPN2P1/P2b4/4p3/R3KN2 h7h6 g5g4 h6h4',
  'rnb1k3/2ppnr2/1p1bp1Qp/8/1Pp5/P1P3P1/1B1K3P/2R2R2 g6f7 e8d8 f7f8',
  'r2q2kr/1p1npp2/p3Nn2/3p1p1p/P2p3P/8/1PPQ1PP1/R3K2R d2g5 g8h7 g5g7',
  '1r1k1b2/p2b3p/p3B1pn/2pNB1p1/4P3/1P5P/1KP5/5R2 f1f8 d7e8 e5c7',
  'r1bk1b1R/2q2p2/1n2pN2/3pP1p1/pp1P4/1P6/2P2QB1/RN1K4 h8f8 d8e7 f8e8',
  '3q2kr/2pn2pp/1p3nQ1/r1Pp4/p1B5/P3P3/1BP2PPP/R3K2R c4d5 f6d5 g6g7',
  '2K5/1b4pR/5p2/8/4N3/2P5/6R1/2k5 c8b7 f6f5 h7h1',
  '4k3/1R4K1/8/3p1n2/2n1p1PR/8/7N/8 g4f5 e4e3 h4h8',
  '6k1/3r2p1/6K1/7P/p1P4P/4bp2/8/1R6 b1b8 d7d8 b8d8',
  '4n3/B7/p2b4/k7/1NPR4/K7/p5P1/8 d4d5 d6c5 d5c5',
  '8/8/8/4b3/8/8/Bn3p1k/2K2Q2 f1f2 h2h3 a2e6',
  '3k4/6Q1/1b1p1K2/B7/8/8/8/6r1 a5b6 d8e8 g7e7',
  '8/3p4/7p/7P/1P6/2K3p1/6Q1/4k3 c3d3 d7d6 g2g1',
  '5K2/2P4b/4k3/2Q5/1PP5/p7/8/r6r c7c8q e6f6 c8c6',
  '8/6r1/7p/7Q/p4KP1/4PpB1/6k1/8 h5h2 g2f1 h2f2',
  '1N3k2/8/4pPQK/8/2rr4/1P5p/8/8 g6g7 f8e8 g7e7',
  '2r5/1R5R/5k2/4p2p/4P2P/6r1/1p2K3/8 b7b6 c8c6 b6c6',
  '8/5pkp/5qp1/4Q1P1/r3p2P/8/4r3/6KR g5f6 g7h8 e5e8',
  '8/5K2/8/6k1/1b4P1/4r1p1/1P3P2/7Q h1h5 g5f4 h5f5',
  '4n1k1/6P1/8/5R2/7N/2BP4/2r5/6K1 f5f8 g8h7 f8h8',
  '4r3/r4n1p/6kP/p4bp1/P2P2P1/1PPQ4/3P4/1R1K4 d3f5 g6h6 f5f6',
  '5R2/3NR3/8/8/6k1/1p6/6pr/K7 e7g7 g4h5 f8h8',
  '4n3/2R1p3/3N4/8/8/K7/4n3/k2q1R2 f1d1 e2c1 d1c1',
  '8/3pb3/1n5p/8/2kNP2P/Q1P5/2K3b1/8 a3b3 c4c5 b3b4',
  'n7/K7/8/5p2/P1P5/k1b2R2/2p5/1Q6 f3c3 a3a4 b1b5',
  '8/p1Q5/k4p2/8/5BKn/5p2/8/8 c7c6 a6a5 f4d2',
  '8/2p2K2/8/4kPp1/2Q4p/4b3/1N6/8 b2d3 e5d6 c4e6',
  '8/2p5/4p2P/8/5K2/2QpP2p/k1B5/8 c3b3 a2a1 b3b1',
  '4Q1bk/1pB5/8/2p2K2/3r4/8/8/8 c7e5 h8h7 e8g6',
  '8/3NK3/6p1/8/8/6R1/pk3p2/5R2 f1f2 b2a1 g3g1',
  '7Q/r2pk2p/2n1p3/2P1p1R1/8/P3PP2/3q4/1b3K2 g5g7 e7f6 h8f8',
  '8/5p2/2B4b/5b1R/2p2P2/2B2K2/1p4P1/3k4 c6a4 f5c2 h5h1',
  '7N/k2P4/1nQ5/2P5/8/2b3K1/1bP5/8 c6b6 a7a8 d7d8q',
  '2K2k2/4p3/5BQ1/r7/5p2/6P1/5P2/4r3 g6g7 f8e8 g7g8',
  '6n1/5k1K/8/7R/4R1N1/8/1ppPp3/8 h5f5 g8f6 f5f6',
  '8/2K1B3/2N5/1k6/3R4/7p/4p3/8 d4b4 b5a6 b4b6',
  '7Q/1p2kB1p/2p5/P5N1/3P2P1/P3b2P/5q2/3K4 h8e8 e7d6 e8d8',
  'r7/1R5p/p6k/4ppR1/3pb2P/3p4/P2K4/8 b7b6 e4c6 b6c6',
  '8/6Rb/8/5n2/2r4p/p1PK4/3P1k2/1Q6 b1g1 f2f3 g1f1',
  '3n4/bp1b4/4P3/8/4Q3/2k2b1R/8/2K5 h3f3 a7e3 f3e3',
  '8/B3pbr1/2B5/8/1k4p1/2R5/1K5p/8 a7c5 b4a5 c3a3',
  'r7/7r/4P3/1B3K2/8/2p2Q2/7k/8 f3f2 h2h3 b5f1',
  '2k5/5p1P/1Q6/8/1P2P3/3p1K2/n1b5/N7 h7h8q c8d7 h8d8',
  '1n4k1/8/8/3p4/1p1B4/6P1/p6K/1Q6 b1g6 g8f8 d4c5',
  '8/pR6/8/r7/3K4/4Q3/6p1/2r2k2 b7f7 a5f5 f7f5',
  '5R2/8/8/bK5n/4k3/1N3R2/4p1P1/8 f8e8 e4d5 f3d3',
  '8/2p5/P1K5/8/6Q1/8/R3r3/3kb3 g4e2 d1c1 e2e1',
  'r1r5/5K2/5p2/3P1P2/5k2/8/4Q1R1/8 g2g4 f4f5 e2e4',
  '6r1/K7/1pP5/8/8/5Rr1/4Q1n1/1k6 f3f1 g2e1 f1e1',
  '8/3K3k/1R6/7r/6pp/6P1/4R3/8 e2e7 h7h8 b6b8',
  '8/3p4/3R4/p1k3p1/5Q2/8/8/2K5 f4d4 c5b5 d6b6',
  '1Rbk1r1Q/8/1r1Pp1p1/n3P3/p1P4P/8/5PP1/q1B1K2R h8f8 d8d7 f8c8',
  'r2k4/pp2R2R/2pP1p2/n7/6P1/2P3K1/P1P3P1/7r h7h1 c6c5 h1h8',
  'b4Q2/1k2n3/3R3p/8/8/6K1/8/8 f8e7 b7c8 d6d8',
  '3q1knQ/r4r1P/1p1bb3/8/P7/1P3p1R/2P2PP1/3K4 h7g8q f8e7 g8d8',
  '3n4/2b5/1B5P/5Q1p/8/K7/4p3/2k5 b6e3 c1d1 f5b1',
  '7Q/4P3/p2P4/1P4k1/2n1K1n1/1p6/3N4/8 d2f3 g5g6 e7e8q',
  '4k3/P6p/5Q2/6P1/Kp6/1r2N3/8/1r6 a7a8q e8d7 a8c6',
  '2Qr2kr/p4ppp/5Bb1/8/8/7P/P4PK1/4r3 c8d8 e1e8 d8e8',
  '1b6/8/8/4n3/1R6/k1pQ4/8/6K1 d3c3 a3a2 c3b2',
  '8/1P1P4/2pr4/K2B4/8/k1r3Q1/1r6/8 g3c3 b2b3 c3b3',
  'r2k4/pp6/2pP1p1R/n7/6P1/2P1R1K1/P1P3P1/r5N1 e3e7 c6c5 h6h8',
  '1R5R/P3P1p1/3pp1k1/8/5K2/8/8/N7 e7e8q g6f6 h8f8',
  '7Q/3n4/8/2pP2k1/7p/Q3p1P1/8/5K2 h8g7 g5h5 g3g4',
  '2n2Q2/2P5/bp6/3Pk1p1/5b2/8/2QP4/1K6 f8f5 e5d4 c2c3',
  'b7/4K3/8/8/P2Q4/5r2/1R6/4k3 d4d2 e1f1 d2d1',
  '4Q3/P3b2K/4k3/8/8/8/1r2b1Q1/8 g2e4 e6f6 e8e7',
  '2R5/k2r4/Pr6/8/6K1/1n6/2nQ4/1n6 d2d7 b6b7 d7b7',
  '8/1p3Q2/1p1k4/2q2R1p/p2pP3/2P3p1/P1KP2Pr/8 f5f6 d6e5 f6e6',
  '3r2kb/1p1Q3p/4pppP/pPB5/8/8/1P3PP1/3K3R d7d8 g8f7 d8f8',
  '1r5r/p4k2/1p2Np2/6pP/PBn1n1B1/2P4P/8/3R2K1 d1d7 f7g8 d7g7',
  '1rb4r/kp6/6p1/pPpN4/2P2P1P/P2P4/4KP2/1R5R b5b6 a7a6 d5c7',
  'Q2B2K1/8/1p6/1k6/8/8/2bQ4/2b5 d2c2 c1b2 a8a4',
  '3Q1b2/1k6/1r6/2p2N1p/P4P2/P5P1/6rP/3R3K d1d7 b7a6 d8a8',
  '2k3n1/2p2Npp/rpB5/pPq3b1/P1P5/1R3P2/4R3/3K4 e2e8 g5d8 e8d8',
  'r4k1r/ppp2pp1/5B2/8/P6p/2PQ3P/4PP1P/3RKB1q d3d8 a8d8 d1d8',
  '2r1k3/pb1p4/p4Q2/3p1P2/P3P3/5K2/1Pq3PP/4R1R1 e4d5 c2e2 e1e2',
  '2Q5/3R4/3ppB2/5P2/1k4rb/p7/3K4/4B3 d7b7 b4a5 c8a8',
  '5R2/p7/q3b1k1/2B1PN2/2p2Pp1/P6r/3p2Q1/6K1 g2g4 g6h7 g4g7',
  'r2q4/1np1kr1R/6Q1/1b1p1p2/3p4/P3P3/2P2PP1/3RK3 h7f7 e7e8 g6g8',
  'rnbqkbnr/1pppp1p1/7p/p4P2/8/7N/PPPP1PPP/RNBQKB1R d1h5 g7g6 h5g6',
  'b1Q5/k3rQ2/5N2/8/K7/8/1P5P/6r1 f7e7 a8b7 e7b7',
  '4n2r/p2kbRp1/n1N5/Pr1P3p/4P2P/4B1P1/3KN1B1/8 f7e7 d7c8 g2h3',
  '2q1k2r/1p3p2/p3pp1b/B2p3p/N2P3P/1P1K1b2/P4R2/2Q5 c1c8 e8e7 a5b4',
  'rn1qkbnN/pb1pp1p1/2p2p1p/8/3PP3/2p5/PPP2PPP/R1BQKB1R d1h5 g7g6 h5g6',
  'r2qk3/p2pp2R/1pb3p1/2p3N1/2B1p3/2P1P3/P2P1rP1/1RBK4 h7h8 f2f8 c4f7',
  '1r1q3r/p1p1b3/1pb4n/2kpNpp1/P5pP/3P4/1BP1PPB1/RN2K2R b2a3 c5d4 e5c6',
  'rnbqk1nr/ppppp1bp/5p2/8/2B1Pp2/P7/1PPP2PP/RNBQK1NR d1h5 e8f8 h5f7',
  '2r4r/pp1b1Np1/Pk3p2/3p4/3P1Bp1/P7/1n2B1PP/1Q2K2R b1b2 d7b5 b2b5',
  '2Q4r/p3kpbp/n1p2qpn/4p3/2P1P3/1P3P1N/P5PP/3RK2R d1d7 e7e6 c8c6',
  'rnbqkb1r/pppp4/4p3/3n2B1/2PPp2p/7P/PP2BPP1/RN1QK1NR e2h5 h8h5 d1h5',
  'rn1q2k1/1pp3p1/3bb3/p2Q2N1/6P1/4PPp1/PPP1K2P/R1B4R d5e6 g8h8 h2g3',
  'rnbqkbnr/pp1pp1p1/7p/2p2p2/2B1PP2/8/PPPP2PP/RNBQK1NR d1h5 g7g6 h5g6',
  '2n4r/1pknQ1p1/r1p1P1pp/3p4/4P3/2NP3q/P1PK3P/1R5R e7d7 c7b8 d7b7',
  'r2qkbr1/ppp3pQ/4p3/P2PPn2/8/2N5/1PP2K2/R1B4R h7g6 e8d7 g6e6',
  'r1bqkbnr/ppppp1p1/7p/5p2/1n1PP3/7N/PPP2PPP/RNBQKB1R d1h5 g7g6 h5g6',
  'r2qkb1r/4pppp/n6n/ppppN3/Q7/2P4N/PP1PPPPP/R1B1KB1R a4b5 d8d7 b5d7',
  'rnbq2nr/2pp1Qp1/pp1k3p/8/2BPP3/2P5/P1K2PPP/RN5R e4e5 d6c6 f7d5',
  'r1bqkb1r/1ppp2pn/4n2p/4PpB1/P3P2P/2p5/2P2PP1/R2QKBNR d1h5 g7g6 h5g6',
  'r1bqkbnr/pp1pp1p1/B4p1p/8/PP1pP3/8/2P2PPP/RNBQK1NR d1h5 g7g6 h5g6',
  'r1bq2r1/p1k5/Pp3n1p/2ppNppB/P7/N1P5/3P1PPP/bQ1K3R a3b5 c7b8 e5c6',
  'r1bq3r/p2pb1k1/n1p2npp/4N3/3P4/8/PPQ1PP1P/R1B1KBR1 c2g6 g7f8 g6f7',
  'rnbqkbnr/1pppp1p1/p4p1p/1B6/3PP3/8/PPP2PPP/RNBQK1NR d1h5 g7g6 h5g6'],
 ['3k4/8/p4pP1/1p1p3p/1PP5/P4bP1/7K/8 g6g7 d5c4 g7g8q',
  'r3k2r/1pp2p1p/p1np4/3np3/2PP4/4PPqb/PP2K1P1/R1BQ1B1R h1h3 d5f4 e3f4',
  '2b1r3/4k2p/3p1p2/2p5/4NP1q/Pp5P/1B3RB1/R3K3 b2f6 h4f6 e4f6',
  '6B1/6p1/1P1k3p/p1p5/N4b1r/2N2K2/PP1r4/R7 c3e4 d6c6 e4d2',
  '1r6/8/4Bb2/P1p1P2p/7p/6k1/3R2P1/6K1 d2d3 g3f4 e5f6',
  '2r5/2n2k1p/1R6/1B3pp1/Pq1Pp1n1/2N1P3/1P3P1P/4KR2 b5e8 c7e8 b6b4',
  'r1b1kb1r/ppq5/3p1n2/3p2pp/4Pp2/1P1P1P2/PB4BP/R2QK1NR b2f6 f8g7 f6g7',
  '8/p2P1kb1/6p1/1P3q2/2Kp4/pP3bBP/P7/R4R2 d7d8q f5c2 c4b4',
  '4k2r/6p1/5p2/1p1P4/3Bn2P/7P/R7/4K3 a2a8 e8d7 a8h8',
  'r2qk1nr/ppp1pp1p/2npb1pb/8/3P4/2P1PN2/PP2KPPP/RNBQ1B1R d4d5 e6d7 d5c6',
  '3qkb1r/r1pp1ppp/Bp2pn2/8/3P4/1nP1PN2/R2B1PPP/QN2K2R a1b2 d8a8 b2b3',
  'rnbqk1nr/pppp2pp/4pp2/2b5/4P2P/8/PPPP1PPR/RNBQKBN1 d1h5 g7g6 h5c5',
  '4k3/p1p2p2/b3pPp1/5r2/3r3P/P1N1Q2R/1qP2PP1/2R1K3 c1b1 b2b1 c3b1',
  '2b2b1r/rp1nkppp/p7/2p4Q/3pqP1N/2P5/PP4PP/RNBK2R1 g1e1 e4e1 d1e1',
  'rn3k1r/p2n1ppp/b1p5/2b1p1q1/1pP1P3/5Q2/PPKP2PP/RNB2BNR d2d4 g5e7 d4c5',
  'r1nqk2r/pp2bpp1/2pp1n2/8/4P1bN/N2P1BP1/PPP1Q3/R1B1K2R f3g4 f6g4 e2g4',
  '2qNk2r/Npp1np1p/4b1p1/8/8/4P1PP/Pb4B1/2Q3KR c1b2 c8d8 b2h8',
  '1q1k1r2/2p1bppp/8/2n1N3/4P1n1/2NP4/1P2BPPP/2B1K2R e5c6 d8d7 c6b8',
  '4rk1r/2b2pnp/2p2qp1/pp1pN3/2nP1p1P/2PQ4/PP5P/R1BK1B1R e5d7 f8e7 d7f6',
  'r4b1r/pp1bkpp1/4p2p/q1p1n3/P2pB3/2PP4/1P1B1PPP/RN1QK2R c3d4 e5d3 e4d3',
  '4k3/p1p2p2/b3pPp1/5r1P/2qr4/P1N1Q2R/2P2PP1/3RK3 e3d4 c4d4 d1d4',
  '1n1k1Nnr/rbpp4/1p2p3/p3PpqB/2P5/6P1/PP3P1P/RN1QK2R f8e6 d8e7 e6g5',
  'r4b1r/pp2nkpp/4bp2/1n1qp3/8/B4NP1/P1QPPPBP/RN2K2R f3g5 f6g5 g2d5',
  'r6r/p1p3k1/P2pbq1p/1pb5/1nB1P3/2N3N1/1PP3PP/R1BK1R2 g3h5 g7g6 f1f6',
  'rnbqkbnr/1p1pp2p/p5p1/5P1Q/3p4/8/PPP2PPP/RNB1KBNR f5g6 f8g7 g6h7',
  'rnb1k2r/4p2p/1qp1Qn1b/p5Np/Pp1Pp3/2P3P1/1P3P1P/RNB1K2R e6c8 b6d8 c8d8',
  'r2qk2r/1ppbb1p1/3p4/3Ppp2/1p2P3/2QP1N2/1P2BPPP/R1B1K2R a1a8 b4c3 a8d8',
  'r1bq1k1r/pp1n2p1/5p2/1B1pNn1p/4pP2/5N2/P1PQ2PP/3RK2R e5g6 f8f7 g6h8',
  'rnbq1knr/3p2p1/pp5p/2p1Q3/2BPP3/2P5/P1K2PPP/RN2R3 e5d5 d8e8 d5a8',
  'r1b4r/ppp1k2p/2nq1n1Q/3p1p2/3P4/P1P2N1P/2P1PP2/R3KB1R h6g7 e7e8 g7h8 d6f8 h8f8',
  'r7/1ppk3p/2b1pn2/5pr1/P7/P3PB2/RB3P1P/4K2R f3c6 b7c6 b2f6',
  'r3k2r/pp3p2/B1n2n2/3p3p/3P4/P1P2PNR/P7/R3K3 a6b7 a8b8 b7c6',
  'r2qk2r/1pp4p/2n5/1p2ppP1/3p4/3PP1P1/PPPBN1bK/2R1Q2R h2g2 d4e3 d2e3',
  'r1r5/1p1k1p1p/1B1pb1p1/Pnp5/2P3B1/2R1P3/5PPP/4K2R g4e6 d7e6 c4b5',
  'rnb1kb1r/1pp2p2/6p1/p3p3/P3q3/3RB2P/1PP2P2/3QKBNR d3d8 e8e7 d8c8',
  'r3kb1r/1b1p2p1/1qn1pp2/1Np5/p3P3/P2PBQPp/2P2P1P/1R1B2KR b5d6 f8d6 b1b6',
  '4k2r/2p1qp2/RbP5/4p3/4Pp2/5P1p/1BNK3P/5R2 a6a8 e7d8 a8d8',
  'r2qkbr1/pp3p1p/2n5/2pp3p/3N2b1/2NP3P/PPPQ1P2/1R2KB1R d4c6 b7c6 h3g4',
  'r1q1kbnr/p1pbp1p1/1p1p1p2/4n1Pp/2P1Q3/5B2/PP1PPP1P/RNB1K1NR e4a8 e5f3 a8f3',
  '3r2n1/p3qk2/p1Q3br/2p1p2N/7p/2P5/PP5P/2K3RR g1f1 g6f5 f1f5',
  'rn1qkbnr/p2p3p/4ppp1/2p1N2Q/7P/1P2P3/3P1PP1/RNB2K1R e5g6 h7g6 h5h8',
  'r1bqk1nr/1p2b1pp/p1n1p3/2pp1p2/P4P2/NP2PNP1/1BPPQ1BP/R3K2R b2g7 e7f6 g7h8',
  'r1b1k2r/ppq3pn/6p1/4p3/4B3/P1PQB3/P3NP2/R3K3 e4g6 e8e7 g6h7',
  '3kq2r/2rn1p2/p2Qpb1p/8/NBP1P1pP/5P1R/6P1/R3K3 b4a5 f6e5 a5c7',
  'r3k1r1/3n1p1b/p3pn2/3p1N1q/Q1P5/2P1N3/1P3P1P/2B2KR1 g1g8 f6g8 f5g7 e8f8 g7h5'],
 ['4n3/B7/p2b4/1k6/1N1R4/K1P5/p5P1/8 c3c4 b5a5 d4d5 d6c5 d5c5',
  '8/3p4/7p/7P/1P4p1/2n5/1K4Q1/4k3 b2c3 g4g3 c3d3 d7d6 g2g1',
  '8/5p2/R2B2pK/pkr5/2N5/3P4/3P4/8 a6b6 b5a4 d6c5 g6g5 c4b2',
  '3k4/b5Q1/3p1K2/8/8/8/3B4/6r1 d2a5 a7b6 a5b6 d8e8 g7e7',
  '2K5/8/8/6B1/1p1P3Q/1pb4p/2Pp3k/8 h4f2 h2h1 f2f1 h1h2 g5f4',
  '4k3/1QP4p/8/b7/7P/5p1p/p5N1/5K2 c7c8q a5d8 b7d7 e8f8 c8d8',
  '8/3kP3/B2p4/2p5/6P1/6n1/3K4/3nQ3 e7e8q d7c7 e1e7 c7b6 e8b5',
  '6r1/K7/QpP5/8/8/5Rr1/2k3n1/8 a6e2 c2b1 f3f1 g2e1 f1e1',
  '3k4/8/Q4p2/8/6B1/4P3/2K1P2p/6r1 a6d6 d8e8 g4h5 g1g6 h5g6',
  '8/6p1/Q6P/7P/2p2P2/5K2/p2N3r/6kn a6g6 h1g3 g6g3 h2g2 g3g2',
  'R2Q4/6P1/6k1/PKn5/r6p/8/8/8 g7g8q g6f5 d8d5 f5f6 g8f7',
  '8/pk6/5p2/8/5BKn/5p2/8/2Q5 c1c7 b7a6 c7c6 a6a5 f4d2',
  '6n1/7K/5k2/7R/4R3/8/1ppPp2N/8 h2g4 f6f7 h5f5 g8f6 f5f6',
  '5K2/8/6k1/4R3/8/2QP3r/3p1b2/8 c3c6 g6h7 c6b7 h7g6 b7g7',
  '4R3/7p/8/7p/4K1n1/1NR5/8/4k1b1 e4f3 g4e5 e8e5 g1e3 c3c1',
  '8/6r1/7p/2Q5/p4KP1/4PpBk/8/8 c5h5 h3g2 h5h2 g2f1 h2f2',
  '8/5p2/2B4b/5b1R/2pB1P2/5K2/1p4P1/4k3 d4c3 e1d1 c6a4 f5c2 h5h1',
  '3K4/P2n1P2/k7/2r2b2/4P3/1nQ5/8/8 a7a8q a6b6 c3b4 c5b5 b4d6',
  '8/2PR4/3ppB2/2k2P2/6rb/p7/3K4/4B3 c7c8q c5b4 d7b7 b4a5 c8a8',
  '7K/1R4p1/6R1/p3pk2/1N2p3/P7/3P4/8 h8g7 e4e3 b7f7 f5e4 g6g4',
  '8/1pp1K3/8/8/3pk3/6Rr/4N3/3R4 d1d4 e4f5 d4f4 f5e5 g3g5',
  '3n4/bp1b4/4P2R/8/4Q3/2k5/8/2Kb4 h6h3 d1f3 h3f3 a7e3 f3e3',
  '8/P5B1/p2B4/8/3R4/4p2p/K1k3P1/3b4 a7a8q d1e2 a8c8 e2c4 c8c4',
  'b1k5/4n3/3R3p/8/8/6K1/8/5Q2 f1f8 c8b7 f8e7 b7c8 d6d8',
  '1b6/8/8/4n3/7R/2pQ4/1k6/6K1 h4b4 b2a3 d3c3 a3a2 c3b2',
  'k7/P2r4/PrR5/8/6K1/1n6/2nQ4/1n6 c6c8 a8a7 d2d7 b6b7 d7b7',
  '1rb4r/1p6/1k3Np1/pPp5/2P2P1P/P2P4/4KP2/1R5R f6d5 b6a7 b5b6 a7a6 d5c7',
  'r2q1r1R/1np1k3/6Q1/1b1p1p2/3p4/P3P3/2P2PP1/3RK3 h8h7 f8f7 h7f7 e7e8 g6g8',
  '4nb1r/p2k1pp1/n1N5/Pr1P3p/4P2P/4B1P1/3KN1B1/5R2 f1f7 f8e7 f7e7 d7c8 g2h3',
  '3q2kr/2pn2pp/1p1p1nQ1/r1P5/p7/P2BP3/1BP2PPP/R3K2R d3c4 d6d5 c4d5 f6d5 g6g7',
  '2Qn4/2b5/1B5P/7p/8/K7/4p3/1k6 c8f5 b1c1 b6e3 c1d1 f5b1',
  '5b2/2B4k/2pp1K1B/8/3P4/1p6/8/6bR h6g7 g1h2 h1h2 h7g8 h2h8',
  '8/3NK3/6p1/8/8/p7/1k3p2/5RR1 g1g3 a3a2 f1f2 b2a1 g3g1',
  '7Q/P7/k6r/4p1pP/1P4b1/2K5/8/8 a7a8q a6b5 h8b8 h6b6 b8e5',
  '3n3B/2pn2p1/8/8/4P2R/8/1B1K4/1k6 d2c3 c7c6 h4h1 b1a2 h1a1',
  '8/8/8/4b3/8/8/Bn2Qp2/2K4k e2f1 h1h2 f1f2 h2h3 a2e6',
  '8/2K5/1r2b3/8/4b3/B7/7Q/k7 c7b6 e4c2 h2e5 a1b1 e5b2',
  '1R2R3/P3P1p1/3pp3/7k/5K2/8/8/N7 e8h8 h5g6 e7e8q g6f6 h8f8',
  '2Q5/2p5/P1K5/8/6r1/8/R3rb2/3k4 c8g4 f2e1 g4e2 d1c1 e2e1',
  '6k1/8/1p1B3Q/2P5/5r2/KP1p2p1/b7/8 h6g6 g8h8 d6e5 f4f6 e5f6',
  '8/5K2/7k/8/1b4P1/4r1p1/1P3P2/3Q4 d1h1 h6g5 h1h5 g5f4 h5f5',
  '8/5k2/7K/6B1/6Q1/3b4/b6p/n7 g4d7 f7f8 d7g7 f8e8 g7e7',
  '8/3n3P/7k/2pP4/7p/Q3p1P1/8/5K2 h7h8q h6g5 h8g7 g5h5 g3g4',
  '8/2K3Q1/pp4pp/P5k1/8/7P/4p2P/8 g7e5 g5h4 e5f4 h4h5 f4g4',
  '8/k7/8/1Q2P1b1/1n2p3/1K6/5P2/bB6 b1e4 b4d5 e4d5 a1b2 b5b7',
  '3K4/k7/3P4/3b4/8/1p1n4/3Q3p/7B d2a5 a7b8 a5b6 d5b7 b6b7',
  '4k3/6K1/8/3p4/2n1p1PR/6n1/1R5N/8 b2b7 g3f5 g4f5 e4e3 h4h8',
  '6R1/R7/P1p5/1n6/8/3Kp3/4n3/3k2N1 g1e2 d1e1 a7f7 c6c5 g8g1',
  '6k1/r1p5/1R3p1P/1K6/1p6/8/3p4/2Q5 c1g1 g8f7 g1g7 f7e8 b6b8',
  '8/2p5/4p2P/8/5K2/k2pP2p/2B5/4Q3 e1c3 a3a2 c3b3 a2a1 b3b1',
  '1n5k/B7/8/3p4/1p6/6P1/p6K/1Q6 a7d4 h8g8 b1g6 g8f8 d4c5',
  '2n5/2P2P2/bp3k2/3P2p1/5b2/8/2QP4/1K6 f7f8q f6e5 f8f5 e5d4 c2c3',
  '8/1P6/K3b3/6n1/5P2/2pP4/4Q3/1k2b3 b7b8q e6b3 b8b3 b1a1 e2e1',
  'n7/K7/8/4bp2/P1P2R2/k7/2p5/1Q6 f4f3 e5c3 f3c3 a3a4 b1b5',
  '1k6/5p1P/8/8/1P2P3/3p1K2/n1b2Q2/N7 f2b6 b8c8 h7h8q c8d7 h8d8',
  '2K3k1/4p3/5Bn1/r5Q1/5p2/6P1/5P2/4r3 g5g6 g8f8 g6g7 f8e8 g7g8',
  '8/2K1n3/2N5/1k6/1B1R4/4p2p/8/8 b4e7 e3e2 d4b4 b5a6 b4b6',
  'r7/1Q5r/4P3/1B3K2/8/2p2b1k/8/8 b7f3 h3h2 f3f2 h2h3 b5f1',
  '1B6/1p4p1/8/6p1/8/1k6/4Q3/2K5 e2b5 b3a3 b8d6 a3a2 b5b2',
  '8/P3P2K/3bk3/8/8/8/1r2b1Q1/8 e7e8q d6e7 g2e4 e6f6 e8e7',
  '8/K3pp2/8/2P2p2/1p1Bp1P1/8/3R3N/7k h2f1 e4e3 f1g3 h1g1 d4e3',
  '3k4/8/1n2K1b1/8/8/7p/5QP1/6R1 f2b6 d8c8 g1c1 g6c2 c1c2',
  '8/P4k1p/7Q/6P1/Kp6/1r2N3/8/1r6 h6f6 f7e8 a7a8q e8d7 a8c6',
  '2R5/3NR3/8/8/8/1p3k2/6pr/K7 c8f8 f3g4 e7g7 g4h5 f8h8',
  '8/3p1k2/1pp3p1/2B3Q1/3b4/8/K3P3/8 g5e7 f7g8 c5d4 b6b5 e7g7',
  'b1K4R/6pp/5p2/8/4N3/2P5/6R1/2k5 h8h7 a8b7 c8b7 f6f5 h7h1',
  '1N6/5k2/4pP1K/8/2rrQ3/1P5p/8/8 e4g6 f7f8 g6g7 f8e8 g7e7',
  '4k2r/r2p2Qp/2n1p3/2P1p1R1/8/P3PP2/3q4/1b3K2 g7h8 e8e7 g5g7 e7f6 h8f8',
  '8/3pb3/1n5p/1k6/4P2P/Q1P5/2K1N1b1/8 e2d4 b5c4 a3b3 c4c5 b3b4',
  '3r4/6p1/1p6/7Q/2P1N2b/K1P5/7k/8 h5h4 h2g1 h4g3 g1f1 g3f2',
  '1R5b/2b3Q1/5P2/2p5/8/1p6/8/4K2k b8h8 c7h2 g7g3 b3b2 g3h2',
  '3B2K1/P7/kp6/8/8/8/2bQ4/2b5 a7a8q a6b5 d2c2 c1b2 a8a4',
  '8/k7/2P5/5Q1K/4p3/B3Pp2/7p/3n4 f5a5 a7b8 a3d6 b8c8 a5c7',
  '8/6Rb/8/5n2/1Qr4p/p1PK4/3P4/5k2 b4b1 f1f2 b1g1 f2f3 g1f1',
  '4n2k/1pB5/8/2p2K2/3r4/8/b7/4Q3 e1e8 a2g8 c7e5 h8h7 e8g6',
  '8/8/1K1R4/1pB2P1P/8/p7/2B1k2p/8 c2d1 e2f1 d1f3 a3a2 d6d1',
  '1R6/8/6k1/pP6/3np3/b3K3/8/5Q2 b8g8 g6h7 f1f7 h7h6 f7g6',
  '8/2p2K2/Q7/5Pp1/3k3p/4b3/1N6/8 a6c4 d4e5 b2d3 e5d6 c4e6',
  '5K2/2P4b/3k4/5Q2/1PP5/p7/8/r6r f5c5 d6e6 c7c8q e6f6 c8c6',
  '3k4/5p2/1P6/2PP4/4NK2/4r3/nQ3b2/8 b2f6 d8e8 e4d6 e8d7 c5c6',
  'r1r5/5K2/5p2/3P1P2/8/5k2/2Q3R1/8 c2e2 f3f4 g2g4 f4f5 e2e4',
  '8/3K3N/Rp4k1/7r/6pp/6P1/4R3/8 a6b6 g6h7 e2e7 h7h8 b6b8',
  '8/K2R1n2/8/8/1k6/6r1/2Q2p2/3r4 d7b7 b4a3 c2b2 a3a4 b2b4',
  '6Q1/4P3/p2P3k/1P6/2n1K1n1/1p6/3N4/8 g8h8 h6g5 d2f3 g5g6 e7e8q',
  '3n4/1p5Q/8/3K2pp/1P6/5n1k/P7/6R1 h7h5 f3h4 h5g4 h3h2 g4g3',
  'b7/k1P2Q2/5N2/8/K7/8/1P2r2P/6r1 c7c8q e2e7 f7e7 a8b7 e7b7',
  '8/2K5/8/3PN1b1/k5P1/4Q3/P4b2/b7 e3b3 a4a5 e5c6 a5a6 b3a4',
  '4n3/2R1p3/3N4/8/5R2/K7/3pn3/k7 f4f1 d2d1q f1d1 e2c1 d1c1',
  '8/3pPk1K/8/1R2p3/2r5/6Q1/5r2/r7 g3g7 f7e6 e7e8q e6d6 g7d7',
  '4Q3/pR6/8/r7/3K4/8/6p1/2r3k1 e8e3 g1f1 b7f7 a5f5 f7f5',
  '8/7p/1p3Q2/3p2p1/8/8/5R1r/1K2k3 f2h2 d5d4 f6f2 e1d1 h2h1',
  '6Q1/1P1P4/2pr4/K2B4/8/k7/1rr5/8 g8g3 c2c3 g3c3 b2b3 c3b3',
  '8/7K/1pP1k3/5R2/8/8/1P1n1r2/6Q1 g1g6 e6e7 g6f7 e7d6 f7d7',
  'k6N/3P4/1nn1Q3/2P5/8/2b3K1/1bP5/8 e6c6 a8a7 c6b6 a7a8 d7d8q',
  '8/1Qp2p2/3P4/7R/2p4P/3k2K1/1pp5/8 b7f3 d3d2 h5d5 d2c1 f3h1',
  '8/B3pbr1/2B5/8/2k3p1/7R/1K5p/8 h3c3 c4b4 a7c5 b4a5 c3a3',
  'k7/1p2Q2p/1r5R/5K1n/8/8/3P2P1/8 h6b6 h5g3 f5e5 h7h6 e7b7',
  '8/3p4/2R5/p2k2p1/5Q2/8/8/2K5 c6d6 d5c5 f4d4 c5b5 d6b6',
  '1Rbk4/8/1r1Pp1pQ/n3Pr2/p1P4P/8/5PP1/q1B1K2R h6h8 f5f8 h8f8 d8d7 f8c8',
  '5R2/8/8/bK5n/8/1N2k3/4p1P1/5R2 f1f3 e3e4 f8e8 e4d5 f3d3',
  '5k2/1p3B1p/2p5/P3Q1N1/3P2P1/P3b2P/5q2/3K4 e5h8 f8e7 h8e8 e7d6 e8d8',
  'r2k4/pp5R/2pP1p2/n7/6P1/2P1R1K1/P1P3P1/6r1 e3e7 g1h1 h7h1 c6c5 h1h8',
  '8/5K2/8/8/1P1r4/k5b1/r1Q4R/8 c2c3 a3a4 h2a2 a4b5 c3c5',
  '3q1b2/2k1P3/1r6/2p2N1p/P4P2/P5P1/6rP/3R3K e7d8q c7b7 d1d7 b7a6 d8a8',
  'bR6/4K3/8/8/P2Q4/5r2/1n2k3/8 b8b2 e2e1 d4d2 e1f1 d2d1',
  '6kr/p4ppp/5Bb1/2Q5/8/3r3P/P4PK1/4r3 c5c8 d3d8 c8d8 e1e8 d8e8',
  '3q1k2/r3nr1P/1p1bb3/8/P7/1PQ2p1R/2P2PP1/3K4 c3h8 e7g8 h7g8q f8e7 g8d8',
  'rnbq2k1/1pp3p1/3b4/p5N1/6P1/4PPp1/PPPQK2P/R1B4R d2d5 c8e6 d5e6 g8h8 h2g3',
  'r2qkb1r/1p2pppp/n6n/p1ppN3/8/2P4N/PP1PPPPP/R1BQKB1R d1a4 b7b5 a4b5 d8d7 b5d7',
  '4rrk1/p3b3/6Pp/q2nQ3/P1ppN3/p5PB/2PP3P/R3K2R h3e6 f8f7 e6f7 g8f8 e5h8',
  '1R6/p4k2/q3b3/2B1PN2/2p2Pp1/P6r/3p2Q1/6K1 b8f8 f7g6 g2g4 g6h7 g4g7',
  '5k1r/p2Q1pbp/n1p2qpn/4p3/2P1P3/1P3P1N/P5PP/3RK2R d7c8 f8e7 d1d7 e7e6 c8c6',
  '2r4r/pp1b1Np1/nk3p2/1P1p4/n2P1Bp1/P7/4B1PP/1Q2K2R b5a6 a4b2 b1b2 d7b5 b2b5',
  'r1bk3r/2q1bp1R/1n2pN2/3pP1p1/pp1P4/1P6/2P2QB1/RN1K4 h7h8 e7f8 h8f8 d8e7 f8e8',
  '1r5R/2bQ4/5pk1/p1P1q3/1PPN2P1/P2b4/4p3/R3KN2 d7h7 g6g5 h7h6 g5g4 h6h4',
  'rnbq2nr/2ppk1p1/pp5p/8/2BPPQ2/2P5/P1K2PPP/RN5R f4f7 e7d6 e4e5 d6c6 f7d5',
  '1rbqkbn1/pp1pp1p1/n6r/4P1p1/3p2Qp/1PNB4/PBP2PPP/R3K2R g4h5 g7g6 d3g6 h6g6 h5g6',
  '1rbqkbn1/pp1pp1p1/7r/1Nn1P1p1/3p2Qp/1P1B4/PBP2PPP/R3K2R g4h5 g7g6 d3g6 h6g6 h5g6']
]
