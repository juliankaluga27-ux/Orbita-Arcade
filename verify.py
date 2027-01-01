from pathlib import Path
import zipfile,struct,hashlib,subprocess,tarfile,io,plistlib
z=zipfile.ZipFile(next(Path('.').glob('Orbita*-Legacy-ARMv7.ipa')))
assert not z.testzip()
tar=tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['dpkg-deb','--fsys-tarfile',str(next(Path('.').glob('Orbita*-Legacy-ARMv7.deb')))])))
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
 assert modern_info['MinimumOSVersion']=='11.0' and modern_info['UIDeviceFamily']==[1,2]
 assert all(p+f'Icon-Phone@{density}x.png' in modern.namelist() for density in [2,3])
 modern_files={n:modern.read(n) for n in modern.namelist()}
 binary=modern.read(p+'Orbita')
 assert struct.unpack_from('<III',binary)==(0xfeedfacf,0x100000c,0)
 assert b'WKWebView' in binary and b'loadFileURL:allowingReadAccessToURL:' in binary and b'OrbtDelegate' in binary
 for path in z.namelist():
  if path not in [p+'Info.plist',p+'Orbita']:
   assert modern.read(path)==z.read(path)
 print('Modern ARM64 executable and assets OK')

# Run the ARM64 launcher with stand-in system calls that destroy volatile registers, as Apple's libraries may.
import unicorn as uc, unicorn.arm64_const as reg
import sign
assert b'\x25\0\0\0\x10\0\0\0\0\0\x0b\0' in binary, 'minimum iOS 11'
vm=uc.Uc(uc.UC_ARCH_ARM64,0)
vm.mem_map(0x100000,0x50000);vm.mem_write(0x100000,binary);vm.reg_write(reg.UC_ARM64_REG_SP,0x14f000)
for i in range(8):vm.mem_write(0x108000+8*i,struct.pack('<Q',0x120000+4*i))
def text(address):return bytes(vm.mem_read(address,120)).split(b'\0')[0].decode()
methods={};calls=[];strings=[];started=[];kind=[0];last=[]
def system(vm,address,size,data):
 i=(address-0x120000)//4
 arg=[vm.reg_read(reg.UC_ARM64_REG_X0+n) for n in range(4)]
 if i==2:
  calls.append(text(arg[1]))
  if calls[-1]=='stringWithUTF8String:':strings.append(text(arg[2]))
  if calls[-1] in('impactOccurred','intValue'):last.append(calls[-1])
  if calls[-1]=='notificationOccurred:':last.append(arg[2])
 if i==7:vm.mem_write(arg[0]+1024,b'iPhone9,1\0')
 if i==4:methods[text(arg[1])]=arg[2]
 if i==6:started.append(1);vm.emu_stop();return
 for n in range(1,19):vm.reg_write(getattr(reg,f'UC_ARM64_REG_X{n}'),0xdead0000)
 vm.reg_write(reg.UC_ARM64_REG_X0,arg[0] if i==1 else kind[0] if i==2 and text(arg[1])=='intValue' else 0x130000)
 vm.reg_write(reg.UC_ARM64_REG_PC,vm.reg_read(reg.UC_ARM64_REG_LR))
vm.hook_add(uc.UC_HOOK_CODE,system,begin=0x120000,end=0x12001f)
vm.emu_start(0x104000,0x140000,count=10000)
assert started and set(methods)=={'application:didFinishLaunchingWithOptions:','window','setWindow:','userContentController:didReceiveScriptMessage:'}
vm.reg_write(reg.UC_ARM64_REG_LR,0x140000)
vm.emu_start(methods['application:didFinishLaunchingWithOptions:'],0x140000,count=10000)
assert vm.reg_read(reg.UC_ARM64_REG_PC)==0x140000 and vm.reg_read(reg.UC_ARM64_REG_X0)==1
assert calls[-1]=='loadFileURL:allowingReadAccessToURL:' and 'makeKeyAndVisible' in calls
print('ARM64 launch with mocked runtime OK',calls)
assert "window.orbitaDevice='" in strings and 'iPhone9,1' in strings and strings.index("window.orbitaDevice='")+1==strings.index('iPhone9,1')
assert calls.index('initWithSource:injectionTime:forMainFrameOnly:')<calls.index('addUserScript:')<calls.index('initWithFrame:configuration:')
print('ARM64 device model reaches the page OK')
assert calls.index('addScriptMessageHandler:name:')<calls.index('initWithFrame:configuration:')
# Vibrations: the message handler must pick the right generator for each kind.
for k,want in [(1,['intValue','impactOccurred']),(2,['intValue',0]),(3,['intValue',2]),(9,['intValue'])]:
 kind[0]=k;last.clear()
 vm.reg_write(reg.UC_ARM64_REG_LR,0x140000)
 for q in range(4):vm.reg_write(reg.UC_ARM64_REG_X0+q,0x130000)
 vm.emu_start(methods['userContentController:didReceiveScriptMessage:'],0x140000,count=10000)
 assert vm.reg_read(reg.UC_ARM64_REG_PC)==0x140000 and last==want,(k,last)
print('ARM64 vibrations OK')

# Every signed ARM64 package holds the files of the unsigned IPA and one valid ad hoc signature.
def check_signed(label,files):
 assert set(files)==set(modern_files),label
 assert all(files[n]==modern_files[n] for n in files if n!=p+'Orbita'),label
 print(label,'CDHash',sign.check(files[p+'Orbita'],files[p+'Info.plist']))
with zipfile.ZipFile(next(Path('.').glob('Orbita*-TrollStore.tipa'))) as tipa:
 check_signed('TrollStore',{n:tipa.read(n) for n in tipa.namelist()})
def control(deb,key):return subprocess.check_output(['dpkg-deb','-f',str(deb),key],text=True).strip()
versions={control(d,'Version') for d in Path('.').glob('Orbita*.deb')}
assert versions=={modern_info['CFBundleShortVersionString']+'~beta1'},versions
for label,arch,root in [('Modern-rootful','iphoneos-arm','./Applications/'),('Modern-rootless','iphoneos-arm64','./var/jb/Applications/')]:
 deb=next(Path('.').glob(f'Orbita*-{label}.deb'))
 assert control(deb,'Architecture')==arch and control(deb,'Package')=='pl.orbita.arcade.modern'
 tar=tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['dpkg-deb','--fsys-tarfile',str(deb)])))
 members=[m for m in tar.getmembers() if m.isfile()]
 assert all(m.name.startswith(root) and m.uid==0 for m in members)
 assert next(m for m in members if m.name.endswith('/Orbita')).mode&0o111
 check_signed(label,{'Payload/'+m.name[len(root):]:tar.extractfile(m).read() for m in members})
