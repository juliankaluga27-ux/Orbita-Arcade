import struct,hashlib,math
def I(*a):return struct.pack('<'+'I'*len(a),*a)
def B(*a):return struct.pack('>'+'I'*len(a),*a)
def pad(b,n=4):return b+b'\0'*(-len(b)%n)
def name(b):return b.encode().ljust(16,b'\0')
def make(info,bundle):
 code=[]; literals=[]; imports=[]; strings={}
 def pos():return 1280+len(code)*4
 def emit(*a):code.extend(a)
 def mov(r,v):emit(0xe1a00000+r*4096+v if type(v)==int else 0xe3a00000+r*4096+int(v))
 def addr(r,key):
  if isinstance(key,str):strings[key]=0
  literals.append((len(code),key,r))
  emit(0,0xe08f0000+r*4097)
 def call(n):
  if n not in imports:imports.append(n)
  addr(12,(n,));emit(0xe59cc000,0xe12fff3c)
 def cls(n):addr(0,n);call('objc_getClass')
 def sel(n):addr(0,n);call('sel_registerName');mov(1,0)
 def msg(obj,s,a=None,b=None):
  sel(s);mov(0,obj)
  for r,v in [(2,a),(3,b)]:
   if v!=None:
    if type(v)==str and not v.isdigit():addr(r,v)
    else:mov(r,v)
  call('objc_msgSend')
 def obj(n,s='alloc',a=None):cls(n);mov(8,0);msg(8,s,a)
 def ns(n):obj('NSString','stringWithUTF8String:',n)
 def start():emit(0xe92d43f0,0xe24dd01c)
 def end():emit(0xe28dd01c,0xe8bd83f0)
 start();mov(4,0);mov(5,1);call('objc_autoreleasePoolPush')
 cls('UIResponder');addr(1,'OrbitDelegate');mov(2,'0');call('objc_allocateClassPair');mov(6,0)
 sel('application:didFinishLaunchingWithOptions:');mov(0,6);addr(2,());addr(3,'c@:@@');call('class_addMethod')
 mov(0,6);call('objc_registerClassPair');ns('OrbitDelegate');mov(3,0);mov(2,'0');mov(1,5);mov(0,4);call('UIApplicationMain');end()
 delegate=pos();start()
 # Read the screen CGRect into stack slots 8..23 before creating either view.
 obj('UIScreen','mainScreen');mov(7,0);sel('bounds');mov(2,1);mov(1,7);emit(0xe28d0008);call('objc_msgSend_stret')
 def view(n,r):
  obj(n);mov(r,0);sel('initWithFrame:');mov(0,r)
  emit(0xe59d2008,0xe59d300c,0xe59dc010,0xe58dc000,0xe59dc014,0xe58dc004)
  call('objc_msgSend');mov(r,0)
 view('UIWindow',4);obj('UIViewController','new');mov(5,0)
 view('UIWebView',6);msg(6,'setAutoresizingMask:','18');msg(6,'scrollView');mov(7,0);msg(7,'setBounces:','0');msg(7,'setScrollEnabled:','0')
 msg(5,'setView:',6);msg(4,'setRootViewController:',5);msg(4,'makeKeyAndVisible')
 obj('NSBundle','mainBundle');mov(7,0);ns('index.html');mov(8,0);msg(7,'pathForResource:ofType:',8,'0');mov(7,0)
 obj('NSURL','fileURLWithPath:',7);mov(7,0);obj('NSURLRequest','requestWithURL:',7);mov(7,0);msg(6,'loadRequest:',7);mov(0,'1');end()
 pool=pos();base=pool+4*len(literals);s=b''
 for k in strings:strings[k]=base+len(s);s+=k.encode()+b'\0'
 for j,k,r in literals:
  pc=1280+j*4+8
  target=strings[k] if type(k)==str else (4096+4*imports.index(k[0]) if k else delegate)
  assert 0<pos()-pc<4096
  code[j]=0xe59f0000+r*4096+pos()-pc;emit((target-pc-4)&0xffffffff)
 data=I(*code)+s;assert len(data)<=2816
 libs=['/usr/lib/libSystem.B.dylib','/usr/lib/libobjc.A.dylib']+['/System/Library/Frameworks/'+n+'.framework/'+n for n in ('Foundation','UIKit')]
 def ordinal(n):return 4 if n=='UIApplicationMain' else 2
 bind=b''.join(bytes([16+ordinal(n),64])+b'_'+n.encode()+b'\x00\x51\x72'+bytes([4*i,144]) for i,n in enumerate(imports))+b'\0'
 st=b'\0';sy=b''
 for n in imports:sy+=I(len(st))+bytes([1,0,0,ordinal(n)])+I(0);st+=b'_'+n.encode()+b'\0'
 N=len(imports);ind=I(*range(N));link=pad(bind)+sy+ind+pad(st)
 off=8192+len(pad(bind));link=pad(link,16);sig=8192+len(link)
 ident=bundle.encode()+b'\0';h=lambda x:hashlib.sha1(x).digest()
 size=48+len(ident)+20*(1+math.ceil(sig/4096))
 def seg(n,v,z,o,l,p,sec=b''):return I(1,56+len(sec))+name(n)+I(v,z,o,l,p,p,len(sec)//68,0)+sec
 def section(n,m,o,l,t):return name(n)+name(m)+I(o+4096,l,o,2,0,0,t,0,0)
 def stringcmd(id,n,lib=False):
  x=pad(n.encode()+b'\0');return I(id,len(x)+(24 if lib else 12),24 if lib else 12)+(I(0,0x10000,0x10000) if lib else b'')+x
 cmds=[seg('__PAGEZERO',0,4096,0,0,0),seg('__TEXT',4096,4096,0,4096,5,section('__text','__TEXT',1280,len(data),0x80000400)),seg('__DATA',8192,4096,4096,4096,3,section('__nl_symbol_ptr','__DATA',4096,N*4,6)),seg('__LINKEDIT',12288,4096,8192,len(link)+size+20,1),I(0x80000022,48,0,0,8192,len(bind),0,0,0,0,0,0),I(2,24,off,N,off+len(sy)+len(ind),len(pad(st))),I(11,80,0,0,0,0,0,N,0,0,0,0,0,0,off+len(sy),N,0,0,0,0),stringcmd(14,'/usr/lib/dyld'),I(0x25,16,0x90000,0x90300),I(0x80000028,24,1280,0,0,0)]+[stringcmd(12,n,True) for n in libs]+[I(29,16,sig,size+20)]
 raw=(I(0xfeedface,12,9,2,len(cmds),sum(map(len,cmds)),0x200085)+b''.join(cmds)).ljust(1280,b' ')+data
 raw=raw.ljust(8192,b'\0')+link
 cd=B(0xfade0c02,size,0x20100,2,48+len(ident)+20,48,1,math.ceil(sig/4096),sig)+bytes([20,1,0,12])+B(0,0)+ident+h(info)+b''.join(h(raw[i:i+4096]) for i in range(0,sig,4096))
 assert len(cd)==size and len(raw)==sig
 return raw+B(0xfade0cc0,20+size,1,0,20)+cd
if __name__=='__main__':open('Orbit','wb').write(make(b'','pl.orbit.play'))
