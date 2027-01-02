from pathlib import Path
from native import make
import sign
import base64
import json
import plistlib
import shutil
import subprocess
import tempfile
import zipfile
from io import BytesIO
from PIL import Image

version = '5.3'
build = '29'
bundle = 'pl.orbita.arcade'
# The application compares this number with the newest release.
assert f"var appVersion='{version}'" in Path('settings.js').read_text(encoding='utf-8')
base = f'Orbita-{version}-Legacy-ARMv7'
modern = f'Orbita-{version}-Modern-ARM64-unsigned'
core = ['index.html', 'play.js', 'interface.js', 'extras.js', 'settings.js', 'menu.js', 'goals.js', 'live.js', 'account.js', 'boot.js']
lazy_scripts = ['online.js', 'kid.js', 'cards.js', 'words.js', 'clues.js', 'english.js', 'stories.js', 'engine.js', 'stockfish.js', 'draughts-endgames.js', 'big.js'] + [f'games/{i}.js' for i in range(100) if i not in (87, 88, 89)]
# Games in 3D need a faster device, so the ARMv7 packages go without them.
heavy_scripts = ['space3d.js', 'games/87.js', 'games/88.js', 'games/89.js']
images = [str(path) for path in sorted(Path('assets').glob('*'))]
# Stockfish stays unchanged in its own folder. One script carries both files, because pages opened from disk cannot fetch.
stockfish = Path('stockfish')
for source, target in [('stockfish-19-lite-single', 'data.js'), ('stockfish-10', 'data10.js')]:
    (stockfish / target).write_text('var stockfishFiles=' + json.dumps({
        'js': (stockfish / f'{source}.js').read_text(encoding='utf-8'),
        'wasm': base64.b64encode((stockfish / f'{source}.wasm').read_bytes()).decode('ascii'),
    }, ensure_ascii=False).replace('</', '<\\/') + '\n', encoding='utf-8')
Path('draughts-endgames.js').write_text(
    "var draughtsEndgames='" + base64.b64encode(Path('draughts-endgames.bin').read_bytes()).decode('ascii') + "'\n")
# Only for 64-bit devices; the ARMv7 packages keep the Orbita engine alone.
modern_only = ['stockfish/data.js', 'stockfish/data10.js', 'stockfish/Copying.txt', 'stockfish/README.md'] + heavy_scripts
resources = core + lazy_scripts + images + ['Icon.png', 'Icon@2x.png']

orientations = [
    'UIInterfaceOrientationPortrait', 'UIInterfaceOrientationPortraitUpsideDown',
    'UIInterfaceOrientationLandscapeLeft', 'UIInterfaceOrientationLandscapeRight',
]
info = dict(
    CFBundleExecutable='Orbita', CFBundleIdentifier=bundle, CFBundleDevelopmentRegion='pl', CFBundleLocalizations=['pl', 'en'],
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
Depends: firmware (>= 9.0), firmware (<< 11.0)
Conflicts: pl.orbita.arcade.modern
Description: 94 gry arcade, logiczne, karciane i planszowe po polsku i angielsku. Wersja ARMv7 dla iPada z iOS 9-10.
 Duże gry z zapisem postępu: RPG, budowanie talii, platformówka, miasto, kolej, strategia i fabryka.
 Działa bez internetu. Szachy, warcaby oraz kółko i krzyżyk mają też tryb online.
''', encoding='utf-8')
for script in ['postinst', 'postrm']:
    path = control / script
    path.write_text('#!/bin/sh\nif command -v uicache >/dev/null 2>&1; then\n  su mobile -c uicache >/dev/null 2>&1 || uicache >/dev/null 2>&1 || true\nfi\nexit 0\n')
    path.chmod(0o755)
subprocess.run(['dpkg-deb', '--root-owner-group', '-Zgzip', '-z9', '--build', str(root), base + '.deb'], check=True)

# iOS 11-13 ignores UILaunchScreen. Without launch images it would letterbox the app on newer screens.
launch = [(320, 568, [2]), (375, 667, [2]), (414, 736, [3]), (375, 812, [3]), (414, 896, [2, 3]),
          (768, 1024, [1, 2]), (834, 1112, [2]), (834, 1194, [2]), (1024, 1366, [2])]
modern_info = dict(
    info, MinimumOSVersion='11.0', UIRequiredDeviceCapabilities=['arm64'],
    UIDeviceFamily=[1, 2], UILaunchScreen={},
    UILaunchImages=[dict(
        UILaunchImageName=f'Launch-{w}x{h}', UILaunchImageSize=f'{{{w}, {h}}}',
        UILaunchImageOrientation=side, UILaunchImageMinimumOSVersion='11.0')
        for w, h, _ in launch for side in ('Portrait', 'Landscape')],
    UISupportedInterfaceOrientations=[orientations[0], orientations[2], orientations[3]],
    CFBundleIconFiles=['Icon-Phone', 'Icon-Pad'],
    CFBundleIcons={'CFBundlePrimaryIcon': {'CFBundleIconFiles': ['Icon-Phone']}},
)
modern_info['CFBundleIcons~ipad'] = {'CFBundlePrimaryIcon': {'CFBundleIconFiles': ['Icon-Pad']}}


def png(image):
    data = BytesIO()
    image.save(data, 'PNG')
    return data.getvalue()


modern_files = {rel: Path(rel).read_bytes() for rel in resources + modern_only}
with Image.open('Icon@2x.png') as icon:
    for name, size in [('Icon-Phone@2x', 120), ('Icon-Phone@3x', 180), ('Icon-Pad', 76), ('Icon-Pad@2x', 152)]:
        modern_files[name + '.png'] = png(icon.resize((size, size), Image.Resampling.LANCZOS))
for w, h, scales in launch:
    for k in scales:
        suffix = f'@{k}x' if k > 1 else ''
        modern_files[f'Launch-{w}x{h}{suffix}.png'] = png(Image.new('RGB', (w * k, h * k), '#0c1729'))
modern_files['Info.plist'] = plistlib.dumps(modern_info)
modern_files['Orbita'] = Path('modern-arm64.macho').read_bytes()
# Jailbreaks and TrollStore take an ad hoc signature. Feather and similar tools sign the plain IPA themselves.
signed_files = dict(modern_files, Orbita=sign.adhoc(modern_files['Orbita'], modern_files['Info.plist'], bundle))


def write_ipa(path, files):
    with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as archive:
        for rel, content in files.items():
            entry = zipfile.ZipInfo(str(app / rel))
            entry.external_attr = (0o100755 if rel == 'Orbita' else 0o100644) << 16
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, content)


def write_modern_deb(label, architecture, directory, minimum):
    location = f'/{directory}/Orbita.app'
    with tempfile.TemporaryDirectory() as work:
        root = Path(work)
        for rel, content in signed_files.items():
            dest = root / directory / 'Orbita.app' / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(content)
            dest.chmod(0o755 if rel == 'Orbita' else 0o644)
        control = root / 'DEBIAN'
        control.mkdir()
        (control / 'control').write_text(f'''Package: {bundle}.modern
Name: Orbita Arcade
Version: {version}~beta1
Architecture: {architecture}
Maintainer: Orbita Arcade
Section: Games
Depends: firmware (>= {minimum})
Conflicts: {bundle}
Replaces: {bundle}
Installed-Size: {sum(map(len, signed_files.values())) // 1024 + 1}
Description: 97 gier arcade, logicznych, karcianych i planszowych po polsku i angielsku. Wersja ARM64 na iPhone'a i iPada.
 Duże gry z zapisem postępu oraz gry 3D dla iPhone'a 7 i nowszych urządzeń.
 Działa bez internetu. Szachy, warcaby oraz kółko i krzyżyk mają też tryb online.
''', encoding='utf-8')
        (control / 'postinst').write_text(
            f'#!/bin/sh\nuicache -p {location} >/dev/null 2>&1 || uicache -a >/dev/null 2>&1 || uicache >/dev/null 2>&1 || true\nexit 0\n')
        (control / 'postrm').write_text(
            f'#!/bin/sh\ncase "$1" in\n  remove|purge) uicache -u {location} >/dev/null 2>&1 || uicache -a >/dev/null 2>&1 || uicache >/dev/null 2>&1 || true;;\nesac\nexit 0\n')
        for path in root.rglob('*'):
            if path.is_dir() or path.name in ('postinst', 'postrm'):
                path.chmod(0o755)
        root.chmod(0o755)
        subprocess.run(['dpkg-deb', '--root-owner-group', '-Zgzip', '-z9', '--build', str(root),
                        f'Orbita-{version}-{label}.deb'], check=True)


write_ipa(modern + '.ipa', modern_files)
write_ipa(f'Orbita-{version}-TrollStore.tipa', signed_files)
write_modern_deb('Modern-rootful', 'iphoneos-arm', 'Applications', '11.0')
write_modern_deb('Modern-rootless', 'iphoneos-arm64', 'var/jb/Applications', '15.0')

html = Path('index.html').read_text()
for script in core[1:]:
    html = html.replace(f'<script src="{script}"></script>',
                        '<script>' + Path(script).read_text() + '</script>')
payload = []
for path in lazy_scripts + heavy_scripts + ['stockfish/data.js', 'stockfish/data10.js'] + images:
    if path.endswith('.js'):
        content = Path(path).read_text()
        assert '</script' not in content.lower()
    else:
        mime = 'png' if path.endswith('.png') else 'jpeg'
        content = f'data:image/{mime};base64,' + base64.b64encode(Path(path).read_bytes()).decode('ascii')
    payload.append(f'<script type="text/plain" id="payload-{path}">{content}</script>')
Path(f'Orbita-{version}.html').write_text(html.replace('<!--BundledResources-->', '\n'.join(payload)))

with zipfile.ZipFile(f'Orbita-{version}-zrodla.zip', 'w', 8) as archive:
    for rel in resources + modern_only + ['stockfish/stockfish-19-lite-single.js', 'stockfish/stockfish-19-lite-single.wasm', 'stockfish/stockfish-10.js', 'stockfish/stockfish-10.wasm', 'draughts-endgames.bin', 'draughts-endgames.cpp', 'solitaire-deals.js', 'puzzle-generator.js', 'test_offline.js', 'test_setup.js', 'test_endgames.js', 'test_settings.js', 'native.py', 'modern.c', 'modern-arm64.macho', 'build_modern.py', 'sign.py', 'package.py', 'test.js', 'test_games.js', 'test_engine.js', 'test_exit.js', 'test_bots.js', 'test_new.js', 'test_stockfish.js', 'test_logic.js', 'test_kid.js', 'test_clock.js', 'test_big.js', 'test_live.js', 'test_account.js', 'inkdeck-positions.json', 'logic-generator.js', 'check_proca.cjs', 'unblock-generator.cpp', 'README.md', 'verify.py']:
        archive.write(rel)
