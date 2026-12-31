games[59]=function(o){
  var q=frameBoards[L+D*10],N=q[0],S=F(620/N),X=512-N*S/2,b=board(N,N,S,X,104),sol=q[1].split('').map(Number),cage=q[2],a=seq(N*N,function(){return 0}),sel=-1,hist=[],fixed={}
  var sums={},first={}
  for(var i=0;i<N*N;i++){
    var k=cage.charAt(i)
    sums[k]=(sums[k]||0)+sol[i]
    if(first[k]===undefined)first[k]=i
  }
  // Fields that break a rule: a digit twice in a row, column or frame, or a full frame with a wrong sum.
  function bad(i){
    if(!a[i])return false
    var sum=0,full=true
    for(var j=0;j<N*N;j++){
      var same=cage.charAt(j)==cage.charAt(i)
      if(same){sum+=a[j];if(!a[j])full=false}
      if(j!=i&&a[j]==a[i]&&(same||j%N==i%N||F(j/N)==F(i/N)))return true
    }
    return full&&sum!=sums[cage.charAt(i)]
  }
  function write(v){
    if(sel<0||fixed[sel]||a[sel]==v)return
    hist.push([sel,a[sel]])
    a[sel]=v
    if(a.join()==sol.join())end(true)
  }
  o.probe=function(){return {a:a,sol:sol,cell:function(i){return [b.x(i),b.y(i)]}}}
  o.write=write
  o.keep=function(){return [a,hist,fixed]}
  o.restore=function(q){a=q[0];hist=q[1];fixed=q[2]}
  o.input=function(t,x,y){if(!t)sel=b.at(x,y)}
  o.hint=function(){
    var i=sel>=0&&a[sel]!=sol[sel]?sel:-1
    for(var j=0;i<0&&j<N*N;j++)if(a[j]!=sol[j])i=j
    if(i<0)return
    sel=i
    write(sol[i])
    fixed[i]=1
  }
  o.draw=function(){
    o.info='Puste pola  '+a.filter(function(v){return !v}).length
    b.base()
    a.forEach(function(v,i){
      var x=b.x(i),y=b.y(i),k=cage.charAt(i),h=S/2-7
      box(x-S/2+1.5,y-S/2+1.5,S-3,S-3,i==sel?'#ffe08a':['#fdf1d8','#dceff5','#e9e2fb','#ddf3dc'][k.charCodeAt(0)%4],5)
      if(v)txt(v,x,y+5,S*.48,bad(i)?'#db2240':fixed[i]?'#087f71':navy)
      if(first[k]==i)txt(sums[k],x-S/2+13,y-S/2+23,22,'#8a2f4d','left')
      // The frame follows every side where a neighbour belongs to another group.
      if(i%N==0||cage.charAt(i-1)!=k)line(x-h,y-h,x-h,y+h,'#8a2f4d',3)
      if(i%N==N-1||cage.charAt(i+1)!=k)line(x+h,y-h,x+h,y+h,'#8a2f4d',3)
      if(i<N||cage.charAt(i-N)!=k)line(x-h,y-h,x+h,y-h,'#8a2f4d',3)
      if(i>=N*N-N||cage.charAt(i+N)!=k)line(x-h,y+h,x+h,y+h,'#8a2f4d',3)
    })
    digitPad(N,write,function(){
      var last=hist.pop()
      if(last){sel=last[0];a[sel]=last[1]}
    })
  }
}
// Boards from logic-generator.js, each with one solution unless the game accepts any.
var frameBoards=[[4,"4123321414322341","keecgijjgidaffhb"],[4,"1234341241232341","jgidhgabhffchfee"],[4,"2143123443213412","jcggjeehbdiaffik"],[4,"3241413213242413","jgffjgdechdebhia"],[4,"2314423114233142","cajfdghfdghedibe"],[4,"1234314224134321","eeddeffajbiichgg"],[4,"4132342123141243","ibccffhhfeadgeed"],[4,"4123341212342341","gbffgeaigehcddhc"],[4,"3142421324311324","eggbeccfhhadiidd"],[4,"3124431212432431","bbbfaggdccgdeehd"],[5,"1432525431321545124343512","ffeeefikbdiihhdgcjjlggjal"],[5,"1425352314314252354145132","llhbgkkhggiimadiffcdjjeee"],[5,"4253121345154235321434152","jbmkfgghkfaghiileeddlcnnd"],[5,"4251334152532411532421435","jjjkheecchfagghfdgbifddii"],[5,"2435152413132454153235124","eeakkefdicffdichjjglhhbgg"],[5,"4513223541342151245351324","jjddclkkdclbmaceggfheiifh"],[5,"2154345312521343425113425","fffjabbbjclikhcdiehcdiegg"],[5,"2435112435315425321445123","hhiffhiikceeddcebjagbbjgg"],[5,"2413542351534121524331524","kgbbbfgghhfaleefddeiccjji"],[5,"4213521543143523542153214","ahhkjaafjjbbfccebdggeddig"],[6,"631452526314143625354261412536265143","iigpjjeeghbrdcahmrdknnmmkkllffsooqqq"],[6,"632514521436345261263145154623416352","qiiahhggemmcllebkkplendkpjfndojjffoo"],[6,"634125542613426351315246261534153462","nigggknifhhkllfhbklaecjjmdeoppddeooq"],[6,"426513312456543261231645165324654132","kkejbokiecmoqiecmdqgggadnnllrdppffhh"],[6,"421563316254165432543126234615652341","ddnneefffoehggblhhgmallcpmiijcpmkkjc"],[6,"624315436521562143251436143652315264","kkkdnnbaddeqfclleqfcclggmmhhiipphjjo"],[6,"146523625134513462361245234651452316","fffccenjgcbeajgbbmojhhllokkhddokiiid"],[6,"635214524163162435246351351642413526","kogpffkogcefajjceeljichnlmidhnlbbddn"],[6,"261534154326413265642153536412325641","cifffpciikkklljjoogggjembhhaembbdden"],[6,"154362563214642531315426421653236145","eedmmmiddoaaiggfhjikkfhjlknpcbllnccb"]]
