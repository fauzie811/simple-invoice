const test = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');
const { shapePng, crc32, gzipToDeflate } = require('./src/png.js');

const deflateRaw = (bytes) => [...zlib.deflateRawSync(Buffer.from(bytes))];

/** Minimal PNG reader for the 8-bit RGB images shapePng writes. */
function readPng(bytes) {
  const b = Buffer.from(bytes.map((x) => x & 0xff));
  assert.deepEqual([...b.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  let o = 8, w, h, ch, idat = [];
  while (o < b.length) {
    const len = b.readUInt32BE(o), type = b.toString('ascii', o + 4, o + 8), data = b.subarray(o + 8, o + 8 + len);
    assert.equal(b.readUInt32BE(o + 8 + len), crc32(b.subarray(o + 4, o + 8 + len)), type + ' crc');
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); assert.equal(data[8], 8); ch = data[9] === 6 ? 4 : 3; }
    if (type === 'IDAT') idat.push(data);
    o += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat)); // zlib wrapper + adler32 are checked here
  const px = (x, y) => { const i = y * (w * ch + 1) + 1 + x * ch; return '#' + [...raw.subarray(i, i + ch)].map((v) => v.toString(16).padStart(2, '0')).join(''); };
  return { w, h, px };
}

test('shapePng paints fg inside the shape, bg outside, as a valid PNG', () => {
  const png = readPng(shapePng(40, 20, (x, y) => x > 0.5, '#d62828', '#ffffff', deflateRaw));
  assert.equal(png.w, 40);
  assert.equal(png.h, 20);
  assert.equal(png.px(2, 10), '#ffffff');
  assert.equal(png.px(37, 10), '#d62828');
});

test('shapePng anti-aliases the edge', () => {
  const png = readPng(shapePng(10, 1, (x) => x > 0.45, '#000000', '#ffffff', deflateRaw));
  const edge = png.px(4, 0); // pixel straddling x = 0.45
  assert.notEqual(edge, '#ffffff');
  assert.notEqual(edge, '#000000');
});

test('gzipToDeflate unwraps gzip, including a header with a file name', () => {
  const data = Buffer.from('hello hello hello png');
  const gz = [...zlib.gzipSync(data)];
  assert.deepEqual(zlib.inflateRawSync(Buffer.from(gzipToDeflate(gz))), data);
  const named = gz.slice(0, 10).concat([...Buffer.from('shape.bin\0')], gz.slice(10));
  named[3] |= 8; // FNAME, as Apps Script writes for a named blob
  assert.deepEqual(zlib.inflateRawSync(Buffer.from(gzipToDeflate(named.map((v) => (v > 127 ? v - 256 : v))))), data);
});

test('shapePng with no bg is transparent outside the shape', () => {
  const png = readPng(shapePng(40, 20, (x) => x > 0.5, '#d62828', null, deflateRaw));
  assert.equal(png.px(2, 10), '#d6282800');
  assert.equal(png.px(37, 10), '#d62828ff');
});
