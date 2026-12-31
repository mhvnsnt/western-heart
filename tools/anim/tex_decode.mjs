/* Decode a glTF's PNG / JPEG textures in Node (2026-12-18), so proof renders show the model's real textures instead of
   flat clay. Owner 2026-12-14: "why is her texture gone on her model? Why is she made of gray with no texture?"
   PNG: own decoder (zlib inflate + the five row filters; 8/16-bit, gray, gray+alpha, RGB, RGBA, palette; no interlace).
   JPEG: vendored jpeg-js decoder (tools/anim/vendor/jpeg-js). Returns { w, h, rgba: Uint8Array } or null. */
import { inflateSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
const require = createRequire(import.meta.url);
const jpegDecode = require('./vendor/jpeg-js/decoder.cjs');

export function decodePNG(buf) {
  if (buf.readUInt32BE(0) !== 0x89504e47) return null;
  let p = 8, w = 0, h = 0, depth = 8, ctype = 6, interlace = 0, pal = null, trns = null; const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ctype = d[9]; interlace = d[12]; }
    else if (type === 'PLTE') pal = d; else if (type === 'tRNS') trns = d; else if (type === 'IDAT') idat.push(d); else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (interlace) return null;
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ctype]; if (!ch) return null;
  const bpp = Math.max(1, (ch * depth) >> 3), stride = Math.ceil((w * ch * depth) / 8);
  const raw = inflateSync(Buffer.concat(idat)), out = new Uint8Array(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, dst = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[dst + x - bpp] : 0, b = y ? out[dst - stride + x] : 0, c = x >= bpp && y ? out[dst - stride + x - bpp] : 0;
      let v = raw[src + x];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[dst + x] = v & 255;
    }
  }
  const rgba = new Uint8Array(w * h * 4);
  const sample = (row, i) => {
    if (depth === 8) return out[row + i];
    if (depth === 16) return out[row + i * 2];
    const per = 8 / depth, byte = out[row + Math.floor(i / per)], sh = 8 - depth * (1 + (i % per));
    const v = (byte >> sh) & ((1 << depth) - 1); return ctype === 3 ? v : Math.round(v * 255 / ((1 << depth) - 1));
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const row = y * stride, o = (y * w + x) * 4;
    if (ctype === 3) { const i = sample(row, x); rgba[o] = pal[i * 3]; rgba[o + 1] = pal[i * 3 + 1]; rgba[o + 2] = pal[i * 3 + 2]; rgba[o + 3] = trns && i < trns.length ? trns[i] : 255; }
    else if (ctype === 0) { const g = sample(row, x); rgba[o] = rgba[o + 1] = rgba[o + 2] = g; rgba[o + 3] = 255; }
    else if (ctype === 4) { const g = sample(row, x * 2), al = sample(row, x * 2 + 1); rgba[o] = rgba[o + 1] = rgba[o + 2] = g; rgba[o + 3] = al; }
    else for (let k = 0; k < 4; k++) rgba[o + k] = k < ch ? sample(row, x * ch + k) : 255;
  }
  return { w, h, rgba };
}

export function decodeImage(buf, mime = '') {
  try {
    // WebP (24 bf-* roster models, EXT_texture_webp): browsers
    // decode it in game, Node cannot; the proof/gate path used to
    // report those textures missing and render grey. Decode via
    // ffmpeg to PNG, then the PNG decoder above. Tools-only path.
    if (/webp/.test(mime) || buf.toString('ascii', 0, 4) === 'RIFF') {
      const r = spawnSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-f', 'image2pipe', '-vcodec', 'png', 'pipe:1'],
        { input: buf, maxBuffer: 256 * 1024 * 1024 });
      if (r.status === 0 && r.stdout && r.stdout.length) return decodePNG(r.stdout);
      return null;
    }
    if (/png/.test(mime) || buf.readUInt32BE(0) === 0x89504e47) return decodePNG(buf);
    if (/jpe?g/.test(mime) || (buf[0] === 0xff && buf[1] === 0xd8)) {
      const j = jpegDecode(buf, { useTArray: true, formatAsRGBA: true, maxMemoryUsageInMB: 1024, maxResolutionInMP: 200 });
      return { w: j.width, h: j.height, rgba: j.data };
    }
  } catch (e) { return null; }
  return null;
}

/* Base-colour texture of every glTF material, from the GLB's own JSON + binary chunk: Map(materialIndex -> tex). */
export function glbBaseColorTextures(glb, baseDir = null) {
  const jl = glb.readUInt32LE(12), json = JSON.parse(glb.toString('utf8', 20, 20 + jl));
  const binStart = 20 + jl + 8, bin = glb.subarray(binStart, binStart + glb.readUInt32LE(20 + jl));
  const cache = new Map(), out = new Map();
  (json.materials || []).forEach((m, mi) => {
    const pbr = m.pbrMetallicRoughness || {}, ti = pbr.baseColorTexture ? pbr.baseColorTexture.index : null;
    const factor = pbr.baseColorFactor || [1, 1, 1, 1];
    let tex = null;
    if (ti != null && json.textures && json.textures[ti]) {
      const t = json.textures[ti], src = t.source != null ? t.source : (t.extensions && Object.values(t.extensions)[0] && Object.values(t.extensions)[0].source);
      if (src != null) {
        if (!cache.has(src)) {
          const im = json.images[src]; let bytes = null;
          if (im.bufferView != null) { const bv = json.bufferViews[im.bufferView]; bytes = Buffer.from(bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength)); }
          else if (im.uri && im.uri.startsWith('data:')) bytes = Buffer.from(im.uri.split(',')[1] || '', 'base64');
          else if (im.uri && baseDir) { try { bytes = readFileSync(join(baseDir, decodeURIComponent(im.uri))); } catch (e) { bytes = null; } }
          cache.set(src, bytes ? decodeImage(bytes, im.mimeType) : null);
        }
        tex = cache.get(src);
      }
    }
    // KHR_texture_transform (2026-12-22 texture fix wave): quantized
    // exports (purplerain model-rerig, negativo refit, cainelias /
    // dxmmii / kingtyrant / dio / thor / scimitar / kiko-tanaka ...)
    // store UVs scaled down ~16x and compensate with this transform.
    // Dropping it sampled only the texture corner (owner: Purple
    // Rain / Negativo textures broken through export). Carry it to
    // the rasterizer, which applies offset/rotation/scale per spec.
    const tr = pbr.baseColorTexture && pbr.baseColorTexture.extensions
      && pbr.baseColorTexture.extensions.KHR_texture_transform;
    out.set(mi, { tex, texRef: ti != null, factor, name: m.name || `material ${mi}`,
      transform: tr ? { offset: tr.offset || [0, 0], scale: tr.scale || [1, 1], rotation: tr.rotation || 0 } : null,
      alphaMode: m.alphaMode || 'OPAQUE', alphaCutoff: m.alphaCutoff != null ? m.alphaCutoff : 0.5, doubleSided: !!m.doubleSided });
  });
  return { materials: out, json };
}
