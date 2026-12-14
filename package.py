from pathlib import Path as P
from native import make
import zipfile,shutil,plistlib,base64,os,subprocess
bundle='pl.orbita.arcade'
base='Orbita-2.2-beta-armv7'
app=P('Payload/Orbita.app');app.mkdir(parents=True,exist_ok=True)
resources=['index.html','levels.js','play.js','interface.js','logic.js','chess.js','online.js','arcade.js','boot.js','icons.png','worlds.png','Icon.png','Icon@2x.png']
for f in resources:shutil.copy(f,app/f)
orientation=['UIInterfaceOrientationPortrait','UIInterfaceOrientationPortraitUpsideDown','UIInterfaceOrientationLandscapeLeft','UIInterfaceOrientationLandscapeRight']
info=dict(CFBundleExecutable='Orbita',CFBundleIdentifier=bundle,CFBundleDevelopmentRegion='pl',CFBundleName='Orbita',CFBundleDisplayName='Orbita Arcade',CFBundleVersion='4',CFBundleShortVersionString='2.2',CFBundleInfoDictionaryVersion='6.0',CFBundlePackageType='APPL',CFBundleSupportedPlatforms=['iPhoneOS'],LSRequiresIPhoneOS=True,MinimumOSVersion='9.0',UIRequiredDeviceCapabilities=['armv7'],UIDeviceFamily=[2],UIRequiresFullScreen=True,UIStatusBarHidden=True,UIViewControllerBasedStatusBarAppearance=False,UISupportedInterfaceOrientations=orientation,CFBundleIconFiles=['Icon.png','Icon@2x.png'])
info['UISupportedInterfaceOrientations~ipad']=orientation
info['CFBundleIcons~ipad']={'CFBundlePrimaryIcon':{'CFBundleIconFiles':['Icon']}}
data=plistlib.dumps(info);(app/'Info.plist').write_bytes(data)
(app/'Orbita').write_bytes(make(data,bundle));(app/'Orbita').chmod(0o755)
with zipfile.ZipFile(base+'.ipa','w',8) as z:
 for f in app.iterdir():z.write(f)
root=P('debroot');ctrl=root/'DEBIAN';ctrl.mkdir(parents=True,exist_ok=True)
shutil.copytree(app,root/'Applications/Orbita.app',dirs_exist_ok=True)
(ctrl/'control').write_text('''Package: pl.orbita.arcade
Name: Orbita Arcade
Version: 2.2~beta1
Architecture: iphoneos-arm
Maintainer: Orbita Arcade
Section: Games
Depends: firmware (>= 9.0)
Description: 29 offline games for iPad (ARMv7, Polish).
''')
for script in ['postinst','postrm']:
 f=ctrl/script;f.write_text('#!/bin/sh\nif command -v uicache >/dev/null 2>&1; then\n  su mobile -c uicache >/dev/null 2>&1 || uicache >/dev/null 2>&1 || true\nfi\nexit 0\n');f.chmod(0o755)
subprocess.run(['dpkg-deb','--root-owner-group','-Zgzip','-z9','--build',str(root),base+'.deb'],check=True)
html=P('index.html').read_text()
for f in ['levels.js','play.js','interface.js','logic.js','chess.js','online.js','arcade.js','boot.js']:html=html.replace('<script src="'+f+'"></script>','<script>'+P(f).read_text()+'</script>')
for f in ['icons.png','worlds.png']:html=html.replace("'"+f+"'","'data:image/png;base64,"+base64.b64encode(P(f).read_bytes()).decode()+"'")
P('Orbita-2.2.html').write_text(html)
with zipfile.ZipFile('Orbita-2.2-zrodla.zip','w',8) as z:
 for f in resources+['native.py','package.py','levels.py','icon.js','test.js','README.md','verify.py']:z.write(f)
