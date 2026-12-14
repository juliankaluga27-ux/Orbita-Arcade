from pathlib import Path
from native import make
import base64
import plistlib
import shutil
import subprocess
import zipfile
from io import BytesIO
from PIL import Image

version = '3.3.1'
build = '9'
bundle = 'pl.orbita.arcade'
base = f'Orbita-{version}-Legacy-ARMv7'
modern = f'Orbita-{version}-Modern-ARM64-unsigned'
core = ['index.html', 'play.js', 'interface.js', 'extras.js', 'online.js', 'boot.js']
lazy_scripts = ['stories.js'] + [f'games/{i}.js' for i in range(32)]
images = [str(path) for path in sorted(Path('assets').glob('*'))]
resources = core + lazy_scripts + images + ['Icon.png', 'Icon@2x.png']

orientations = [
    'UIInterfaceOrientationPortrait', 'UIInterfaceOrientationPortraitUpsideDown',
    'UIInterfaceOrientationLandscapeLeft', 'UIInterfaceOrientationLandscapeRight',
]
info = dict(
    CFBundleExecutable='Orbita', CFBundleIdentifier=bundle, CFBundleDevelopmentRegion='pl',
    CFBundleName='Orbita', CFBundleDisplayName='Orbita Arcade', CFBundleVersion=build,
    CFBundleShortVersionString=version, CFBundleInfoDictionaryVersion='6.0',
    CFBundlePackageType='APPL', CFBundleSupportedPlatforms=['iPhoneOS'],
    LSRequiresIPhoneOS=True, MinimumOSVersion='9.0', UIRequiredDeviceCapabilities=['armv7'],
    UIDeviceFamily=[2], UIRequiresFullScreen=True, UIStatusBarHidden=True,
    UIViewControllerBasedStatusBarAppearance=False, UISupportedInterfaceOrientations=orientations,
    CFBundleIconFiles=['Icon.png', 'Icon@2x.png'],
)
info['UISupportedInterfaceOrientations~ipad'] = orientations
info['CFBundleIcons~ipad'] = {'CFBundlePrimaryIcon': {'CFBundleIconFiles': ['Icon']}}

app = Path('Payload/Orbita.app')
for rel in resources:
    dest = app / rel
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(rel, dest)
data = plistlib.dumps(info)
(app / 'Info.plist').write_bytes(data)
(app / 'Orbita').write_bytes(make(data, bundle))
(app / 'Orbita').chmod(0o755)
with zipfile.ZipFile(base + '.ipa', 'w', 8) as archive:
    for rel in resources + ['Info.plist', 'Orbita']:
        archive.write(app / rel)

root = Path('debroot')
control = root / 'DEBIAN'
control.mkdir(parents=True, exist_ok=True)
shutil.copytree(app, root / 'Applications/Orbita.app', dirs_exist_ok=True)
(control / 'control').write_text(f'''Package: pl.orbita.arcade
Name: Orbita Arcade
Version: {version}~beta1
Architecture: iphoneos-arm
Maintainer: Orbita Arcade
Section: Games
Depends: firmware (>= 9.0)
Description: Arcade games for iPad (ARMv7, Polish).
''')
for script in ['postinst', 'postrm']:
    path = control / script
    path.write_text('#!/bin/sh\nif command -v uicache >/dev/null 2>&1; then\n  su mobile -c uicache >/dev/null 2>&1 || uicache >/dev/null 2>&1 || true\nfi\nexit 0\n')
    path.chmod(0o755)
subprocess.run(['dpkg-deb', '--root-owner-group', '-Zgzip', '-z9', '--build', str(root), base + '.deb'], check=True)

modern_info = dict(
    info, MinimumOSVersion='15.0', UIRequiredDeviceCapabilities=['arm64'],
    UIDeviceFamily=[1, 2], UILaunchScreen={},
    UISupportedInterfaceOrientations=[orientations[0], orientations[2], orientations[3]],
    CFBundleIconFiles=['Icon-Phone'],
    CFBundleIcons={'CFBundlePrimaryIcon': {'CFBundleIconFiles': ['Icon-Phone']}},
)
with zipfile.ZipFile(modern + '.ipa', 'w', 8) as archive:
    for rel in resources:
        archive.write(app / rel)
    with Image.open('Icon@2x.png') as icon:
        for density in [2, 3]:
            png = BytesIO()
            icon.resize((60 * density, 60 * density), Image.Resampling.LANCZOS).save(png, 'PNG')
            archive.writestr(str(app / f'Icon-Phone@{density}x.png'), png.getvalue())
    archive.writestr(str(app / 'Info.plist'), plistlib.dumps(modern_info))
    entry = zipfile.ZipInfo(str(app / 'Orbita'))
    entry.external_attr = 0o100755 << 16
    entry.compress_type = zipfile.ZIP_DEFLATED
    archive.writestr(entry, Path('modern-arm64.macho').read_bytes())

html = Path('index.html').read_text()
for script in core[1:]:
    html = html.replace(f'<script src="{script}"></script>',
                        '<script>' + Path(script).read_text() + '</script>')
payload = []
for path in lazy_scripts + images:
    if path.endswith('.js'):
        content = Path(path).read_text()
        assert '</script' not in content.lower()
    else:
        mime = 'png' if path.endswith('.png') else 'jpeg'
        content = f'data:image/{mime};base64,' + base64.b64encode(Path(path).read_bytes()).decode('ascii')
    payload.append(f'<script type="text/plain" id="payload-{path}">{content}</script>')
Path(f'Orbita-{version}.html').write_text(html.replace('<!--BundledResources-->', '\n'.join(payload)))

with zipfile.ZipFile(f'Orbita-{version}-zrodla.zip', 'w', 8) as archive:
    for rel in resources + ['native.py', 'modern.c', 'modern-arm64.macho', 'package.py', 'test.js', 'check_proca.cjs', 'unblock-generator.cpp', 'README.md', 'verify.py']:
        archive.write(rel)
