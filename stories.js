var foxEpisodes=[
  [
    ['Na skraju lasu','Lisek Runo znalazł ślady prowadzące pod wysoką sosnę.'],
    ['Wietrzna ścieżka','Wiatr porwał lampion strażniczki lasu. Runo poszedł za ciepłym światłem.'],
    ['Nad potokiem','Lampion zatrzymał się na gałęzi nad wodą.'],
    ['Pomoc żaby','Żaba pokazała Runo kamienie, po których mógł przejść na drugi brzeg.'],
    ['Pod wielkim drzewem','Runo zdjął lampion z gałęzi i zabrał go z powrotem.'],
    ['Światło na dobranoc','Strażniczka zawiesiła lampion przy ścieżce. W lesie znów było jasno.']
  ],[
    ['Po deszczu','Woda zniosła mostek. Jeż po drugiej stronie czekał na pomoc.'],
    ['Szukamy desek','Runo odnalazł trzy stare deski obok leśnego warsztatu.'],
    ['Pierwsza próba','Jedna deska odpłynęła. Runo odsunął się od brzegu i pomyślał.'],
    ['Lina od bobra','Bóbr przyniósł linę. Razem związali deski na suchej ziemi.'],
    ['Gotowy mostek','Przenieśli mostek nad wąski strumień. Jeż powoli przeszedł na drugą stronę.'],
    ['Piknik przy wodzie','Przyjaciele usiedli na polanie. Jutro sprawdzą, czy mostek nadal jest mocny.']
  ]
]
function foxScene(episode,seconds){
  var chapter=F(seconds/20),t=(seconds%20)/20,text=foxEpisodes[episode][chapter]
  var evening=episode==0&&chapter>=4
  box(0,0,960,535,grad(0,535,evening?'#35385d':episode?'#9cc8ce':'#a3d8d1',evening?'#cd9094':'#eae0ba'))
  dot(791,95,evening?38:52,evening?'#ffe9a4':'#fff2b7')
  for(var i=0;i<5;i++){
    var cloud=(i*252+seconds*4)%1210-115
    dot(cloud,88+i%3*26,24,'rgba(250,248,237,.56)')
    box(cloud-45,89+i%3*26,116,22,'rgba(250,248,237,.56)',10)
  }
  for(i=0;i<10;i++){
    var x=i*113-20,h=130+i%3*48
    box(x+27,346-h,17,h,'#6a655b',7)
    dot(x+35,285-h,48,evening?'#454e64':'#62968d')
    dot(x+6,310-h,38,evening?'#444962':'#70a699')
  }
  box(0,332,960,204,evening?'#4b6269':'#7a9d77')
  var river=(episode&&chapter!=1)||!episode&&chapter>=2&&chapter<=4
  if(river){
    box(582,334,145,201,'#487da6',16)
    for(i=0;i<8;i++){
      var y=350+(i*29+seconds*17)%173
      line(591+i%2*34,y,652+i%3*17,y,'rgba(204,244,253,.64)',4)
    }
  }
  var fx=126+t*489,fy=388+sin(t*12*PI)*5
  if(!episode){
    if(chapter==2||chapter==3||chapter==4){
      fx=chapter==3?400+t*369:323+t*176
      for(i=0;i<4;i++)dot(591+i*41,403-i%2*12,18,'#b3b0a4')
    }
    if(chapter>=1){
      var lx=chapter==1?655+t*98:chapter==4?fx+61:chapter==5?449:745
      var ly=chapter==1?140+sin(seconds*.7)*40:chapter==4?fy-32:204
      dot(lx,ly,33,'rgba(255,221,94,.22)')
      box(lx-15,ly-18,30,37,'#e5a645',7,navy)
      box(lx-8,ly-12,16,24,'#ffec9c',4)
    }
    if(chapter==3){dot(753,410,19,'#348961');dot(747,399,7,mint);dot(760,399,7,mint)}
  }else{
    if(chapter==1||chapter==3)for(i=0;i<3;i++)box(483+i*23,382+i*12,150,12,'#865943',4)
    if(chapter==2)box(594,351+t*99,89,13,'#865943',4)
    if(chapter>=4)for(i=0;i<8;i++)box(562+i*22,392,20,38,'#b07b56',4)
    if(chapter>=4)fx=385+t*422
    var hx=chapter>=4?732+t*90:809
    dot(hx,407,23,'#533e43');dot(hx+14,409,13,'#d7aa82');dot(hx+19,406,3,navy)
    if(chapter==3){dot(693,408,25,'#835f49');dot(701,391,18,'#a68365');box(695,405,15,8,white,2)}
  }
  sprite(10,fx,fy,111,sin(t*12*PI)*.04)
  box(0,451,960,84,'rgba(12,21,34,.86)')
  txt(text[0],29,476,23,gold,'left',910)
  txt(text[1],29,508,22,white,'left',910)
}
