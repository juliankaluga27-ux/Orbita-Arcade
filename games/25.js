games[25]=function(o){
  var words=['KARTA ROWER MOSTY PLAMA PIŁKA ZEGAR KONIE KWIAT WAGON TRAWA LAMPA KOTKI CHATA DRZWI PLAŻA LISEK MLEKO SZAFA OCEAN PALMA MASŁO PŁYTA SKLEP KLUCZ ZAMEK RYBAK PASEK MYSZY PTAKI ŚWIAT TARTA KREDY ŁAWKA GÓRKA ŁÓDKA NOCNY PŁOTY','APPLE HOUSE RIVER PLANT BREAD TRAIN CHAIR CROWN BEACH HORSE QUICK HEART GREEN LIGHT DREAM FLOOR WHALE STORM CLOUD SWEET POWER TABLE SOUND SPACE CHESS PAPER TRACK BROWN GRAPE BRUSH'][save.english?1:0].split(' ').filter(function(w){
    return w.length==5
  }),answer=words[(L+D*10)%words.length],rows=[],entry='',max=7-D,known={}
  function submit(){
    if(entry.length!=5)return say('Wpisz pięć liter.');
    var q=answer.split(''),r=[0,0,0,0,0];
    entry.split('').forEach(function(z,i){
      if(z==q[i]){
        q[i]='';
        r[i]=2
      }
    })
    entry.split('').forEach(function(z,i){
      var j=q.indexOf(z);
      if(!r[i]&&j>=0){
        r[i]=1;
        q[j]=''
      }
      known[z]=M.max(known[z]||0,r[i]+1)
    })
    rows.push([entry,r]);
    if(entry==answer)end(true);else if(rows.length==max){
      o.answer=answer;
      end(false)
    }
    entry=''
  }
  o.keep=function(){return [rows,entry,known]}
  o.restore=function(q){rows=q[0];entry=q[1];known=q[2]}
  o.hint=function(){
    var i=entry.length%5;
    entry=entry.slice(0,i)+answer[i];
    say('Litera '+(i+1)+' to '+answer[i])
  }
  o.draw=function(){
    o.info='Próba  '+M.min(max,rows.length+1)+' / '+max;
    var colors=['#495773',gold,mint]
    for(var i=0;i<max;i++)for(var j=0;j<5;j++){
      var r=rows[i],x=375+j*56,y=85+i*53;
      box(x,y,50,48,r?colors[r[1][j]]:'#32465f',7);
      txt(r?r[0][j]:i==rows.length?entry[j]||'':'',x+25,y+25,27,r&&r[1][j]?navy:white)
    }
    ;
    ['QWERTYUIOP','ASDFGHJKL','ZXCVBNM',save.english?'':'ĄĆĘŁŃÓŚŹŻ'].forEach(function(row,i){
      row.split('').forEach(function(v,j){
        var x=512-row.length*37+74*j,y=465+i*56;
        box(x,y,68,51,colors[known[v]-1]||'#2c4562',9);
        txt(v,x+34,y+26,26,known[v]>1?navy:white);
        hit(x,y,68,51,function(){
          if(entry.length<5)entry+=v
        })
      })
    })
    btn(179,695,169,54,save.english?'EN → PL':'PL → EN',function(){
      save.english=!save.english;
      persist();
      start()
    });
    btn(368,695,198,54,'Usuń',function(){
      entry=entry.slice(0,-1)
    });
    btn(585,695,267,54,'Sprawdź',submit,mint)
  }
}
