// VieNeu-TTS v3 Turbo (Apache-2.0) port for the browser. Mirrors onnx_runtime_lite.py
(function (root) {
const H = 768, NVQ = 16, VA = 1024, VT = 419, PAD = 1024, TPS = 3, TPE = 4, SGS = 5, EOS = 6, REF = 7, STYLE = 16, L = 12, SR = 48000;

// ---------- phonemizer (sea-g2p compiled to wasm) ----------
function makeG2P(wasmModule, dict) {
  const x = new WebAssembly.Instance(wasmModule, {}).exports;
  const put = b => { const p = x.wasm_alloc(b.length); new Uint8Array(x.memory.buffer, p, b.length).set(b); return p; };
  x.wasm_set_dict(put(dict), dict.length);
  const cs = s => { const b = new TextEncoder().encode(s + '\0'); return [put(b), b.length]; };
  const handle = x.sea_g2p_open(cs('x')[0]);
  if (!handle) throw new Error('không mở được từ điển');
  return text => {
    const r = x.sea_g2p_phonemize(handle, cs(text.replace(/\0/g, ''))[0], 1);
    const u = new Uint8Array(x.memory.buffer); let e = r; while (u[e]) e++;
    const out = new TextDecoder().decode(u.slice(r, e)); x.sea_g2p_string_free(r); return out;
  };
}

// ---------- BPE tokenizer (ByteLevel) ----------
function makeTokenizer(t) {
  const bytes = []; for (let i = 33; i <= 126; i++) bytes.push(i); for (let i = 161; i <= 172; i++) bytes.push(i); for (let i = 174; i <= 255; i++) bytes.push(i);
  const map = {}; let n = 0;
  for (let b = 0; b < 256; b++) map[b] = String.fromCodePoint(bytes.includes(b) ? b : 256 + n++);
  const rank = new Map(t.merges.map((m, i) => [Array.isArray(m) ? m.join(' ') : m, i]));
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const added = Object.keys(t.added).sort((a, b) => b.length - a.length);
  const addedRe = new RegExp('(' + added.map(esc).join('|') + ')');
  const word = /'s|'t|'re|'ve|'m|'ll|'d|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+/giu;
  const unk = t.added['<|unk|>'] ?? 43;
  function bpe(sym) {
    for (;;) {
      let best = Infinity, at = -1;
      for (let i = 0; i + 1 < sym.length; i++) { const r = rank.get(sym[i] + ' ' + sym[i + 1]); if (r !== undefined && r < best) { best = r; at = i; } }
      if (at < 0) return sym;
      sym.splice(at, 2, sym[at] + sym[at + 1]);
    }
  }
  return text => {
    const ids = [];
    text.split(addedRe).forEach((part, i) => {
      if (i % 2) { ids.push(t.added[part]); return; }
      for (const w of part.normalize('NFC').match(word) || []) {
        const sym = Array.from(new TextEncoder().encode(w), b => map[b]);
        for (const s of bpe(sym)) ids.push(t.vocab[s] ?? unk);
      }
    });
    return ids;
  };
}

function f16to32(u16) {
  const table = new Float32Array(65536);
  for (let h = 0; h < 65536; h++) {
    const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 31, m = h & 1023;
    table[h] = e === 0 ? s * m * 2 ** -24 : e === 31 ? (m ? NaN : s * Infinity) : s * (1 + m / 1024) * 2 ** (e - 15);
  }
  const out = new Float32Array(u16.length);
  for (let i = 0; i < u16.length; i++) out[i] = table[u16[i]];
  return out;
}

// files: {prefill, step, acoustic, codec (bytes), backbone, codecData (bytes), heads (bytes), tok, voices, meta (objects)}
async function load(ort, files, g2p) {
  const all = f16to32(new Uint16Array(files.heads.buffer, files.heads.byteOffset, files.heads.byteLength / 2));
  let at = 0; const take = n => all.subarray(at, at += n);
  const textEmb = take(VT * H), audioEmb = take(NVQ * VA * H), xw = take(H * 192), xb = take(H), lnw = take(H), lnb = take(H);
  const tokenize = makeTokenizer(files.tok);
  const nhe = files.nhe ? { enableCpuMemArena: false, enableMemPattern: false } : {};
  const opt = (name, data) => ({ ...nhe, executionProviders: ['wasm'], graphOptimizationLevel: 'all', externalData: data ? [{ path: name, data }] : undefined });
  const bb = 'vieneu_backbone_shared.data';
  const pre = await ort.InferenceSession.create(files.prefill, opt(bb, files.backbone));
  const dec = await ort.InferenceSession.create(files.step, opt(bb, files.backbone));
  if (files.nhe) files.backbone = files.prefill = files.step = null;
  const ac = await ort.InferenceSession.create(files.acoustic, opt());
  const decoder = files.decoder || await makeDecoder(ort, files);
  if (files.nhe) files.codecData = files.codec = files.heads = null;
  const F = (d, dims) => new ort.Tensor('float32', d, dims);
  const I64 = (a, dims) => new ort.Tensor('int64', BigInt64Array.from(a, v => BigInt(v)), dims);

  function anchorOf(e) {
    const v = new Float32Array(H);
    for (let i = 0; i < H; i++) { let s = xb[i]; for (let j = 0; j < 192; j++) s += xw[i * 192 + j] * e[j]; v[i] = s; }
    let mean = 0; for (const a of v) mean += a; mean /= H;
    let va = 0; for (const a of v) va += (a - mean) ** 2; va /= H;
    const d = Math.sqrt(va + files.tok.eps);
    for (let i = 0; i < H; i++) v[i] = (v[i] - mean) / d * lnw[i] + lnb[i];
    return v;
  }
  function embed(rows, anchor) { // rows: [textId, codes|null]
    const out = new Float32Array(rows.length * H);
    rows.forEach(([id, codes], t) => {
      const o = t * H;
      for (let i = 0; i < H; i++) out[o + i] = textEmb[id * H + i] + anchor[i];
      if (codes) for (let c = 0; c < NVQ; c++) { if (codes[c] === PAD) continue; const p = (c * VA + codes[c]) * H; for (let i = 0; i < H; i++) out[o + i] += audioEmb[p + i]; }
    });
    return F(out, [1, rows.length, H]);
  }
  function sample(logits, hist) {
    const T = 0.8, K = 25, P = 0.95, REP = 1.2;
    for (const c of new Set(hist)) logits[c] = logits[c] < 0 ? logits[c] * REP : logits[c] / REP;
    const cand = [], val = [];
    for (let i = 0; i < logits.length; i++) {
      const v = logits[i];
      if (cand.length === K && v <= val[K - 1]) continue;
      let j = cand.length; while (j > 0 && val[j - 1] < v) j--;
      val.splice(j, 0, v); cand.splice(j, 0, i);
      if (val.length > K) { val.pop(); cand.pop(); }
    }
    const top = val[0] / T; const p = val.map(v => Math.exp(v / T - top));
    const sum = p.reduce((a, b) => a + b, 0);
    let acc = 0, total = 0; const keep = p.map(x => { const k = acc < P; acc += x / sum; if (k) total += x; return k; });
    let r = Math.random() * total;
    for (let i = 0; i < p.length; i++) if (keep[i]) { r -= p[i]; if (r <= 0) return cand[i]; }
    return cand[0];
  }
  // Tính bằng wasm SIMD nếu có, nhanh hơn vòng lặp JS nhiều lần.
  let kernel = null;
  if (files.dot) try {
    const AE = 2 << 20, TE = AE + audioEmb.length * 4, VEC = TE + textEmb.length * 4, OUT = VEC + H * 4, END = OUT + Math.max(VT, VA) * 4;
    const memory = new WebAssembly.Memory({ initial: Math.ceil(END / 65536) });
    const x = (await WebAssembly.instantiate(files.dot, { env: { memory } })).instance.exports;
    new Float32Array(memory.buffer, AE, audioEmb.length).set(audioEmb);
    new Float32Array(memory.buffer, TE, textEmb.length).set(textEmb);
    const vecView = new Float32Array(memory.buffer, VEC, H);
    kernel = (table, row0, n, vec, off) => {
      vecView.set(vec.subarray(off, off + H));
      x.dot((table === audioEmb ? AE : TE) + row0 * H * 4, n, VEC, OUT);
      return new Float32Array(memory.buffer, OUT, n).slice();
    };
  } catch (e) { kernel = null; }
  function dot(table, row0, n, vec, off) {
    if (kernel) return kernel(table, row0, n, vec, off);
    const out = new Float32Array(n);
    for (let k = 0; k < n; k++) { let s = 0; const p = (row0 + k) * H; for (let i = 0; i < H; i++) s += table[p + i] * vec[off + i]; out[k] = s; }
    return out;
  }
  const empty = () => F(new Float32Array(0), [1, 8, 0, 96]);
  async function frame(h, hist) {
    const tok = new Float32Array(2 * H); tok.set(h); tok.set(textEmb.subarray(SGS * H, (SGS + 1) * H), H);
    let out = await ac.run({ token_emb: F(tok, [1, 2, H]), position_ids: I64([0, 1], [1, 2]), past_k_0: empty(), past_v_0: empty() });
    const first = out.hidden.data;
    const codes = [];
    const pick = (ch, vec, off) => { const c = sample(dot(audioEmb, ch * VA, VA, vec, off), hist[ch]); hist[ch].push(c); if (hist[ch].length > 64) hist[ch].shift(); codes.push(c); };
    pick(0, first, H);
    for (let ch = 1; ch < NVQ; ch++) {
      const e = audioEmb.slice(((ch - 1) * VA + codes[ch - 1]) * H, ((ch - 1) * VA + codes[ch - 1] + 1) * H);
      out = await ac.run({ token_emb: F(e, [1, 1, H]), position_ids: I64([ch + 1], [1, 1]), past_k_0: out.present_k_0, past_v_0: out.present_v_0 });
      pick(ch, out.hidden.data, 0);
    }
    const text = dot(textEmb, 0, VT, first, 0);
    let best = 0; for (let i = 1; i < VT; i++) if (text[i] > text[best]) best = i;
    return { codes, eos: best === EOS };
  }
  async function chunk(phonemes, voice, onFrame) {
    const cap = Math.min(300, 24 + Math.ceil(2 * phonemes.replace(/<\/?en>/g, '').length));
    const anchor = anchorOf(voice.e);
    const rows = [STYLE, TPS, ...tokenize(phonemes), TPE].map(id => [id, null]);
    for (const c of voice.c) rows.push([REF, c]);
    let out = await pre.run({ inputs_embeds: embed(rows, anchor) });
    let h = out.hidden.data.slice(-H);
    const past = {}; for (let i = 0; i < L; i++) { past['past_k_' + i] = out['present_k_' + i]; past['past_v_' + i] = out['present_v_' + i]; }
    const hist = Array.from({ length: NVQ }, () => []), frames = [], audio = decoder.open();
    for (let t = 0; t < cap; t++) {
      const { codes, eos } = await frame(h, hist);
      frames.push(codes); onFrame && onFrame(t);
      if (frames.length % 25 === 0) audio.push(frames.slice(-25));
      if (eos) break;
      out = await dec.run({ inputs_embeds: embed([[SGS, codes]], anchor), position_ids: I64([rows.length + t], [1, 1]), ...past });
      h = out.hidden.data.slice(0, H);
      for (let i = 0; i < L; i++) { past['past_k_' + i] = out['present_k_' + i]; past['past_v_' + i] = out['present_v_' + i]; }
    }
    if (frames.length % 25) audio.push(frames.slice(-(frames.length % 25)));
    return audio.end();
  }
  return { chunk };
}

async function makeDecoder(ort, files) {
  const opt = { ...(files.nhe ? { enableCpuMemArena: false, enableMemPattern: false } : {}), executionProviders: ['wasm'], graphOptimizationLevel: 'all', externalData: [{ path: 'moss_audio_tokenizer_decode_shared.data', data: files.codecData }] };
  const codec = await ort.InferenceSession.create(files.codec, opt);
  const m = files.meta.streaming_decode, size = a => a.reduce((x, y) => x * y, 1);
  const ints = (shape, fill = 0) => new ort.Tensor('int32', new Int32Array(size(shape)).fill(fill), shape);
  const floats = shape => new ort.Tensor('float32', new Float32Array(size(shape)), shape);
  function newState() {
    const s = {};
    for (const t of m.transformer_offsets) s[t.input_name] = ints(t.shape);
    for (const a of m.attention_caches) {
      s[a.offset_input_name] = ints(a.offset_shape);
      s[a.cached_keys_input_name] = floats(a.cache_shape);
      s[a.cached_values_input_name] = floats(a.cache_shape);
      s[a.cached_positions_input_name] = ints(a.positions_shape, -1);
    }
    return s;
  }
  async function step(state, f) {
    const d = await codec.run({ audio_codes: new ort.Tensor('int32', Int32Array.from(f.flat()), [1, f.length, NVQ]), audio_code_lengths: new ort.Tensor('int32', Int32Array.of(f.length), [1]), ...state });
    for (const t of m.transformer_offsets) state[t.input_name] = d[t.output_name];
    for (const a of m.attention_caches) {
      state[a.offset_input_name] = d[a.offset_output_name];
      state[a.cached_keys_input_name] = d[a.cached_keys_output_name];
      state[a.cached_values_input_name] = d[a.cached_values_output_name];
      state[a.cached_positions_input_name] = d[a.cached_positions_output_name];
    }
    const audio = d.audio.data, ch = d.audio.dims[1], len = d.audio.dims[2], n = Number(d.audio_lengths.data[0]);
    const mono = new Float32Array(n);
    for (let k = 0; k < n; k++) { let s = 0; for (let c = 0; c < ch; c++) s += audio[c * len + k]; mono[k] = s / ch; }
    return mono;
  }
  return { open() {
    const state = newState(), parts = [];
    let queue = Promise.resolve();
    return { push(f) { queue = queue.then(async () => { parts.push(await step(state, f)); }); queue.catch(() => {}); }, end: () => queue.then(() => concat(parts)) };
  } };
}

function concat(parts) {
  const out = new Float32Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// split long text: by paragraph, then sentence, then comma; chunks of <= 200 characters
function chunks(text) {
  const list = [];
  for (const para of text.split(/\n+/)) {
    const pieces = [];
    for (let s of para.match(/[^.!?…]+[.!?…]*["”']?\s*/g) || []) {
      s = s.trim(); if (!/[\p{L}\p{N}]/u.test(s)) continue;
      while (s.length > 200) {
        let cut = Math.max(s.lastIndexOf(',', 200), s.lastIndexOf(';', 200), s.lastIndexOf(':', 200));
        if (cut < 60) cut = s.lastIndexOf(' ', 200);
        if (cut < 1) cut = 200;
        pieces.push(s.slice(0, cut + 1).trim()); s = s.slice(cut + 1).trim();
      }
      if (s) pieces.push(s);
    }
    let cur = '', first = true;
    const push = () => { if (cur) { list.push({ text: cur, gap: first ? 0.7 : 0.45 }); first = false; cur = ''; } };
    for (const p of pieces) { if (cur && cur.length + p.length + 1 > 200) push(); cur = cur ? cur + ' ' + p : p; }
    push();
  }
  return list;
}

root.V3 = { load, makeDecoder, makeG2P, makeTokenizer, chunks, concat, SR };
})(typeof self !== 'undefined' ? self : globalThis);
