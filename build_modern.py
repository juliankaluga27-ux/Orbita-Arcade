"""Compile modern.c and wrap it in an unsigned ARM64 Mach-O for iOS 11 and later.

Needs clang and ld.lld. The result, modern-arm64.macho, is committed, so package.py works without a compiler.
"""
import hashlib
import struct
import subprocess
import tempfile
from pathlib import Path

BASE = 1 << 32
LINK_SCRIPT = '''ENTRY(entry)
SECTIONS {
 . = 0x4000;
 .text : { *(.entry) *(.text*) *(.rodata*) }
 api = 0x8000;
 .about 0x8100 (NOLOAD) : { *(.about) }
 /DISCARD/ : { *(.eh_frame*) *(.comment*) *(.note*) }
}
'''


def compile_code():
    with tempfile.TemporaryDirectory() as work:
        obj, script, out = (Path(work, name) for name in ('m.o', 'm.ld', 'm.bin'))
        script.write_text(LINK_SCRIPT)
        # x18 belongs to the system in Apple's ABI. A generic ELF target would otherwise use it.
        subprocess.run(['clang', '-target', 'aarch64-none-elf', '-ffixed-x18', '-Oz', '-ffreestanding',
                        '-fno-stack-protector', '-fpie', '-fno-unwind-tables', '-fno-asynchronous-unwind-tables',
                        '-w', '-c', 'modern.c', '-o', obj], check=True)
        subprocess.run(['ld.lld', '-T', script, '--oformat=binary', obj, '-o', out], check=True)
        return out.read_bytes()


def ints(*values):
    return struct.pack(f'<{len(values)}I', *values)


def pad(data, size=8):
    return data + b'\0' * (-len(data) % size)


def command(kind, body):
    body = pad(body)
    return ints(kind, len(body) + 8) + body


def segment(name, address, size, offset, length, protection, section=None):
    body = struct.pack('<16s4Q4I', name.encode(), address, size, offset, length,
                       protection, protection, int(bool(section)), 0)
    if section:
        title, start, count, flags = section
        body += struct.pack('<16s16s2Q8I', title.encode(), name.encode(), BASE + start, count,
                            start, 3, 0, 0, flags, 0, 0, 0)
    return command(0x19, body)


def build():
    code = compile_code()
    assert len(code) <= 0x4000
    imports = [(2, name) for name in ('objc_getClass', 'sel_registerName', 'objc_msgSend', 'objc_allocateClassPair',
                                      'class_addMethod', 'objc_registerClassPair')] + [(3, 'UIApplicationMain'), (1, 'uname')]
    libraries = ['/usr/lib/libSystem.B.dylib', '/usr/lib/libobjc.A.dylib'] + [
        f'/System/Library/Frameworks/{name}.framework/{name}' for name in ('UIKit', 'Foundation', 'WebKit')]
    bind, strings, symbols = b'\x72\x00\x51', b'\0', b''
    for ordinal, name in imports:
        symbol = b'_' + name.encode() + b'\0'
        bind += bytes([0x10 + ordinal, 0x40]) + symbol + b'\x90'
        symbols += struct.pack('<IBBHQ', len(strings), 1, 0, ordinal << 8, 0)
        strings += symbol
    bind, strings = pad(bind + b'\0'), pad(strings)
    link = 0xc000
    symtab = link + len(bind)
    end = bind + symbols + strings
    commands = [
        segment('__PAGEZERO', 0, BASE, 0, 0, 0),
        segment('__TEXT', BASE, 0x8000, 0, 0x8000, 5, ('__text', 0x4000, len(code), 0x80000400)),
        # One pointer per import plus the window, then the space for uname from 0x8100.
        segment('__DATA', BASE + 0x8000, 0x4000, 0x8000, 0x4000, 3, ('__data', 0x8000, 0x600, 0)),
        segment('__LINKEDIT', BASE + link, 0x4000, link, len(end), 1),
        command(0x80000022, ints(0, 0, link, len(bind), 0, 0, 0, 0, 0, 0)),
        command(2, ints(symtab, len(imports), symtab + len(symbols), len(strings))),
        command(11, ints(0, 0, 0, 0, 0, len(imports), *[0] * 12)),
        command(14, ints(12) + b'/usr/lib/dyld\0'),
        command(27, hashlib.sha256(code).digest()[:16]),
        # LC_VERSION_MIN_IPHONEOS is understood by every dyld from iOS 11 up.
        command(37, ints(11 << 16, 18 << 16)),
        command(0x80000028, struct.pack('<QQ', 0x4000, 0)),
    ] + [command(12, ints(24, 2, 65536, 65536) + name.encode() + b'\0') for name in libraries]
    body = b''.join(commands)
    header = ints(0xfeedfacf, 0x100000c, 0, 2, len(commands), len(body), 0x200085, 0)
    return ((header + body).ljust(0x4000, b'\0') + code).ljust(link, b'\0') + end


if __name__ == '__main__':
    Path('modern-arm64.macho').write_bytes(build())
