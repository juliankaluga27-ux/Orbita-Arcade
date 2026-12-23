"""Ad hoc code signature for Orbita's hand-built Mach-O files (ARMv7 and ARM64).

ARMv7 (iOS 9-10) gets a SHA-1 CodeDirectory, ARM64 (iOS 11+) a SHA-256 one with
the main-binary exec segment, like `ldid -S`. Jailbreaks add such ad hoc hashes
to their trust cache; sideloading tools (KSign, ESign, AltStore...) replace the
signature with their own.
"""
import hashlib
import struct

CSMAGIC_CODEDIRECTORY = 0xfade0c02
CSMAGIC_REQUIREMENTS = 0xfade0c01
CSMAGIC_EMBEDDED_SIGNATURE = 0xfade0cc0
LC_CODE_SIGNATURE = 0x1d
PAGE = 4096


def layout(binary):
    """Return (wide, header size, command count, commands size)."""
    magic, cpu = struct.unpack_from('<II', binary)
    if (magic, cpu) == (0xfeedface, 12):
        return False, 28, *struct.unpack_from('<II', binary, 16)
    if (magic, cpu) == (0xfeedfacf, 0x100000c):
        return True, 32, *struct.unpack_from('<II', binary, 16)
    raise ValueError('Expected an ARMv7 or ARM64 Mach-O')


def segments(binary):
    """Yield (command offset, name, vmaddr, vmsize, fileoff, filesize)."""
    wide, offset, count, _ = layout(binary)
    for _ in range(count):
        command, length = struct.unpack_from('<II', binary, offset)
        if command in (1, 0x19):
            name = bytes(binary[offset+8:offset+24]).rstrip(b'\0').decode()
            fields = struct.unpack_from('<4Q' if command == 0x19 else '<4I', binary, offset+24)
            yield (offset, name, *fields)
        offset += length


def adhoc(binary, info, identifier):
    """Append an ad hoc signature; `info` is the Info.plist bytes in the bundle."""
    signed = bytearray(binary)
    wide, offset, count, commands_size = layout(signed)
    for _ in range(count):
        command, length = struct.unpack_from('<II', signed, offset)
        if command == LC_CODE_SIGNATURE:
            raise ValueError('The binary is already signed')
        offset += length
    seg = {name: (off, vmaddr, vmsize, fileoff, filesize)
           for off, name, vmaddr, vmsize, fileoff, filesize in segments(signed)}
    if '__LINKEDIT' not in seg or '__TEXT' not in seg or any(signed[offset:offset+16]):
        raise ValueError('Unexpected Mach-O layout')

    signed.extend(b'\0' * (-len(signed) % 16))
    code_limit = len(signed)
    pages = (code_limit + PAGE - 1) // PAGE
    name = identifier.encode() + b'\0'
    if wide:
        digest, hash_type, version, header = hashlib.sha256, 2, 0x20400, 88
    else:
        # 0x20200 (team ID field) is what iOS 9 itself emits; ldid crashes on 0x20100
        digest, hash_type, version, header = hashlib.sha1, 1, 0x20200, 52
    size = digest().digest_size
    requirements = struct.pack('>III', CSMAGIC_REQUIREMENTS, 12, 0)
    specials = [requirements, info]  # slot -2, slot -1
    hash_offset = header + len(name) + size * len(specials)
    directory_length = hash_offset + size * pages
    blobs = 2
    superblob_header = 12 + 8 * blobs
    signature_length = superblob_header + directory_length + len(requirements)

    struct.pack_into('<II', signed, 16, count+1, commands_size+16)
    struct.pack_into('<IIII', signed, offset, LC_CODE_SIGNATURE, 16, code_limit, signature_length)
    off, _, _, fileoff, _ = seg['__LINKEDIT']
    linkedit_size = code_limit + signature_length - fileoff
    vmsize = (linkedit_size + 0x3fff) // 0x4000 * 0x4000
    if wide:
        struct.pack_into('<Q', signed, off+32, vmsize)
        struct.pack_into('<Q', signed, off+48, linkedit_size)
    else:
        struct.pack_into('<I', signed, off+28, vmsize)
        struct.pack_into('<I', signed, off+36, linkedit_size)

    directory = struct.pack('>9I4BI', CSMAGIC_CODEDIRECTORY, directory_length, version,
                            0x2,  # CS_ADHOC
                            hash_offset, header, len(specials), pages, code_limit,
                            size, hash_type, 0, 12, 0)
    directory += struct.pack('>II', 0, 0)  # scatterOffset, teamOffset
    if wide:
        text = seg['__TEXT']
        directory += struct.pack('>IQ', 0, 0)  # spare3, codeLimit64
        directory += struct.pack('>QQQ', text[3], text[4], 1)  # execSeg base, limit, MAIN_BINARY
    assert len(directory) == header
    directory += name
    directory += b''.join(digest(blob).digest() for blob in specials)
    directory += b''.join(digest(signed[i:i+PAGE]).digest() for i in range(0, code_limit, PAGE))
    assert len(directory) == directory_length

    superblob = struct.pack('>III', CSMAGIC_EMBEDDED_SIGNATURE, signature_length, blobs)
    superblob += struct.pack('>II', 0, superblob_header)
    superblob += struct.pack('>II', 2, superblob_header + directory_length)
    return bytes(signed) + superblob + directory + requirements


def check(binary, info):
    """Independently re-read a signed binary and confirm every hash; returns the CDHash."""
    wide, offset, count, _ = layout(binary)
    signature = None
    for _ in range(count):
        command, length = struct.unpack_from('<II', binary, offset)
        if command == LC_CODE_SIGNATURE:
            signature = struct.unpack_from('<II', binary, offset+8)
        offset += length
    assert signature, 'missing LC_CODE_SIGNATURE'
    start, length = signature
    assert start + length == len(binary), 'signature must end the file'
    for _, name, _, _, fileoff, filesize in segments(binary):
        if name == '__LINKEDIT':
            assert fileoff + filesize == len(binary), '__LINKEDIT must cover the signature'
    magic, total, n = struct.unpack_from('>III', binary, start)
    assert magic == CSMAGIC_EMBEDDED_SIGNATURE and total == length
    index = dict(struct.unpack_from('>II', binary, start+12+8*i) for i in range(n))
    cd = start + index[0]
    (magic, cd_length, version, flags, hash_offset, ident, special, slots,
     limit, size, kind, _, page) = struct.unpack_from('>9I4B', binary, cd)
    assert magic == CSMAGIC_CODEDIRECTORY and flags & 2 and limit == start
    digest = {1: hashlib.sha1, 2: hashlib.sha256}[kind]
    assert kind == (2 if wide else 1)
    assert digest().digest_size == size and 1 << page == PAGE
    for i in range(slots):
        expected = binary[cd+hash_offset+i*size:cd+hash_offset+(i+1)*size]
        assert digest(binary[i*PAGE:min((i+1)*PAGE, limit)]).digest() == expected, 'page %d' % i
    assert binary[cd+hash_offset-size:cd+hash_offset] == digest(info).digest(), 'Info.plist'
    if special >= 2:
        req = start + index[2]
        req_len = struct.unpack_from('>I', binary, req+4)[0]
        assert binary[cd+hash_offset-2*size:cd+hash_offset-size] == digest(binary[req:req+req_len]).digest()
    return hashlib.sha256(binary[cd:cd+cd_length]).hexdigest()[:40] if wide else hashlib.sha1(binary[cd:cd+cd_length]).hexdigest()
