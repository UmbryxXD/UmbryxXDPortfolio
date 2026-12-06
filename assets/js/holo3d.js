/* =====================================================================
   Holo3D: a tiny particle-hologram engine (no libraries).
   Thousands of points morph between shapes: the Zenvyx "Z", a neural
   sphere and a containment cube. Mouse pushes the particles around.
   Usage: const h = Holo3D.create(containerEl); h.morph('logo'|'ai'|'cube');
   ===================================================================== */
(function () {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 3400;

  /* ---- shape generators: each returns an array of [x,y,z] with length N ---- */
  function fit(arr) { const out = []; for (let i = 0; i < N; i++) out.push(arr[i % arr.length]); for (let i = out.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [out[i], out[j]] = [out[j], out[i]]; } return out; }

  function logoShape() {
    const s = 240, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineJoin = 'miter';
    x.beginPath(); [[50, 58], [196, 58], [196, 86], [112, 154], [196, 154], [196, 182], [50, 182], [50, 154], [134, 86], [50, 86]].forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill();
    x.lineWidth = 6; x.beginPath(); [[78, 42], [88, 14], [106, 32], [123, 8], [140, 32], [158, 14], [168, 42]].forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
    const d = x.getImageData(0, 0, s, s).data, pts = [];
    for (let yy = 0; yy < s; yy += 3) for (let xx = 0; xx < s; xx += 3) if (d[(yy * s + xx) * 4 + 3] > 128) { const X = xx - 124, Y = yy - 104; pts.push([X, Y, -9], [X, Y, 9]); if (Math.random() < .4) pts.push([X + rnd(-1.5, 1.5), Y + rnd(-1.5, 1.5), rnd(-9, 9)]); }
    const solid = pts.length;
    for (let i = 0; i < 520; i++) { const a = i / 520 * 6.2832; pts.push([Math.cos(a) * 122, Math.sin(a) * 122 - 4, 0]); }
    for (let i = 0; i < 360; i++) { const a = i / 360 * 6.2832; pts.push([Math.cos(a) * 138, 0 + Math.sin(a) * 28 + 0, Math.sin(a) * 138 * .0 + Math.cos(a) * 0 + (Math.sin(a * 1)) * 0]); }
    return fit(pts);
  }
  function sphereShape() {
    const pts = [], n = 2600; for (let i = 0; i < n; i++) { const t = Math.acos(1 - 2 * (i + .5) / n), p = Math.PI * (1 + Math.sqrt(5)) * i, r = 112; pts.push([Math.sin(t) * Math.cos(p) * r, Math.cos(t) * r, Math.sin(t) * Math.sin(p) * r]); }
    for (let i = 0; i < 520; i++) { const t = Math.acos(1 - 2 * (i + .5) / 520), p = Math.PI * (1 + Math.sqrt(5)) * i, r = 58; pts.push([Math.sin(t) * Math.cos(p) * r, Math.cos(t) * r, Math.sin(t) * Math.sin(p) * r]); }
    for (let i = 0; i < 80; i++) pts.push([rnd(-12, 12), rnd(-12, 12), rnd(-12, 12)]);
    return fit(pts);
  }
  function cubeShape() {
    const pts = [];
    const edges = (h, per) => { const v = []; for (let i = 0; i < 8; i++) v.push([(i & 1 ? 1 : -1) * h, (i & 2 ? 1 : -1) * h, (i & 4 ? 1 : -1) * h]);
      for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const d = (a ^ b); if (d === 1 || d === 2 || d === 4) for (let k = 0; k < per; k++) { const t = k / per; pts.push([v[a][0] + (v[b][0] - v[a][0]) * t, v[a][1] + (v[b][1] - v[a][1]) * t, v[a][2] + (v[b][2] - v[a][2]) * t]); } } };
    edges(84, 170); edges(38, 80);
    for (let i = 0; i < 700; i++) { const f = i % 6, u = rnd(-84, 84), w = rnd(-84, 84), s = f % 2 ? 84 : -84; pts.push(f < 2 ? [s, u, w] : f < 4 ? [u, s, w] : [u, w, s]); }
    for (let i = 0; i < 160; i++) pts.push([rnd(-14, 14), rnd(-14, 14), rnd(-14, 14)]);
    return fit(pts);
  }
  const SHAPES = {}; const make = { logo: logoShape, ai: sphereShape, cube: cubeShape };

  function create(host) {
    const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:92%;pointer-events:none;z-index:3'; host.append(cv);
    const x = cv.getContext('2d'); let W = 0, H = 0, dpr = 1, col = '#19e3ff', fr = 0, yaw = 0, pitch = -.12, mx = 0, my = 0, mxs = -999, mys = -999, kind = 'logo', alive = true;
    const P = new Float32Array(N * 3), T = new Float32Array(N * 3), V = new Float32Array(N * 3);
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }
    size(); new ResizeObserver(size).observe(cv);
    const readCol = () => { col = getComputedStyle(document.documentElement).getPropertyValue('--c').trim() || '#19e3ff'; };
    readCol(); document.addEventListener('ux:mode', readCol);
    host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); mxs = e.clientX - r.left; mys = e.clientY - r.top; mx = mxs / r.width * 2 - 1; my = mys / r.height * 2 - 1; });
    host.addEventListener('pointerleave', () => { mxs = mys = -999; mx = my = 0; });
    function morph(k, burst) {
      kind = k; const sh = SHAPES[k] || (SHAPES[k] = make[k]());
      for (let i = 0; i < N; i++) { T[i * 3] = sh[i][0]; T[i * 3 + 1] = sh[i][1]; T[i * 3 + 2] = sh[i][2]; if (burst !== false) { const a = rnd(0, 6.283), b = rnd(-1, 1), r = rnd(80, 230); V[i * 3] = Math.cos(a) * r * .1; V[i * 3 + 1] = b * r * .1; V[i * 3 + 2] = Math.sin(a) * r * .1; P[i * 3] += Math.cos(a) * r; P[i * 3 + 1] += b * r; P[i * 3 + 2] += Math.sin(a) * r; } }
    }
    /* start scattered, then assemble */
    for (let i = 0; i < N * 3; i++) P[i] = rnd(-260, 260); morph('logo', false);
    let scan = -1;
    function frame() {
      if (!alive) return; requestAnimationFrame(frame); if (document.hidden || !W) return; fr++; if (fr % 60 === 0) readCol();
      if (!reduce) yaw += .0045; const yw = (kind === 'logo' ? (reduce ? 0 : Math.sin(fr * .012) * .75) : yaw) + mx * .6, pt = pitch + my * .22;
      const cy = Math.cos(yw), sy = Math.sin(yw), cp = Math.cos(pt), sp = Math.sin(pt);
      const S = Math.min(W, H * .98) / 345, cx0 = W / 2, cy0 = H * .5, F = 460;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = col; x.globalCompositeOperation = 'lighter';
      if (scan < 0 && Math.random() < .006) scan = 0; if (scan >= 0) { scan += H / 70; if (scan > H + 40) scan = -1; }
      const flick = fr % 330 > 322 ? .45 : 1;
      for (let i = 0; i < N; i++) {
        const k3 = i * 3; P[k3] += (T[k3] - P[k3]) * .075 + V[k3]; P[k3 + 1] += (T[k3 + 1] - P[k3 + 1]) * .075 + V[k3 + 1]; P[k3 + 2] += (T[k3 + 2] - P[k3 + 2]) * .075 + V[k3 + 2];
        V[k3] *= .9; V[k3 + 1] *= .9; V[k3 + 2] *= .9;
        let X = P[k3], Y = P[k3 + 1], Z = P[k3 + 2];
        const x1 = X * cy + Z * sy, z1 = -X * sy + Z * cy, y2 = Y * cp - z1 * sp, z2 = Y * sp + z1 * cp;
        const k = F / (F + z2 * S * .9); let px = cx0 + x1 * S * k, py = cy0 + y2 * S * k;
        const dx = px - mxs, dy = py - mys, dd = dx * dx + dy * dy; if (dd < 4900) { const d = Math.sqrt(dd) || 1, f = (70 - d) / 70 * 22; px += dx / d * f; py += dy / d * f; }
        let a = (.28 + .72 * (z2 / 140 * -.5 + .5)) * flick; if (a < .12) a = .12; if (scan >= 0 && Math.abs(py - scan) < 16) a = Math.min(1, a + .6);
        x.globalAlpha = a > 1 ? 1 : a; const sz = (1.1 + 1.3 * k) ; x.fillRect(px, py, sz, sz);
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    frame();
    return { morph, destroy() { alive = false; cv.remove(); }, get kind() { return kind; } };
  }
  window.Holo3D = { create };
})();
