from pathlib import Path
import zipfile,struct,hashlib,subprocess,tarfile,io,plistlib
z=zipfile.ZipFile(next(Path('.').glob('Orbita*-Legacy-ARMv7.ipa')))
assert not z.testzip()
tar=tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['dpkg-deb','--fsys-tarfile',str(next(Path('.').glob('Orbita*.deb')))])))
for n in z.namelist():
 f=tar.getmember(n.replace('Payload','./Applications'))
 assert tar.extractfile(f).read()==z.read(n)
 if n.endswith('/Orbita'):assert f.mode&0o111 and z.getinfo(n).external_attr>>16&0o111
p='Payload/Orbita.app/'
info=z.read(p+'Info.plist')
assert plistlib.loads(info)['UIDeviceFamily']==[2]
raw=z.read(p+'Orbita')
def u(i):return struct.unpack_from('<I',raw,i)[0]
assert (u(0),u(4),u(8),u(12))==(0xfeedface,12,9,2)
j=28
for _ in range(u(16)):
 if u(j)==29:off=u(j+8);assert off+u(j+12)==len(raw)
 if u(j)==0x80000028:main=u(j+8)
 if u(j)==0x80000022:bind=u(j+16)
 j+=u(j+4)
assert j==28+u(20) and j<main
cd=raw[off+20:];magic,size,version,flags,h,ident,special,n,lim=struct.unpack_from('>9I',cd)
assert magic==0xfade0c02 and size==len(cd) and lim==off and cd[h-20:h]==hashlib.sha1(info).digest()
assert cd[h:]==b''.join(hashlib.sha1(raw[i:min(off,i+4096)]).digest() for i in range(0,off,4096))
imp={}
while raw[bind]:
 assert raw[bind+1]==64
 e=raw.index(0,bind+2);assert raw[e+1:e+3]==bytes([81,114])
 imp[4096+raw[e+3]]=raw[bind+3:e].decode();bind=e+5
def string(x):return raw[x:raw.index(0,x)].decode()
def trace(pc,width,height):
 r=[0]*16;args={};messages=[]
 while True:
  w=u(pc);d=(w>>12)&15;s=w&15;r[15]=pc+8;pc+=4
  if w in [0xe92d43f0,0xe24dd01c,0xe28dd01c]:continue
  if w==0xe8bd83f0:break
  if w>>16==0xe59f:r[d]=u(r[15]+(w&4095))
  elif w>>16==0xe08f:r[d]=(r[15]+r[s])%2**32
  elif w>>16==0xe1a0:r[d]=r[s]
  elif w>>16==0xe3a0:r[d]=w&255
  elif w>>20 in [0xe30,0xe34]:
   v=((w>>4)&61440)+(w&4095);r[d]=v if w>>20==0xe30 else (r[d]&65535)+(v<<16)
  elif w==0xe28d0008:r[0]=8
  elif w>>16==0xe59d:r[d]=args[w&4095]
  elif w>>16==0xe58d:args[w&4095]=r[d]
  elif w==0xe59cc000:r[12]=imp[r[12]]
  elif w==0xe12fff3c:
   fn=r[12];result='object'
   if fn in ['objc_getClass','sel_registerName']:result=string(r[0])
   if fn=='class_addMethod':
    assert r[1]=='application:didFinishLaunchingWithOptions:'
    callback=r[2]
   if fn=='UIApplicationMain':
    assert r[3]=='OrbitDelegate'
    return trace(callback,width,height)
   if fn=='objc_msgSend_stret':
    assert r[0]==8 and r[2]=='bounds'
    args.update({8:0,12:0,16:width,20:height})
   if fn=='objc_msgSend':
    messages.append(r[1])
    if r[1]=='initWithFrame:':assert (r[2],r[3],args[0],args[4])==(0,0,width,height)
    if r[1]=='stringWithUTF8String:':result=string(r[2])
    if r[1]=='pathForResource:ofType:':assert r[2]=='index.html' and r[3]==0
   r[:4]=[result,None,None,None]
  else:raise ValueError(hex(w))
 assert r[0]==1 and messages[-1]=='loadRequest:' and 'makeKeyAndVisible' in messages
 print('ARMv7 trace with mocked runtime OK',messages)
trace(main,0x44800000,0x44400000)
trace(main,0x44400000,0x44800000)
assert len(plistlib.loads(info)['UISupportedInterfaceOrientations~ipad'])==4
print('Signature hashes, archives, metadata OK')

with zipfile.ZipFile(next(Path('.').glob('Orbita*-Modern-ARM64-unsigned.ipa'))) as modern:
 assert modern.testzip() is None
 modern_info=plistlib.loads(modern.read(p+'Info.plist'))
 assert modern_info['MinimumOSVersion']=='15.0' and modern_info['UIDeviceFamily']==[1,2]
 assert all(p+f'Icon-Phone@{density}x.png' in modern.namelist() for density in [2,3])
 binary=modern.read(p+'Orbita')
 assert struct.unpack_from('<III',binary)==(0xfeedfacf,0x100000c,0)
 assert b'WKWebView' in binary and b'loadFileURL:allowingReadAccessToURL:' in binary and b'OrbtDelegate' in binary
 for path in z.namelist():
  if path not in [p+'Info.plist',p+'Orbita']:
   assert modern.read(path)==z.read(path)
 print('Modern ARM64 executable and assets OK')
