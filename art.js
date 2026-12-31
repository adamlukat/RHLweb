// Illustrations: thin outlines filled with dots that gather into a shape, then turn slowly.
// Use one with <canvas class="art" data-art="city"></canvas>. Names are the keys of `scenes`.
{
  const BONE = '240,237,228', MIST = '143,165,191', BRASS = '176,141,79';
  const TAU = Math.PI * 2, { sin, cos, sqrt, min, max, abs, floor, PI } = Math;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Seeded random numbers, so every visit draws the same picture.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const between = (a, b) => a + (b - a) * rnd();
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const size = () => .5 + 2.6 * rnd() ** 5;
  const dot = (x, y, z, r = size(), c = rnd() < .3 ? MIST : BONE) => ({ p: [x, y, z], r, c });
  const along = (a, b, n, r, c) => Array.from({ length: n }, (_, i) => dot(...mix(a, b, n < 2 ? .5 : i / (n - 1)), r, c));
  const ring = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n * TAU));
  const ball = (n, r, o = [0, 0, 0]) => Array.from({ length: n }, (_, i) => {
    const y = 1 - 2 * (i + .5) / n, q = sqrt(1 - y * y), a = i * 2.39996;
    return dot(o[0] + r * q * cos(a), o[1] + r * y, o[2] + r * q * sin(a));
  });
  const box = (x0, x1, y0, y1, z0, z1) => [
    [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]],
    [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z0]],
    [[x0, y0, z0], [x0, y0, z1]], [[x1, y0, z0], [x1, y0, z1]], [[x0, y1, z0], [x0, y1, z1]], [[x1, y1, z0], [x1, y1, z1]]
  ];
  const at = (path, k) => { const f = k * (path.length - 1), i = min(floor(f), path.length - 2); return mix(path[i], path[i + 1], f - i); };

  const scenes = {
    institution() {
      const lines = [...box(-.98, .98, -.8, -.7, -.5, .5), ...box(-.88, .88, -.7, -.6, -.42, .42), ...box(-.85, .85, .34, .46, -.4, .4)], dots = [];
      for (const z of [.4, -.4]) lines.push([[-.92, .46, z], [0, .9, z], [.92, .46, z], [-.92, .46, z]]);
      lines.push([[0, .9, .4], [0, .9, -.4]]);
      for (let i = 0; i < 6; i++) {
        const x = -.72 + i * .288;
        for (const d of [-.05, .05]) lines.push([[x + d, -.6, .34], [x + d, .34, .34]]);
        for (const d of [-.045, 0, .045]) dots.push(...along([x + d, -.56, .34], [x + d, .3, .34], 15));
        dots.push(...along([x, -.56, -.34], [x, .3, -.34], 9, .8, MIST));
      }
      for (let i = 0; i < 90; i++) { const x = between(-.8, .8); dots.push(dot(x, .5 + rnd() * (.36 - .4 * abs(x)), .4)); }
      dots.push(...along([-.95, -.75, .5], [.95, -.75, .5], 34), dot(0, .62, .42, 4, BRASS));
      return { lines, dots, pitch: .14 };
    },
    doorway() {
      const dx = -.46, dz = .42, dots = [];
      const leaf = [[-.31, -.75, 0], [-.31 + dx, -.75, dz], [-.31 + dx, .75, dz], [-.31, .75, 0]];
      const lines = [[[-.36, -.75, 0], [-.36, .8, 0], [.36, .8, 0], [.36, -.75, 0]], [[-.31, -.75, 0], [-.31, .75, 0], [.31, .75, 0], [.31, -.75, 0]], leaf, [[-1, -.75, 0], [1, -.75, 0]], [[-.31, -.75, 0], [-.62, -.75, 1]], [[.31, -.75, 0], [.85, -.75, 1]]];
      for (let i = 0; i < 9; i++) if (i % 2) dots.push(...along([-.31 + dx * i / 9, -.66, dz * i / 9], [-.31 + dx * i / 9, .66, dz * i / 9], 14, .8, MIST));
      for (let i = 0; i < 150; i++) { const z = rnd(), k = rnd(); dots.push(dot(-.31 - .31 * z + k * (.62 + .85 * z), -.75, z)); }
      for (let i = 0; i < 130; i++) dots.push(dot(between(-.28, .28), between(-.7, .72), -.02, undefined, BONE));
      const flows = Array.from({ length: 7 }, (_, i) => ({ path: [[between(-.2, .2), -.3 + i * .08, -1], [between(-.18, .18), -.3 + i * .06, 0], [between(-.6, .85), -.5 + i * .16, 1.05]], n: 3, speed: .1, r: 2.4, c: i === 3 ? BRASS : BONE }));
      return { lines, dots, flows, yaw: -.22, pitch: .24 };
    },
    together() {
      const ends = [[-.78, .5, .2], [.78, .56, -.2], [-.7, -.58, -.2], [.76, -.5, .25]], lines = [], dots = ball(150, .3), flows = [];
      dots.push(dot(0, 0, 0, 5, BRASS));
      lines.push(ring(48, a => [.36 * cos(a), .36 * sin(a), 0]), ring(48, a => [.36 * cos(a), .1 * sin(a), .34 * sin(a)]));
      ends.forEach((e, i) => {
        dots.push(...ball(58, .19, e));
        lines.push(ring(36, a => [e[0] + .24 * cos(a), e[1] + .24 * sin(a), e[2]]));
        const path = Array.from({ length: 13 }, (_, k) => { const q = mix(e, [0, 0, 0], k / 12); return [q[0], q[1] + .14 * sin(k / 12 * PI) * (i % 2 ? 1 : -1), q[2]]; });
        lines.push(path); flows.push({ path, n: 5, speed: .16, r: 2 });
        const next = ends[[1, 3, 0, 2][i]]; lines.push([e, next]);
      });
      return { lines, dots, flows };
    },
    city() {
      const lines = [], dots = [];
      [[-.95, -.62, .05, -.3, .1], [-.55, -.22, .62, -.4, 0], [-.14, .2, .9, -.2, .22], [.28, .56, .34, -.45, -.05], [.62, .95, .6, -.2, .2], [-.72, -.34, -.32, .22, .55], [.3, .66, -.18, .3, .62]].forEach(([x0, x1, top, z0, z1], b) => {
        lines.push(...box(x0, x1, -.8, top, z0, z1));
        const rows = floor((top + .8) / .115);
        for (let r = 0; r < rows; r++) for (let c = 0; c < 4; c++) {
          const y = -.73 + r * .115, lit = rnd();
          dots.push(dot(x0 + (c + .5) * (x1 - x0) / 4, y, z1, lit > .9 ? 2.8 : lit > .5 ? 1.4 : .7, b === 2 && lit > .93 ? BRASS : undefined));
          if (c < 2) dots.push(dot(x1, y, z0 + (c + .5) * (z1 - z0) / 2, .8, MIST));
        }
      });
      lines.push([[-1.05, -.8, .7], [1.05, -.8, .7], [1.05, -.8, -.6], [-1.05, -.8, -.6], [-1.05, -.8, .7]]);
      return { lines, dots, pitch: .24, yaw: -.35 };
    },
    flame() {
      const wide = (k, s) => s * 1.02 * sin(PI * k ** .62) * (1 - k) ** .28, dots = [], lines = [];
      const lean = k => .16 * sin(k * 4.2) * k;
      for (const [s, h, n] of [[.62, 1.75, 330], [.3, .95, 130]]) {
        for (let i = 0; i < n; i++) { const k = rnd() ** 1.15, a = rnd() * TAU, w = wide(k, s); dots.push(dot(lean(k) + w * cos(a), -.88 + h * k, w * sin(a), undefined, s < .5 && rnd() < .16 ? BRASS : undefined)); }
        for (const a of [0, PI / 2, PI, PI * 1.5]) lines.push(Array.from({ length: 41 }, (_, i) => { const k = i / 40, w = wide(k, s); return [lean(k) + w * cos(a), -.88 + h * k, w * sin(a)]; }));
      }
      lines.push(ring(48, a => [.7 * cos(a), -.92, .7 * sin(a)]), ring(48, a => [.46 * cos(a), -.92, .46 * sin(a)]));
      const flows = Array.from({ length: 9 }, () => { const x = between(-.25, .25), z = between(-.25, .25); return { path: [[x, -.7, z], [x * .8 + .08, 0, z * .7], [x * .3 - .04, .95, z * .2]], n: 1, speed: between(.12, .24), r: 2 }; });
      return { lines, dots, flows, spin: .25, pitch: .16 };
    },
    globe() {
      const on = (lon, lat, r = .8) => { const a = lon * PI / 180, b = lat * PI / 180; return [r * cos(b) * sin(a), r * sin(b), r * cos(b) * cos(a)]; };
      const dots = ball(300, .8), lines = [], flows = [];
      for (const lat of [-45, 0, 45]) lines.push(ring(60, a => on(a * 180 / PI, lat)));
      for (const lon of [0, 60, 120]) lines.push(ring(60, a => [.8 * cos(a) * sin(lon * PI / 180), .8 * sin(a), .8 * cos(a) * cos(lon * PI / 180)]));
      const home = [7.5, 9]; dots.push({ ...dot(...on(...home, .82), 5, BRASS) });
      for (const to of [[0, 51.5], [55, 25], [-74, 41], [103, 1], [28, -26], [121, 31]]) {
        const a = on(...home), b = on(...to); dots.push(dot(...b, 3, BONE));
        const path = Array.from({ length: 25 }, (_, i) => { const m = mix(a, b, i / 24), l = Math.hypot(...m), h = .8 + .26 * sin(i / 24 * PI); return m.map(v => v / l * h); });
        lines.push(path); flows.push({ path, n: 2, speed: .14, r: 2.2, c: BRASS });
      }
      return { lines, dots, flows, spin: .16, yaw: -.3, pitch: .3 };
    },
    court() {
      const X = .56, Z = 1.05, F = -.42, lines = [], dots = [];
      lines.push([[-X, F, -Z], [X, F, -Z], [X, F, Z], [-X, F, Z], [-X, F, -Z]], [[-X, F, -.72], [X, F, -.72]], [[-X, F, .72], [X, F, .72]], [[0, F, -.72], [0, F, .72]]);
      for (const s of [-1, 1]) lines.push([[-X, F, s * Z], [-X, F + .52, s * Z], [X, F + .52, s * Z], [X, F, s * Z]], [[-X, F + .52, s * Z], [-X, F + .52, s * .55], [-X, F, s * .55]], [[X, F + .52, s * Z], [X, F + .52, s * .55], [X, F, s * .55]]);
      lines.push([[-X, F, 0], [-X, F + .19, 0], [X, F + .19, 0], [X, F, 0]]);
      for (let r = 0; r < 5; r++) dots.push(...along([-X, F + .03 + r * .04, 0], [X, F + .03 + r * .04, 0], 26, r === 4 ? 1.6 : .8));
      for (let i = 0; i < 9; i++) for (let j = 0; j < 17; j++) dots.push(dot(-X + (i + .5) * X * 2 / 9, F, -Z + (j + .5) * Z * 2 / 17, rnd() < .1 ? 2.4 : .8, MIST));
      for (let i = 0; i < 90; i++) dots.push(dot(between(-X, X), between(F, F + .52), rnd() < .5 ? -Z : Z));
      const live = t => { const k = (t * .32) % 2, u = k < 1 ? k : 2 - k, x = .3 * sin(t * .7); return { dots: [{ p: [x, F + .06 + .62 * abs(sin(u * PI * 1.5 + .5)) * (1 - .35 * abs(u - .5)), -.9 + 1.8 * u], r: 5, c: BRASS }] }; };
      return { lines, dots, live, yaw: .62, pitch: .5, zoom: .84 };
    },
    ballot() {
      const lines = [...box(-.62, .62, -.82, .12, -.42, .42), [[-.28, .12, -.05], [.28, .12, -.05], [.28, .12, .05], [-.28, .12, .05], [-.28, .12, -.05]]], dots = [];
      for (let i = 0; i < 230; i++) dots.push(dot(between(-.58, .58), -.8 + .5 * rnd() ** 1.5, between(-.38, .38)));
      for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) dots.push(dot(-.56 + i * .102, -.74 + j * .11, .42, .8, MIST));
      const live = t => {
        const k = (t * .26) % 1, y = 1.02 - 1.15 * (k < .2 ? 0 : ((k - .2) / .8) ** 1.4), low = max(.12, y - .5), show = y > .12;
        if (!show) return {};
        const out = { lines: [[[-.22, low, 0], [-.22, y, 0], [.22, y, 0], [.22, low, 0]]], dots: [] };
        for (const [x, d] of [[-.12, .3], [-.07, .34], [-.03, .38], [.02, .31], [.07, .24], [.12, .17]]) if (y - d > .12) out.dots.push({ p: [x, y - d, .01], r: 2.6, c: BRASS });
        return out;
      };
      return { lines, dots, live, yaw: .4, pitch: .28 };
    },
    tree() {
      const lines = [], dots = [], flows = [];
      const grow = (p, a, b, len, depth, path) => {
        const e = [p[0] + len * sin(a) * cos(b), p[1] + len * cos(a), p[2] + len * sin(a) * sin(b)], way = [...path, e];
        lines.push([p, e]); dots.push(...along(p, e, depth > 3 ? 9 : 4, 1, MIST));
        if (!depth) { for (let i = 0; i < 5; i++) dots.push(dot(e[0] + between(-.09, .09), e[1] + between(-.07, .09), e[2] + between(-.09, .09))); if (rnd() < .16) flows.push({ path: way, n: 1, speed: .18, r: 2.4, c: BRASS }); return; }
        const kids = depth > 2 ? 3 : 2, turn = rnd() * TAU;
        for (let i = 0; i < kids; i++) grow(e, min(1.15, a * .72 + between(.22, .44)), turn + i * TAU / kids + between(-.3, .3), len * between(.72, .84), depth - 1, way);
      };
      grow([0, -.85, 0], .02, 0, .5, 4, [[0, -.85, 0]]);
      for (const r of [.2, .42, .66]) lines.push(ring(48, a => [r * cos(a), -.87, r * sin(a)]));
      dots.push(dot(0, -.87, 0, 5, BRASS));
      return { lines, dots, flows, spin: .16, pitch: .16 };
    },
    football() {
      const g = (1 + sqrt(5)) / 2, V = [], R = .82, unit = v => { const l = Math.hypot(...v); return v.map(q => q / l * R); };
      for (const s of [-1, 1]) for (const u of [-1, 1]) V.push([0, s, u * g], [s, u * g, 0], [u * g, 0, s]);
      const near = (a, b) => abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2) < .01;
      const lines = [], dots = [], bend = (a, b) => Array.from({ length: 6 }, (_, i) => unit(mix(a, b, i / 5)));
      V.forEach((v, i) => {
        const cut = V.filter(w => near(v, w)).map(w => mix(v, w, 1 / 3));
        cut.forEach((a, x) => cut.forEach((b, y) => { if (y > x && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .7) lines.push(bend(a, b)); }));
        for (let n = 0; n < 24; n++) { const a = cut[floor(rnd() * 5)], b = cut[floor(rnd() * 5)]; dots.push(dot(...unit(mix(mix(a, b, rnd()), v, rnd() * .6)), .9 + 2 * rnd() ** 2, i === 4 ? BRASS : BONE)); }
        V.forEach((w, j) => { if (j > i && near(v, w)) lines.push(bend(mix(v, w, 1 / 3), mix(v, w, 2 / 3))); });
      });
      dots.push(...ball(170, R).map(d => ({ ...d, r: .7, c: MIST })));
      return { lines, dots, spin: .4, pitch: .3 };
    },
    goals() {
      const lines = [], dots = [], step = TAU / 17;
      for (let i = 0; i < 17; i++) {
        const a0 = i * step + .035, a1 = (i + 1) * step - .035, arc = r => Array.from({ length: 9 }, (_, k) => { const a = a0 + (a1 - a0) * k / 8; return [r * sin(a), r * cos(a), 0]; });
        const out = arc(.9), inn = arc(.44).reverse(); lines.push([...out, ...inn, out[0]]);
        for (let n = 0; n < 24; n++) { const a = between(a0 + .02, a1 - .02), r = sqrt(between(.22, .77)); dots.push({ ...dot(r * sin(a), r * cos(a), between(-.05, .05)), seg: i }); }
      }
      dots.push(...ball(70, .2));
      return { lines, dots, roll: .07, glow: (d, t) => d.seg !== undefined && d.seg === floor(t * .9) % 17, pitch: -.35, yaw: .2 };
    },
    nigeria() {
      const edge = [[13.61,13.7],[13.76,13.49],[13.93,13.26],[14.06,13.08],[14.16,12.61],[14.17,12.52],[14.18,12.48],[14.19,12.45],[14.2,12.38],[14.27,12.36],[14.42,12.34],[14.52,12.3],[14.58,12.22],[14.59,12.21],[14.62,12.15],[14.63,12.11],[14.62,11.99],[14.6,11.83],[14.56,11.73],[14.58,11.59],[14.57,11.53],[14.56,11.49],[14.5,11.45],[14.41,11.4],[14.2,11.27],[14.14,11.25],[14.06,11.24],[13.98,11.21],[13.89,11.14],[13.7,10.87],[13.53,10.61],[13.48,10.38],[13.42,10.17],[13.27,10.04],[13.25,9.96],[13.24,9.92],[13.24,9.81],[13.22,9.65],[13.2,9.56],[13.17,9.54],[13.02,9.49],[12.93,9.43],[12.88,9.3],[12.86,9.17],[12.83,9.02],[12.81,8.89],[12.78,8.82],[12.73,8.74],[12.65,8.67],[12.58,8.62],[12.4,8.6],[12.31,8.42],[12.23,8.28],[12.23,8.23],[12.16,7.94],[12.03,7.73],[12.02,7.65],[12.02,7.59],[11.85,7.4],[11.81,7.35],[11.77,7.27],[11.81,7.2],[11.85,7.14],[11.86,7.12],[11.79,7.06],[11.66,6.95],[11.58,6.89],[11.56,6.85],[11.55,6.7],[11.53,6.65],[11.48,6.6],[11.4,6.53],[11.32,6.48],[11.24,6.45],[11.15,6.44],[11.11,6.46],[11.08,6.51],[11.03,6.7],[11.01,6.74],[10.95,6.78],[10.85,6.88],[10.74,6.99],[10.61,7.06],[10.58,7.06],[10.56,7.04],[10.52,6.93],[10.48,6.89],[10.41,6.88],[10.29,6.88],[10.2,6.89],[10.19,6.91],[10.17,6.96],[10.14,7],[10.04,6.92],[9.87,6.8],[9.82,6.78],[9.78,6.76],[9.73,6.65],[9.66,6.53],[9.57,6.47],[9.49,6.42],[9.44,6.37],[9.37,6.32],[9.24,6.19],[9.06,6.01],[9,5.92],[8.93,5.78],[8.9,5.63],[8.86,5.46],[8.8,5.2],[8.71,5.05],[8.64,4.93],[8.58,4.83],[8.56,4.76],[8.54,4.76],[8.52,4.72],[8.43,4.75],[8.39,4.81],[8.34,4.82],[8.25,4.92],[8.24,4.91],[8.33,4.66],[8.29,4.56],[8.03,4.56],[7.8,4.52],[7.64,4.52],[7.57,4.56],[7.53,4.65],[7.52,4.65],[7.51,4.59],[7.46,4.56],[7.28,4.55],[7.21,4.61],[7.14,4.68],[7.08,4.72],[7.09,4.69],[7.17,4.61],[7.16,4.51],[7.01,4.4],[6.92,4.39],[6.87,4.44],[6.84,4.52],[6.82,4.64],[6.79,4.72],[6.77,4.72],[6.78,4.65],[6.79,4.59],[6.79,4.47],[6.86,4.37],[6.76,4.34],[6.72,4.34],[6.63,4.34],[6.62,4.38],[6.6,4.46],[6.58,4.48],[6.55,4.34],[6.5,4.33],[6.46,4.33],[6.3,4.3],[6.26,4.31],[6.26,4.33],[6.28,4.37],[6.27,4.43],[6.22,4.39],[6.2,4.29],[6.17,4.28],[6.08,4.29],[5.97,4.34],[5.91,4.39],[5.8,4.46],[5.59,4.65],[5.55,4.73],[5.49,4.84],[5.45,4.95],[5.38,5.13],[5.4,5.14],[5.45,5.13],[5.48,5.15],[5.39,5.17],[5.37,5.19],[5.37,5.26],[5.37,5.34],[5.44,5.36],[5.5,5.38],[5.53,5.43],[5.55,5.47],[5.39,5.4],[5.23,5.48],[5.2,5.53],[5.21,5.57],[5.29,5.58],[5.39,5.57],[5.46,5.61],[5.42,5.63],[5.35,5.62],[5.33,5.65],[5.33,5.71],[5.3,5.69],[5.28,5.64],[5.17,5.6],[5.11,5.64],[5.11,5.73],[5.09,5.77],[5.04,5.8],[4.86,6.03],[4.64,6.22],[4.43,6.35],[4.13,6.41],[3.49,6.41],[3.45,6.43],[3.49,6.46],[3.55,6.48],[3.75,6.58],[3.72,6.6],[3.5,6.53],[3.43,6.52],[3.34,6.4],[2.77,6.38],[2.71,6.37],[2.71,6.43],[2.73,6.6],[2.75,6.66],[2.77,6.71],[2.75,6.77],[2.73,6.85],[2.72,6.98],[2.75,7.02],[2.76,7.07],[2.75,7.14],[2.75,7.39],[2.77,7.42],[2.78,7.44],[2.78,7.48],[2.75,7.54],[2.72,7.62],[2.72,7.72],[2.71,7.83],[2.69,7.87],[2.7,8.05],[2.71,8.27],[2.7,8.37],[2.72,8.44],[2.73,8.61],[2.73,8.78],[2.77,9.05],[2.9,9.06],[3.04,9.08],[3.11,9.19],[3.15,9.32],[3.14,9.45],[3.17,9.49],[3.22,9.57],[3.33,9.67],[3.32,9.78],[3.35,9.81],[3.4,9.84],[3.48,9.85],[3.56,9.91],[3.6,10.01],[3.65,10.16],[3.58,10.27],[3.58,10.29],[3.61,10.35],[3.65,10.41],[3.68,10.43],[3.76,10.41],[3.77,10.42],[3.79,10.44],[3.84,10.61],[3.83,10.65],[3.76,10.77],[3.75,10.85],[3.74,10.97],[3.72,11.08],[3.7,11.12],[3.66,11.15],[3.64,11.18],[3.49,11.4],[3.49,11.5],[3.56,11.63],[3.59,11.7],[3.65,11.73],[3.66,11.76],[3.65,11.8],[3.62,11.83],[3.61,11.89],[3.62,11.93],[3.64,11.97],[3.63,12.06],[3.63,12.2],[3.65,12.41],[3.65,12.53],[3.77,12.62],[3.95,12.78],[4.04,12.93],[4.09,13.06],[4.15,13.46],[4.19,13.48],[4.24,13.5],[4.42,13.65],[4.56,13.7],[4.66,13.73],[4.82,13.76],[4.92,13.75],[5.1,13.74],[5.24,13.76],[5.36,13.84],[5.42,13.86],[5.49,13.87],[5.84,13.77],[6.18,13.66],[6.25,13.67],[6.3,13.66],[6.38,13.6],[6.51,13.49],[6.59,13.41],[6.63,13.36],[6.81,13.11],[6.87,13.04],[6.94,13.01],[7,13],[7.06,13],[7.1,13.03],[7.17,13.09],[7.27,13.11],[7.36,13.11],[7.79,13.34],[7.83,13.34],[7.95,13.32],[8.09,13.29],[8.45,13.06],[8.75,12.91],[8.96,12.86],[9.2,12.82],[9.62,12.81],[9.93,13.14],[10.05,13.21],[10.19,13.27],[10.23,13.28],[10.47,13.33],[10.96,13.37],[11.41,13.35],[11.5,13.34],[11.69,13.3],[11.99,13.19],[12.12,13.09],[12.32,13.07],[12.46,13.09],[12.51,13.19],[12.66,13.33],[12.76,13.38],[12.87,13.45],[13.05,13.53],[13.19,13.57],[13.33,13.67],[13.43,13.7],[13.61,13.7]];
      const flat = ([lon, lat]) => [(lon - 8.65) * .19, (lat - 9.05) * .193, 0], shape = edge.map(flat), lines = [shape], dots = [], flows = [];
      const inside = (x, y) => { let hit = false; for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) { const [xi, yi] = shape[i], [xj, yj] = shape[j]; if (yi > y !== yj > y && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit; } return hit; };
      for (let x = -1.2; x < 1.2; x += .052) for (let y = -1; y < 1; y += .052) { const px = x + between(-.008, .008), py = y + between(-.008, .008); if (inside(px, py)) dots.push(dot(px, py, 0, .5 + .9 * rnd() ** 3, MIST)); }
      // The Federal Capital Territory first, then the 36 state capitals.
      const towns = [[7.49, 9.06], [7.49, 5.53], [12.47, 9.21], [7.92, 5.04], [7.07, 6.21], [9.84, 10.31], [6.26, 4.92], [8.53, 7.73], [13.15, 11.83], [8.32, 4.96], [6.73, 6.2], [8.11, 6.32], [5.62, 6.34], [5.22, 7.62], [7.5, 6.45], [11.17, 10.29], [7.03, 5.48], [9.34, 11.76], [7.44, 10.52], [8.52, 12], [7.6, 12.99], [4.2, 12.45], [6.74, 7.8], [4.55, 8.5], [3.34, 6.6], [8.52, 8.49], [6.55, 9.61], [3.35, 7.16], [5.19, 7.25], [4.56, 7.77], [3.9, 7.39], [8.89, 9.9], [7.01, 4.82], [5.24, 13.06], [11.37, 8.89], [11.96, 11.75], [6.66, 12.17]].map(flat);
      const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), lift = p => [p[0], p[1], .06], from = [0], left = towns.map((_, i) => i).slice(1), parent = {};
      // Join every capital to its nearest connected neighbour, so all routes lead back to Abuja.
      while (left.length) {
        let best = [9]; for (const a of from) for (const b of left) { const d = gap(towns[a], towns[b]) + .25 * gap(towns[0], towns[a]); if (d < best[0]) best = [d, a, b]; }
        parent[best[2]] = best[1]; from.push(best[2]); left.splice(left.indexOf(best[2]), 1); lines.push([lift(towns[best[1]]), lift(towns[best[2]])]);
      }
      towns.forEach((p, i) => dots.push(dot(...lift(p), i ? 3.2 : 6.5, i ? BONE : BRASS)));
      towns.forEach((_, i) => { if (!i || Object.values(parent).includes(i)) return; const path = []; for (let k = i; k !== undefined; k = parent[k]) path.unshift(lift(towns[k])); flows.push({ path, n: 1, speed: .13, r: 2.4, c: BRASS }); });
      return { lines, dots, flows, pitch: -.3, zoom: .98 };
    }
  };

  const setup = canvas => {
    seed = 7 + canvas.dataset.art.length * 31;
    const s = scenes[canvas.dataset.art](), ctx = canvas.getContext('2d');
    for (const d of s.dots) { const a = rnd() * TAU, r = between(1.1, 2); d.from = [r * cos(a), r * sin(a) * .8, between(-1, 1)]; d.wait = rnd() * .45; }
    s.dust = Array.from({ length: 22 }, () => ({ p: [between(-1.5, 1.5), between(-1.1, 1.1), between(-1, 1)], r: size(), c: MIST, a: rnd() * TAU }));
    return { canvas, ctx, s, clock: 0, last: 0, seen: false, lean: 0, want: 0, w: 0 };
  };

  const draw = (v, now) => {
    const { canvas, ctx, s } = v, w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    const ratio = min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) { canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio); }
    v.clock += v.last ? min(now - v.last, 60) / 1000 : 0; v.last = now;
    const t = still ? 6 : v.clock, gather = min(1, t / 2.2);
    v.lean += (v.want - v.lean) * .06;
    const yaw = (s.yaw || 0) + (s.spin ? t * s.spin : .26 * sin(t * .35)) + v.lean, pitch = s.pitch || .1, roll = (s.roll || 0) * t;
    const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll), R = min(w * .4, h * .41) * (s.zoom || 1);
    const put = ([x, y, z]) => { const a = x * cr - y * sr, b = x * sr + y * cr, X = a * cy + z * sy, Z = z * cy - a * sy, Y = b * cp - Z * sp, D = b * sp + Z * cp, k = 3.6 / (3.6 - D); return [w / 2 + X * k * R, h / 2 - Y * k * R, D, k]; };
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.clearRect(0, 0, w, h);
    const scale = max(.72, min(1.15, w / 420)), extra = s.live && gather === 1 ? s.live(t) : {};
    ctx.lineWidth = 1; ctx.strokeStyle = `rgba(${MIST},.62)`; ctx.beginPath();
    const drawn = max(0, min(1, (t - .3) / 1.7)), trace = (line, part) => {
      const n = (line.length - 1) * part, q = put(line[0]); ctx.moveTo(q[0], q[1]);
      for (let i = 1; i <= Math.ceil(n); i++) { const e = put(i <= n ? line[i] : mix(line[i - 1], line[i], n - i + 1)); ctx.lineTo(e[0], e[1]); }
    };
    if (drawn) for (const l of s.lines) trace(l, 1 - (1 - drawn) ** 3);
    ctx.stroke();
    if (extra.lines) { ctx.strokeStyle = `rgba(${BONE},.85)`; ctx.beginPath(); for (const l of extra.lines) trace(l, 1); ctx.stroke(); }
    const spot = (p, r, c, a = 1) => { const [x, y, d, k] = put(p); ctx.fillStyle = `rgba(${c},${a * max(.2, min(1, .62 + d * .42))})`; ctx.beginPath(); ctx.arc(x, y, max(.35, r * k * scale), 0, TAU); ctx.fill(); };
    for (const d of s.dust) spot([d.p[0] + .05 * sin(t * .3 + d.a), d.p[1] + .05 * cos(t * .25 + d.a), d.p[2]], d.r, d.c, .55 * gather);
    for (const d of s.dots) {
      const k = max(0, min(1, (gather - d.wait) / .55)), e = 1 - (1 - k) ** 3, hot = s.glow && gather === 1 && s.glow(d, t);
      spot(e === 1 ? d.p : mix(d.from, d.p, e), d.r * (hot ? 1.5 : 1), hot ? BRASS : d.c, .25 + .75 * e);
    }
    if (gather === 1) {
      for (const f of s.flows || []) for (let i = 0; i < f.n; i++) { const k = (t * f.speed + i / f.n + f.path[0][0]) % 1, u = k < 0 ? k + 1 : k; spot(at(f.path, u), f.r, f.c || BONE, min(1, 5 * min(u, 1 - u))); }
      for (const d of extra.dots || []) spot(d.p, d.r, d.c);
    }
  };

  const views = new Map();
  let running = false;
  const loop = now => { let any = false; for (const v of views.values()) if (v.seen) { draw(v, now); any = true; } running = any; if (any) requestAnimationFrame(loop); };
  const watch = new IntersectionObserver(list => {
    for (const e of list) {
      let v = views.get(e.target);
      if (!v) { if (!e.isIntersecting) continue; views.set(e.target, v = setup(e.target)); }
      v.seen = e.isIntersecting && !still; v.last = 0;
      if (still && e.isIntersecting) draw(v, 0);
    }
    if (!running && [...views.values()].some(v => v.seen)) { running = true; requestAnimationFrame(loop); }
  }, { threshold: .15 });
  for (const c of document.querySelectorAll('canvas.art')) {
    watch.observe(c);
    c.parentElement.addEventListener('pointermove', e => { const v = views.get(c), b = c.getBoundingClientRect(); if (v && e.pointerType === 'mouse') v.want = ((e.clientX - b.left) / b.width - .5) * .7; });
    c.parentElement.addEventListener('pointerleave', () => { const v = views.get(c); if (v) v.want = 0; });
  }
  if (still) addEventListener('resize', () => views.forEach(v => draw(v, 0)));
}
