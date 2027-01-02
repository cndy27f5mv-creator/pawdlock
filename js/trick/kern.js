/* Pawdlock Trickfilm: gezeichnete Bären als Gliederfiguren, gemalte Kulissen in Ebenen, bewegtes Licht. Läuft mit WebGL, ohne Bibliothek. */
const Trick = (() => {
  const I = '#2a180c', Q = Math.min(1.5, Math.max(1, (window.devicePixelRatio || 1) * .75)), TAU = Math.PI * 2, rad = Math.PI / 180;
  const kl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k;
  const k = (t, a, b) => { const x = kl((t - a) / (b - a)); return x * x * (3 - 2 * x); };            /* weicher Übergang 0..1 */
  const fed = (t, a, b) => { const x = kl((t - a) / (b - a)); return x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -8 * x) * Math.cos(x * 15); };   /* mit Nachfedern */
  const zuf = s => { let a = s >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hex = c => { if (Array.isArray(c)) return c; if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  /* ---------- Figuren ---------- */
  /* Masse in Bildpunkten der Vorlage. a Augen [x,y,r], b Brauen, m Mund [x,y,r], l Mundwinkel, z Zunge */
  const FIG = {
    labor: { a: [[1440, 965, 105], [1810, 940, 150]], b: [[1420, 730, 190], [1850, 710, 230]], m: [1900, 1400, 330], z: [2080, 1680, 260] },
    schiff: { a: [[1450, 960, 100], [1810, 940, 165]], b: [[1430, 745, 170], [1800, 745, 220]], m: [1250, 1330, 190] },
    winter: { a: [[1430, 960, 110], [1795, 940, 130]], b: [[1400, 745, 170], [1790, 745, 210]], m: [1250, 1330, 190], z: [2210, 1370, 240] },
    casino: { a: [], b: [[1400, 790, 180], [1800, 800, 200]], m: [1250, 1330, 190] },
    gummi: { a: [], b: [], m: [1620, 1420, 330], z: [2160, 1560, 300] },
    detektiv: { a: [[1440, 975, 85], [1790, 965, 130]], b: [[1400, 790, 170], [1840, 770, 230]], m: [1560, 1440, 250], l: [1720, 1430, 170] },
    tempel: { a: [[1440, 970, 85], [1740, 965, 100]], b: [[1380, 740, 170], [1700, 750, 180]], m: [1850, 1430, 340], z: [2080, 1720, 260] },
    orakel: { a: [], b: [[1480, 700, 180], [1830, 690, 220]], m: [1510, 1400, 260], l: [1720, 1370, 170] }
  };
  const TAKT = { labor: 1.1, schiff: 2.3, winter: 3.2, casino: 4.7, gummi: 5.9, detektiv: 6.4, tempel: 7.6, orakel: 8.8 }, KNOPF = { labor: 1, winter: 1 };   /* Knopf- und Kreuzaugen blinzeln nicht */
  /* Armhaltungen: [Schulter in Grad, Ellbogen (1 = 100 Grad), vor dem Kopf] */
  const ARM = { ruh: [10, .12, 0], kopf: [78, 1.42, 1], jubel: [104, .55, 0], huefte: [44, -1.05, 0], kinn: [16, 1.72, 1], zeig: [66, .22, 0], praes: [44, .7, 0], wink: [84, .95, 0], rad: [52, .2, 0], stuetz: [30, .5, 0], klebt: [70, .5, 0], frier: [30, -1.25, 0], stirn: [70, 1.62, 1] };
  const TEIL = { kopf: [1010, 0, 1710, 1860, 4, 4, 684, 744], rumpf: [1170, 1540, 1160, 1760, 700, 4, 464, 704], arm: [1760, 1620, 550, 950, 1172, 4, 220, 380] }, AW = 1396, AH = 752;
  /* ---------- Malen ---------- */
  const bild = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * Q); c.height = Math.round(h * Q); const g = c.getContext('2d'); g.scale(Q, Q); g.lineJoin = g.lineCap = 'round'; return [c, g]; };
  /* Z: Fläche mit Tuschlinie */
  const Z = (g, d, f, lw = 7, s = I) => { const p = typeof d === 'string' ? new Path2D(d) : d; if (f) { g.fillStyle = f; g.fill(p); } if (lw) { g.lineWidth = lw; g.strokeStyle = s; g.stroke(p); } return p; };
  const RR = (x, y, w, h, r = 10) => { const p = new Path2D(), q = Math.min(r, w / 2, h / 2); p.moveTo(x + q, y); p.arcTo(x + w, y, x + w, y + h, q); p.arcTo(x + w, y + h, x, y + h, q); p.arcTo(x, y + h, x, y, q); p.arcTo(x, y, x + w, y, q); p.closePath(); return p; };
  const KR = (x, y, r, q = r) => { const p = new Path2D(); p.ellipse(x, y, r, q, 0, 0, TAU); return p; };
  const V = (g, x0, y0, x1, y1, ...c) => { const v = g.createLinearGradient(x0, y0, x1, y1); c.forEach((e, i) => v.addColorStop(i / (c.length - 1), e)); return v; };
  const R = (g, x, y, r, ...c) => { const v = g.createRadialGradient(x, y, 0, x, y, r); c.forEach((e, i) => v.addColorStop(i / (c.length - 1), e)); return v; };
  const in_ = (g, p, f) => { g.save(); g.clip(p); f(); g.restore(); };
  /* Fläche mit Schattenseite: p Form, f Farbe, s Schattenfarbe, dx/dy Versatz der Lichtkante */
  const KS = (g, d, f, s, dx = -14, dy = -12, lw = 7) => { const p = typeof d === 'string' ? new Path2D(d) : d; g.fillStyle = s; g.fill(p); in_(g, p, () => { g.translate(dx, dy); g.fillStyle = f; g.fill(p); }); if (lw) { g.lineWidth = lw; g.strokeStyle = I; g.stroke(p); } return p; };
  const schrift = (g, t, x, y, s, f = I, o = {}) => { g.save(); g.translate(x, y); if (o.r) g.rotate(o.r); g.font = `${s}px ${o.f || 'Lilita'}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; if (o.lw) { g.lineWidth = o.lw; g.strokeStyle = o.s || I; g.strokeText(t, 0, 0); } g.fillStyle = f; g.fillText(t, 0, 0); g.restore(); };
  const unscharf = (c, n) => { const w = Math.max(8, c.width / n | 0), h = Math.max(8, c.height / n | 0), a = document.createElement('canvas'); a.width = w; a.height = h; const g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; let b = c, bw = c.width, bh = c.height; while (bw / 2 > w) { const x = document.createElement('canvas'); x.width = bw / 2 | 0; x.height = bh / 2 | 0; const y = x.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(b, 0, 0, x.width, x.height); b = x; bw = x.width; bh = x.height; } g.drawImage(b, 0, 0, w, h); return a; };
  /* ---------- Grafikkarte ---------- */
  const VS = `attribute vec2 p;uniform vec4 uB,uU;uniform vec4 uM;uniform vec2 uO;uniform vec4 uC;uniform vec2 uV;uniform int uF;uniform vec4 uP[10];uniform vec4 uQ[10];uniform vec4 uG;uniform vec2 uD;uniform vec3 uK;uniform vec4 uS;varying vec2 v;varying vec2 w;
void main(){v=uU.xy+p*uU.zw;vec2 q=uB.xy+p*uB.zw;
if(uF>0){vec2 a=q;for(int i=0;i<10;i++){if(uP[i].z>0.){vec2 d=a-uP[i].xy;float f=1.-smoothstep(.45,1.,length(d)/uP[i].z);q+=f*(uQ[i].xy+d*(uQ[i].zw-1.));}}
if(uF==3){float s0=q.y-uG.y-110.,A=uG.w*1.745;if(s0>0.&&abs(A)>.01){float u=min(s0,480.),th=A*u/480.,r=480./A,re=s0-u,dx=q.x-(uG.x+5.+.17*(s0+110.));float al=r*sin(th)+re*cos(A),si=r*(1.-cos(th))+re*sin(A);vec2 t0=vec2(.1676,.9859),n0=vec2(.9859,-.1676);q=vec2(uG.x+5.+18.7,uG.y+110.)+t0*(al-dx*sin(th))+n0*(si+dx*cos(th));}if(uD.x<0.)q=vec2(2.*uG.x-q.x,q.y);}
float c=cos(uG.z),s=sin(uG.z);vec2 d=q-uG.xy;if(uF>1)q=uG.xy+vec2(c*d.x-s*d.y,s*d.x+c*d.y);if(uF==3&&uD.x<0.)q=uS.zw+(q-uG.xy)*.9;if(uF==2)q+=uD;
float h=(3235.-q.y)/3200.;q.x+=uK.x*h*h*700.;q.y=3235.-(3235.-q.y)*uK.y;q.x=1760.+(q.x-1760.)*uK.z;if(uF==1)q.x=1760.+(q.x-1760.)*(1.+uS.x*sin(clamp(h*3.1416*1.6,0.,3.1416)));}
w=vec2(uM.x*q.x+uM.z*q.y,uM.y*q.x+uM.w*q.y)+uO;vec2 s2=(w-uC.xy)*uC.z;float cr=cos(uC.w),sr=sin(uC.w);s2=vec2(cr*s2.x-sr*s2.y,sr*s2.x+cr*s2.y);gl_Position=vec4(s2.x*uV.x,-s2.y*uV.y,0.,1.);}`;
  const FS = `precision highp float;varying vec2 v;varying vec2 w;uniform sampler2D t;uniform vec4 uT,uA,uSil,uRim,uFog;uniform vec2 uR2;uniform vec4 uL[4];uniform vec4 uN[4];uniform float uAdd,uLi;
void main(){vec4 c=texture2D(t,v);vec3 l=uA.rgb;for(int i=0;i<4;i++){float d=length((w-uL[i].xy)*vec2(1.,1.15))/uL[i].z;float f=max(0.,1.-d);l+=uN[i].rgb*f*f*uN[i].w;}l=min(l,vec3(1.22)+.12*max(vec3(0.),l-1.22));
vec3 r=c.rgb*mix(vec3(1.),l,uLi)*uT.rgb;if(uRim.a>0.){float e=c.a*(1.-texture2D(t,v+uR2).a);r+=uRim.rgb*uRim.a*e;}
r=mix(r,uSil.rgb*c.a,uSil.a);r=mix(r,uFog.rgb*c.a,uFog.a);gl_FragColor=vec4(r*uT.a,c.a*uT.a*(1.-uAdd));}`;
  const TR = {}, ATLAS = {};
  const lade = w => ATLAS[w] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete ATLAS[w]; no(Error(w)); }; i.src = `img/trick-${w}.webp?v=64`; });
  class Buehne {
    constructor(el) {
      const c = this.c = document.createElement('canvas'); c.className = 'f-bild'; el.append(c); this.el = el;
      const o = { alpha: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: !!window.FILMBILD }, g = this.g = c.getContext('webgl2', o) || c.getContext('webgl', o); if (!g) throw Error('WebGL'); this.zwei = typeof WebGL2RenderingContext !== 'undefined' && g instanceof WebGL2RenderingContext;
      const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); return x; }, p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); g.useProgram(p);
      this.u = new Proxy({}, { get: (m, n) => n in m ? m[n] : m[n] = g.getUniformLocation(p, n) });
      const netz = n => { const a = [], b = []; for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) a.push(x / n, y / n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * (n + 1) + x; b.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); } const A = g.createBuffer(), B = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, A); g.bufferData(g.ARRAY_BUFFER, new Float32Array(a), g.STATIC_DRAW); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, B); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(b), g.STATIC_DRAW); return { A, B, n: b.length }; };
      this.viereck = netz(1); this.gitter = netz(44); g.enableVertexAttribArray(0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); this.tx = {}; this.P = new Float32Array(40); this.K = new Float32Array(40); this.mass();
    }
    netz(n) { if (this.jetzt === n) return; this.jetzt = n; const g = this.g; g.bindBuffer(g.ARRAY_BUFFER, n.A); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, n.B); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); }
    mass() { const r = this.el.getBoundingClientRect(), d = window.FILMBILD ? 1 : Math.min(window.devicePixelRatio || 1, 2), w = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; } this.g.viewport(0, 0, w, h); const s = Math.max(Math.min(h / 900, w / 1140), h / 1560); this.sx = w / s; this.sy = h / s; }
    textur(q) { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, q); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (this.zwei) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); return t; }
    /* Kulisse oder Requisit: einmal malen, dann behalten */
    hol(n) { const a = this.tx[n]; if (a) return a; const r = TR[n]; if (!r) throw Error('Bild ' + n); const [c, g] = bild(r.w, r.h); r.f(g, r.w, r.h); return this.tx[n] = { t: this.textur(r.u ? unscharf(c, r.u) : c), w: r.w, h: r.h, ax: r.ax, ay: r.ay }; }
    weg() { const e = this.g.getExtension('WEBGL_lose_context'); this.c.remove(); e && e.loseContext(); }
  }
  /* Alles, was eine Szene zeichnen kann */
  class Szene {
    constructor(b, film) { this.b = b; this.f = film; this.neu(); }
    neu() { this.cx = 0; this.cy = 0; this.zo = 1; this.ro = 0; this.amb = [1, 1, 1]; this.L = []; this.rim = null; this.li = 1; }
    kam(x, y, z = 1, r = 0) { const eng = kl((1500 - this.b.sx) / 260); z = 1 + (z - 1) * (1 - .62 * eng); x *= 1 - .5 * eng; this.cx = x; this.cy = y; this.zo = z; this.ro = r; }
    licht(a, ...L) { this.amb = typeof a === 'number' ? [a, a, a] : a; this.L = L; }
    _los(tex, B, U, M, O, o, fig) {
      const { g, u } = this.b, p = o.p ?? 1, z = 1 + (this.zo - 1) * p; g.uniform4fv(u.uB, B); g.uniform4fv(u.uU, U); g.uniform4fv(u.uM, M); g.uniform2fv(u.uO, O); g.uniform4f(u.uC, this.cx * p, this.cy * p, z, this.ro); g.uniform2f(u.uV, 2 / this.b.sx, 2 / this.b.sy);
      const t = hex(o.t || [1, 1, 1]); g.uniform4f(u.uT, t[0], t[1], t[2], o.a ?? 1); const s = o.sil; g.uniform4fv(u.uSil, s ? [...hex(s[0]), s[1]] : [0, 0, 0, 0]); const f = o.neb; g.uniform4fv(u.uFog, f ? [...hex(f[0]), f[1]] : [0, 0, 0, 0]);
      g.uniform4fv(u.uA, [...this.amb, 1]); const L = new Float32Array(16), N = new Float32Array(16); for (let i = 0; i < 4; i++) { const l = this.L[i]; L[i * 4 + 2] = 1; if (l) { L.set([l.x, l.y, l.r], i * 4); N.set([...hex(l.c), l.i ?? 1], i * 4); } } g.uniform4fv(u.uL, L); g.uniform4fv(u.uN, N); g.uniform1f(u.uLi, o.hell ?? this.li); g.uniform1f(u.uAdd, o.add ? 1 : 0);
      const r = fig && (o.rim === undefined ? this.rim : o.rim); g.uniform4fv(u.uRim, r ? [...hex(r.c), r.i] : [0, 0, 0, 0]); if (r) g.uniform2f(u.uR2, (o.fl ? -1 : 1) * r.x / AW, r.y / AH); g.bindTexture(g.TEXTURE_2D, tex); g.uniform1i(u.uF, fig || 0); const n = fig ? this.b.gitter : this.b.viereck; this.b.netz(n); g.drawElements(g.TRIANGLES, n.n, g.UNSIGNED_SHORT, 0);
    }
    /* Bild setzen. s Grösse, sx/sy Streckung, r Drehung in Grad, p Tiefe, a Deckung, add Leuchten */
    B(n, x = 0, y = 0, o = {}) { if ((o.a ?? 1) <= .003) return; const e = typeof n === 'string' ? this.b.hol(n) : n, s = o.s ?? 1, sx = s * (o.sx ?? 1) * (o.fl ? -1 : 1), sy = s * (o.sy ?? 1), r = (o.r || 0) * rad, c = Math.cos(r), d = Math.sin(r), ax = o.ax ?? e.ax ?? .5, ay = o.ay ?? e.ay ?? .5; this._los(e.t, [-e.w * ax, -e.h * ay, e.w, e.h], [0, 0, 1, 1], [c * sx, d * sx, -d * sy, c * sy], [x, y], o, 0); }
    kulisse(n, p, o = {}) { this.B(n, 0, 0, { p, ...o }); }
    schein(x, y, r, c = '#ffc870', a = .6, o = {}) { this.B('schein', x, y, { s: r / 128, t: c, a, add: 1, hell: 0, ...o }); }
    strahlen(x, y, r, c, a, dreh, o = {}) { this.B('strahlen', x, y, { s: r / 256, t: c, a, r: dreh, add: 1, hell: 0, ...o }); }
    /* Bär. h Höhe, x/y Füsse. kopf Neigung, nick Kopf tiefer, lehn, sq Stauchung, ar/al Arme in Grad, mund, brau, zu Augen, lach */
    baer(w, x, y, o = {}) {
      const saat = o.saat ?? TAKT[w], t = this.t + saat * 7, F = FIG[w], h = o.h ?? 640, s = h / 3235 * 1, fl = o.fl ? -1 : 1, rr = (o.r || 0) * rad, c = Math.cos(rr), d = Math.sin(rr), leb = o.leb ?? 1, { g, u, P, K } = this.b, tex = this.b.at[w];
      const M = [c * s * fl, d * s * fl, -d * s, c * s], O = [x - (M[0] * 1760 + M[2] * 3235), y - (M[1] * 1760 + M[3] * 3235)], atm = Math.sin(t * 2.3) * .008 * leb, sq = (o.sq ?? 1) + atm, Kk = [(o.lehn || 0) + Math.sin(t * .9) * .008 * leb, sq, 1 + (1 - sq) * .7];
      if (o.schatten !== 0) this.B('schatten', x, y - h * .012, { s: h / 640, sx: 1.05, a: (o.schatten ?? .5) * (o.a ?? 1), hell: 0, p: o.p });
      P.fill(0); K.fill(0); let n = 0; const zwick = (q, dx, dy, sx, sy, rf = 1) => { if (n > 9 || !q) return; P.set([q[0], q[1], q[2] * rf, 0], n * 4); K.set([dx, dy, sx, sy], n * 4); n++; };
      const takt = ((this.t + saat * 3.7) / 5.4) % 1, zu = Math.max(o.zu || 0, leb && !KNOPF[w] && takt < .03 ? Math.sin(takt / .03 * Math.PI) * .7 : 0), br = (o.brau || 0), bl = o.blick || 0;
      F.a.forEach(q => zwick(q, bl * 26, zu * 14, 1 + .05 * zu + .06 * Math.max(0, br), 1 - .88 * zu + .1 * Math.max(0, br), 1.75)); F.b.forEach((q, i) => zwick(q, br < 0 ? (i ? -1 : 1) * br * -18 : 0, -br * 62 + zu * 22, 1, 1, 1.35)); const m = (o.mund || 0); zwick(F.m, 0, m * 26, 1 + .1 * m, 1 + .42 * m, 1.25); if (F.l) zwick(F.l, (o.lach || 0) * 22, (o.lach || 0) * -62, 1, 1, 1.3); if (F.z) zwick(F.z, Math.sin(t * 3.1) * 16 * leb + (o.zunge || 0) * 20, Math.sin(t * 2.3) * 10 * leb, 1, 1 + .05 * Math.sin(t * 2.7), 1.25);
      const ohr = (takt > .5 && takt < .56 ? Math.sin((takt - .5) / .06 * TAU) * 22 : 0) * leb + (o.ohr || 0) * 30; zwick([1120, 430, 420], ohr * .6, -ohr, 1, 1); zwick([2340, 560, 460], -ohr * .5, -ohr, 1, 1);
      g.uniform4fv(u.uP, P); g.uniform4fv(u.uQ, K); g.uniform3fv(u.uK, Kk);
      const teil = (n, f, G, D, S) => { const T = TEIL[n]; g.uniform4fv(u.uG, G); g.uniform2fv(u.uD, D); g.uniform4fv(u.uS, S); this._los(tex, T.slice(0, 4), [T[4] / AW, T[5] / AH, T[6] / AW, T[7] / AH], M, O, o, f); }, nul = () => { g.uniform4fv(u.uP, new Float32Array(40)); };
      const sw = Math.sin(t * 1.7) * 1.6 * leb, halt = (q, a, b) => { if (!q) return [a || 0, b ?? .1, 0]; const [n, g = 1, wa = 0, von = 'ruh'] = q, A = ARM[von], B = ARM[n]; return [mix(A[0], B[0], g) + wa, mix(A[1], B[1], g) + wa * .006, g > .3 && B[2]]; }, [ar0, BR, vr] = halt(o.R, o.ar, o.br), [al0, BL, vl] = halt(o.L, o.al, o.bl), ar = ar0 + sw, al = al0 - sw, AR = () => teil('arm', 3, [1930, 1745, -ar * rad, BR], [1, 0], [0, 0, 0, 0]), AL = () => teil('arm', 3, [1930, 1745, al * rad, BL], [-1, 0], [0, 0, 1560, 1750]);
      const KO = () => teil('kopf', 2, [1700, 1640, ((o.kopf || 0) + Math.sin(t * 1.3) * .9 * leb) * rad, 0], [(o.vor || 0) * 40, (o.nick || 0) * 40 + atm * -900], [0, 0, 0, 0]);
      /* Pfotenspitzen für Requisiten */
      const pf = (px, py) => { const H = (3235 - py) / 3200; px += Kk[0] * H * H * 700; py = 3235 - (3235 - py) * Kk[1]; px = 1760 + (px - 1760) * Kk[2]; return [M[0] * px + M[2] * py + O[0], M[1] * px + M[3] * py + O[1]]; }, dreh = (lx, ly, a) => [lx * Math.cos(a) - ly * Math.sin(a), lx * Math.sin(a) + ly * Math.cos(a)];
      const spitze = (be, w, sg) => { const A = be * 1.745, L = 660 - 110; let x, y; if (Math.abs(A) < .01) { x = 117; y = 660; } else { const u = 480, r = 480 / A, re = L - u, al = r * Math.sin(A) + re * Math.cos(A), si = r * (1 - Math.cos(A)) + re * Math.sin(A); x = 23.7 + .1676 * al + .9859 * si; y = 110 + .9859 * al - .1676 * si; } return dreh(sg * x, y, w); }, a1 = spitze(BR, -ar * rad, 1), a2 = spitze(BL, al * rad, -1), hand = () => ({ r: pf(1930 + a1[0], 1745 + a1[1]), l: pf(1560 + a2[0] * .9, 1750 + a2[1] * .9), kopf: pf(1700, 1000), s: h / 640 });
      const wieder = () => { if (o.griff) { g.uniform4fv(u.uP, new Float32Array(40)); g.uniform4fv(u.uQ, K); g.uniform3fv(u.uK, Kk); } };
      nul(); const arv = o.arv ?? vr, alv = o.alv ?? vl; if (!alv) AL(); teil('rumpf', 1, [0, 0, 0, 0], [0, 0], [atm * 1.6 + (o.bauch || 0), 0, 0, 0]); if (!arv) { o.griff && o.griff(hand()); wieder(); AR(); } g.uniform4fv(u.uP, P); KO(); nul(); if (alv) AL(); if (arv) { o.griff && o.griff(hand()); wieder(); AR(); } return hand();
    }
    /* Teilchen: f(i, zufall) liefert x, y, Grösse, Deckung, Drehung */
    viele(n, bildn, f, o = {}) { for (let i = 0; i < n; i++) { const z = zuf(i * 7919 + (o.saat || 1)), q = f(i, z); if (q && q[3] > .01) this.B(q[5] || bildn, q[0], q[1], { s: q[2], a: q[3], r: q[4] || 0, hell: 0, ...o, ...(q[6] || {}) }); } }
    staub(n, c = '#ffe2a8', a = .5) { this.viele(n, 'punkt', (i, z) => { const v = 8 + z() * 16, x = (z() * 2000 + this.t * v) % 2000 - 1000, y = -420 + z() * 760 + Math.sin(this.t * .6 + i) * 26; return [x, y, .05 + z() * .11, a * (.35 + .65 * Math.abs(Math.sin(this.t * (.4 + z()) + i)))]; }, { add: 1, t: c, p: 1.1 }); }
    schnee(n, wind = 60, o = {}) { this.viele(n, 'flocke', (i, z) => { const q = .5 + z(), v = 70 + q * 90; return [((z() * 2200 + this.t * wind * q) % 2200 + 2200) % 2200 - 1100 + Math.sin(this.t + i) * 20, (z() * 1100 + this.t * v) % 1100 - 550, (.07 + q * .11), .9]; }, o); }
    regen(n, o = {}) { this.viele(n, 'regen', (i, z) => { const q = .6 + z() * .8; return [(z() * 2200 - this.t * 260 * q + 22000) % 2200 - 1100, (z() * 1200 + this.t * 1500 * q) % 1200 - 600, q, .35 * q, 10]; }, o); }
    rauch(x, y, n, o = {}) { this.viele(n, 'wolke', (i, z) => { const l = (this.t * (o.v || .3) + z()) % 1, w = (o.w || 60); return [x + (z() - .5) * w + Math.sin(l * 4 + i) * 22 * l, y - l * (o.h || 220), (.12 + l * .5) * (o.g || 1), (o.a || .5) * Math.sin(Math.PI * Math.min(1, l * 1.05)), z() * 360 + l * 60]; }, { t: o.c || '#fff', saat: o.saat || 3, p: o.p }); }
    konfetti(t, x, y, n = 70, o = {}) { const C = ['#e5180f', '#ffb800', '#2f8fff', '#35c46a', '#ff78d0', '#fff3dc']; if (t <= 0) return; this.viele(n, 'schnipsel', (i, z) => { const w = -Math.PI / 2 + (z() - .5) * 2.1, v = 500 + z() * 720, q = Math.min(t, 4), br = (1 - Math.exp(-1.6 * q)) / 1.6; return [x + Math.cos(w) * v * br + Math.sin(t * 3 + i) * 16, y + Math.sin(w) * v * br + 150 * q * q * .8, .5 + z() * .5, kl(4.2 - t), t * 260 * (z() - .5) * 3, 0, { t: C[i % 6], sy: Math.cos(t * (4 + z() * 5) + i) }]; }, { ...o, saat: 77 }); }
    /* Wucht: Lichtblitz, Druckwelle und Strahlen statt Wörter */
    wucht(x, y, q, g = 1) { if (q < 0 || q > 1.1) return; const e = 1 - Math.pow(1 - q / 1.1, 3); this.schein(x, y, 900 * g * (.4 + e), '#fff6d8', .9 * Math.exp(-q * 5)); this.B('stoss', x, y, { s: (.5 + e * 2.2) * g, r: 7, a: Math.exp(-q * 4.2), hell: 0 }); [0, .09].forEach(d => { const f = kl((q - d) / .8); if (f > 0 && f < 1) this.B('ringw', x, y, { s: (.2 + f * 3.4) * g, sy: .8, a: (1 - f) * .5, hell: 0 }); }); }
    wort(txt, x, y, s, o = {}) { const n = 'w:' + txt + (o.c || ''); TR[n] ||= { w: txt.length * 74 + 90, h: 200, f: (g, w, h) => schrift(g, txt, w / 2, h / 2, 120, o.c || '#fff3dc', { lw: 26 }) }; const Zb = this.zo, hb = txt.length * 31 * s / 120 + s * .3, gx = this.b.sx / 2 / Zb - hb, gy = this.b.sy / 2 / Zb - s * .72; x = gx > 0 ? kl(x, this.cx - gx, this.cx + gx) : this.cx; y = kl(y, this.cy - gy, this.cy + gy); this.B(n, x, y, { s: s / 120, hell: 0, ...o }); }
  }
  /* Grundbilder */
  const ding = (n, w, h, f, o = {}) => { TR[n] = { w, h, f, ...o }; };
  ding('schein', 256, 256, g => { g.fillStyle = R(g, 128, 128, 128, '#ffffffff', '#ffffff8a', '#ffffff30', '#ffffff0c', '#ffffff00'); g.fillRect(0, 0, 256, 256); });
  ding('schatten', 420, 90, (g) => { g.translate(210, 45); g.scale(1, .2); g.fillStyle = R(g, 0, 0, 210, '#0c0610ff', '#0c0610c0', '#0c061050', '#0c061000'); g.fillRect(-210, -225, 420, 450); });
  ding('strahlen', 512, 512, g => { g.translate(256, 256); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = R(g, 0, 0, 250, '#ffffffc0', '#ffffff50', '#ffffff00'); g.beginPath(); g.moveTo(0, 0); g.lineTo(-13 - i % 3 * 7, -252); g.lineTo(13 + i % 3 * 7, -252); g.fill(); } });
  ding('ringw', 512, 512, g => { g.lineWidth = 22; g.strokeStyle = '#fff6d8'; g.stroke(KR(256, 256, 236)); g.lineWidth = 7; g.stroke(KR(256, 256, 206)); });
  ding('stoss', 700, 700, g => { const z = zuf(6); g.translate(350, 350); g.fillStyle = '#fff6d8'; for (let i = 0; i < 26; i++) { g.rotate(TAU / 26); const a = 150 + z() * 70, b = 250 + z() * 96, w = 4 + z() * 9; g.beginPath(); g.moveTo(-w / 2, -a); g.lineTo(0, -b); g.lineTo(w / 2, -a); g.lineTo(0, -a + 26); g.fill(); } });
  ding('punkt', 128, 128, g => { g.fillStyle = R(g, 64, 64, 64, '#fff', '#ffffffb0', '#ffffff20', '#ffffff00'); g.fillRect(0, 0, 128, 128); });
  ding('flocke', 128, 128, g => { g.fillStyle = R(g, 64, 64, 62, '#fff', '#fff', '#ffffffd0', '#ffffff00'); g.fillRect(0, 0, 128, 128); });
  ding('regen', 10, 90, g => { g.fillStyle = V(g, 0, 0, 0, 90, '#cfe2ff00', '#e8f1ffff'); g.fillRect(3, 0, 4, 90); });
  ding('wolke', 200, 200, g => { const z = zuf(5); for (let i = 0; i < 9; i++) { const x = 100 + (z() - .5) * 80, y = 100 + (z() - .5) * 80, r = 34 + z() * 30; g.fillStyle = R(g, x, y, r, '#ffffffa0', '#ffffff60', '#ffffff00'); g.fillRect(0, 0, 200, 200); } });
  ding('schnipsel', 26, 18, g => { g.fillStyle = '#fff'; g.fillRect(1, 1, 24, 16); });
  ding('dunkel', 512, 512, g => { g.fillStyle = R(g, 256, 256, 362, '#08040a00', '#08040a00', '#08040a18', '#08040a7a'); g.fillRect(0, 0, 512, 512); });
  ding('voll', 8, 8, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); });
  /* ---------- Film ---------- */
  const WELTEN = {};
  class Film2D {
    constructor(el, welt, code, host, schnitt) {
      const w = this.w = WELTEN[welt]; this.welt = welt; this.code = code; this.b = new Buehne(el); this.b.at = {}; const gaeste = ['labor', 'schiff', 'winter', 'casino', 'gummi', 'detektiv', 'tempel', 'orakel'].filter(x => Film2D.da[x]); gaeste.forEach(x => this.b.at[x] = this.b.textur(Film2D.da[x]));
      this.s = new Szene(this.b, this); this.W = { shots: schnitt || (code ? WELTEN._ende(welt, code, host) : w.shots) }; this.K = { R: { domElement: this.b.c } }; this.i = 0; this.t = 0; this.ro = new ResizeObserver(() => { if (!this.tot) { this.b.mass(); this.laeuft || this.zeichne(this.i, this.t); } }); this.ro.observe(el);
    }
    get laenge() { return this.W.shots.reduce((a, s) => a + s.d, 0); }
    szene(i) { this.i = i; this.t = 0; this.zeit = performance.now(); }
    zeichne(i, t) {
      const S = this.s, q = this.W.shots[i]; this.t = t; S.neu(); S.t = t; S.d = q.d; const { g } = this.b; g.clearColor(.03, .02, .04, 1); g.clear(g.COLOR_BUFFER_BIT); q.f(S, t, q);
      S.zo = 1; S.cx = S.cy = S.ro = 0; S.B('dunkel', 0, 0, { sx: this.b.sx / 512, sy: this.b.sy / 512, hell: 0 }); const ab = 1 - k(t, 0, .45); if (ab > 0 && q.auf !== 0) S.B('voll', 0, 0, { sx: this.b.sx / 8, sy: this.b.sy / 8, t: [.03, .02, .04], a: ab, hell: 0 });
    }
    /* Kulissen der nächsten Szenen in kleinen Häppchen vorbereiten, damit nichts ruckelt */
    vorwaermen() { const J = []; this.W.shots.forEach((q, i) => i && [.12, .5, .9].forEach(a => J.push([i, q.d * a]))); const naechst = () => { if (this.tot || !J.length) return; const [i, t] = J.shift(), ti = this.t; try { this.zeichne(i, t); } catch { } this.zeichne(this.i, ti); setTimeout(naechst, 260); }; setTimeout(naechst, 700); }
    start() { this.laeuft = true; this.vorwaermen(); this.zeit = performance.now(); const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches; const lauf = n => { if (this.tot || !this.laeuft) return; requestAnimationFrame(lauf); if (document.hidden) { this.zeit = n - this.t * 1000; return; } if (ruhig) { if (this.ri !== this.i) { this.ri = this.i; this.zeichne(this.i, this.W.shots[this.i].d * .7); } return; } this.zeichne(this.i, Math.max(0, (n - this.zeit) / 1000)); }; requestAnimationFrame(lauf); }
    weg() { if (this.tot) return; this.tot = true; this.laeuft = false; this.ro.disconnect(); this.b.weg(); }
  }
  Film2D.da = {};
  Film2D.laden = (...w) => Promise.all([...new Set(w)].map(x => lade(x).then(i => Film2D.da[x] = i)).concat([document.fonts?.load('40px Lilita'), document.fonts?.load('40px Rubik')]));
  return { Film: Film2D, WELTEN, TR, ding, Z, RR, KR, V, R, KS, in_, schrift, zuf, k, kl, mix, fed, I, TAU, Q };
})();
