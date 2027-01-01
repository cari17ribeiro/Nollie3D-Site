// ZIP sem compressão para os modelos e arquivos de projeto da Nollie.
function zipStoredFiles(entries) {
    const encoder = new TextEncoder();
    const crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        crcTable[n] = c >>> 0;
    }
    const crc32 = bytes => {
        let crc = 0xFFFFFFFF;
        for (let i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
        return (crc ^ 0xFFFFFFFF) >>> 0;
    };
    const u16 = (view, offset, n) => view.setUint16(offset, n, true);
    const u32 = (view, offset, n) => view.setUint32(offset, n >>> 0, true);
    const localParts = [], centralParts = [];
    let localOffset = 0;
    for (const entry of entries) {
        const name = encoder.encode(entry.name);
        const data = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
        const checksum = crc32(data);
        const local = new Uint8Array(30 + name.length);
        const lv = new DataView(local.buffer);
        u32(lv, 0, 0x04034b50); u16(lv, 4, 20); u16(lv, 6, 0); u16(lv, 8, 0);
        u16(lv, 10, 0); u16(lv, 12, 33); u32(lv, 14, checksum); u32(lv, 18, data.length);
        u32(lv, 22, data.length); u16(lv, 26, name.length); u16(lv, 28, 0); local.set(name, 30);
        localParts.push(local, data);

        const central = new Uint8Array(46 + name.length);
        const cv = new DataView(central.buffer);
        u32(cv, 0, 0x02014b50); u16(cv, 4, 20); u16(cv, 6, 20); u16(cv, 8, 0); u16(cv, 10, 0);
        u16(cv, 12, 0); u16(cv, 14, 33); u32(cv, 16, checksum); u32(cv, 20, data.length); u32(cv, 24, data.length);
        u16(cv, 28, name.length); u16(cv, 30, 0); u16(cv, 32, 0); u16(cv, 34, 0); u16(cv, 36, 0);
        u32(cv, 38, 0); u32(cv, 42, localOffset); central.set(name, 46); centralParts.push(central);
        localOffset += local.length + data.length;
    }
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    u32(ev, 0, 0x06054b50); u16(ev, 4, 0); u16(ev, 6, 0); u16(ev, 8, entries.length); u16(ev, 10, entries.length);
    u32(ev, 12, centralSize); u32(ev, 16, localOffset); u16(ev, 20, 0);
    const out = new Uint8Array(localOffset + centralSize + end.length);
    let offset = 0;
    for (const part of [...localParts, ...centralParts, end]) { out.set(part, offset); offset += part.length; }
    return out;
}
