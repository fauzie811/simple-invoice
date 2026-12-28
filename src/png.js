// Tiny PNG writer for the invoice PDF's decorative shapes (wedges in the Accent Colour). Google Docs takes PNG but
// not SVG, and Apps Script has no rasteriser, so shapes are drawn pixel by pixel here. Pure: the caller passes the
// raw-deflate function (Apps Script: deflateRaw_ via Utilities.gzip; tests: node:zlib).

let CRC_TABLE = null;

function crc32(bytes) {
  if (!CRC_TABLE) {
    CRC_TABLE = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      CRC_TABLE[n] = c >>> 0;
    }
  }
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const u32_ = (n) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff];
const rgb_ = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/**
 * An 8-bit PNG, w x h pixels, painted fg where inside(x, y) is true and bg elsewhere, with x and y in 0..1.
 * With bg null it is RGBA and transparent outside the shape. Each pixel is 4x4 supersampled, so edges are
 * anti-aliased. Returns bytes (0..255).
 */
function shapePng(w, h, inside, fg, bg, deflateRaw) {
  const F = rgb_(fg);
  const B = bg ? rgb_(bg) : null;
  const S = 4;
  const raw = [];
  for (let y = 0; y < h; y++) {
    raw.push(0); // filter: none
    for (let x = 0; x < w; x++) {
      let hits = 0;
      for (let sy = 0; sy < S; sy++) {
        for (let sx = 0; sx < S; sx++) if (inside((x + (sx + 0.5) / S) / w, (y + (sy + 0.5) / S) / h)) hits++;
      }
      const a = hits / (S * S);
      if (B) for (let ch = 0; ch < 3; ch++) raw.push(Math.round(B[ch] + (F[ch] - B[ch]) * a));
      else raw.push(F[0], F[1], F[2], Math.round(255 * a));
    }
  }
  const zlib = [0x78, 0x9c].concat(deflateRaw(raw).map((v) => v & 0xff), u32_(adler32_(raw)));
  const chunk = (type, data) => {
    const td = type.split('').map((ch) => ch.charCodeAt(0)).concat(data);
    return u32_(data.length).concat(td, u32_(crc32(td)));
  };
  return [137, 80, 78, 71, 13, 10, 26, 10].concat(
    chunk('IHDR', u32_(w).concat(u32_(h), [8, B ? 2 : 6, 0, 0, 0])),
    chunk('IDAT', zlib),
    chunk('IEND', [])
  );
}

function adler32_(bytes) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

/** The raw DEFLATE stream inside gzip bytes (RFC 1952): skips the header and its optional fields, drops the trailer. */
function gzipToDeflate(gz) {
  const b = (i) => gz[i] & 0xff;
  const flg = b(3);
  let o = 10;
  if (flg & 4) o += 2 + (b(o) | (b(o + 1) << 8)); // FEXTRA
  if (flg & 8) while (b(o++) !== 0); // FNAME
  if (flg & 16) while (b(o++) !== 0); // FCOMMENT
  if (flg & 2) o += 2; // FHCRC
  return Array.prototype.slice.call(gz, o, gz.length - 8);
}

if (typeof module !== 'undefined') {
  module.exports = { shapePng, crc32, gzipToDeflate };
}
