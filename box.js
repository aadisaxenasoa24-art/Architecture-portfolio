/* The RET box, folded from its flat sheet.
   Proportions come from the drawing of the sheet: four walls of 100 mm, 225 mm high, a 56 mm flap on two sides, a 119 mm base and an 18 mm lock.
   Every panel hangs from the edge of the one before it, so folding an edge carries everything beyond it. */
const foldBox = (cv, calm) => {
  const gl = cv.getContext('webgl', { antialias: true, alpha: true, stencil: true }); if (!gl) return null;
  const H = 2.25, F = .56, K = .2, L = .18, W = 1.05, e = .006, R = Math.PI / 180;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); }, pr = gl.createProgram();
  sh(gl.VERTEX_SHADER, `attribute vec3 p,n;attribute vec2 t;attribute vec4 c;uniform mat3 m;uniform vec4 f;uniform float flat_;varying vec3 N;varying vec2 T;varying vec4 C;
    void main(){vec3 q=p;if(flat_>.5)q=vec3(p.x+p.y*.55,-.03,p.z+p.y*.16);vec3 v=m*q;gl_Position=vec4(v.x*f.x+f.z,v.y*f.y+f.w,-v.z*.06,1.);N=n;T=t;C=c;}`);
  sh(gl.FRAGMENT_SHADER, `precision highp float;uniform sampler2D s;uniform float flat_;uniform vec3 eye;varying vec3 N;varying vec2 T;varying vec4 C;
    void main(){if(flat_>.5){gl_FragColor=vec4(.24,.13,.08,1.)*.2*min(1.,C.a);return;}
    vec3 n=normalize(N);if(dot(n,eye)<0.)n=-n;bool inside=C.a>1.5&&gl_FrontFacing;
    vec3 k=C.a>1.5?(inside?vec3(.93,.86,.77):texture2D(s,T).rgb*vec3(.93,.9,.9)):C.rgb;
    float l=.74+.34*max(0.,dot(n,normalize(vec3(-.55,.75,.5))));if(C.a<.9){float g=pow(max(0.,dot(n,normalize(vec3(-.35,.5,.8)))),26.);k+=g*.7;}
    gl_FragColor=vec4(k*mix(vec3(1.),vec3(1.02,1.,.965),1.-l)*l,1.);}`);
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), um = U('m'), uf = U('f'), us = U('flat_'), ue = U('eye'), buf = gl.createBuffer(), ST = 48;
  gl.bindBuffer(gl.ARRAY_BUFFER, buf); [['p', 3, 0], ['n', 3, 12], ['t', 2, 24], ['c', 4, 32]].forEach(([n, k, o]) => { const a = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, k, gl.FLOAT, false, ST, o); });
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([214, 60, 54]));
  const pic = new Image(); pic.onload = () => { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(a => gl.texParameteri(gl.TEXTURE_2D, ...a)); draw(); }; pic.src = src('fc-skin');

  /* vectors, hinges, panels */
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (a, k) => a.map(v => v * k), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const at = (f, x, y) => add(add(f.o, f.u, x), f.v, y);
  const hinge = (f, x, y, du, dv, deg) => { const n = cross(f.u, f.v), u = add(mul(f.u, du[0]), f.v, du[1]), v = add(mul(f.u, dv[0]), f.v, dv[1]), c = Math.cos(deg * R), s = Math.sin(deg * R); return { o: at(f, x, y), u, v: add(mul(v, c), n, s) }; };
  let tri = [], line = [], box = [];
  const panel = (f, pts, col, uv) => { const n = cross(f.u, f.v), q = pts.map(([x, y]) => at(f, x, y)); q.forEach(p => box.push(p));
    for (let i = 1; i < q.length - 1; i++) [0, i, i + 1].forEach(j => tri.push(...q[j], ...n, ...(uv ? uv(...pts[j]) : [0, 0]), ...col));
    q.forEach((p, i) => [p, q[(i + 1) % q.length]].forEach(a => line.push(...a, ...n, 0, 0, ...(col[3] > 1.5 ? [.42, .1, .09, 1] : [.45, .38, .32, 1])))); };
  const rect = (w, h, d = 0) => [[d, 0], [w - d, 0], [w - d, h], [d, h]];
  const ease = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }, part = (t, a, b) => ease((t - a) / (b - a));
  const BOARD = [1, .98, .94, 1], RED = [1, 1, 1, 2];
  /* the bottle: a soft pebble of amber glass with a brushed gold stopper */
  const bottle = []; { const prof = []; for (let i = 0; i <= 18; i++) { const a = -Math.PI / 2 + i / 18 * Math.PI * .93; prof.push([.44 * Math.cos(a) ** .8, .41 + .41 * Math.sin(a), 0]); } prof.push([.1, .83, 1], [.1, .9, 1]); for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI; prof.push([.25 * Math.cos(a) + .001, 1.02 + .13 * Math.sin(a), 1]); }
    const N = 36, pt = (i, j) => { const [r, y, k] = prof[i], a = j / N * 2 * Math.PI, [r2, y2] = prof[Math.min(i + 1, prof.length - 1)], [r1, y1] = prof[Math.max(i - 1, 0)], ny = -(r2 - r1), nr = y2 - y1, l = Math.hypot(ny, nr) || 1, h = Math.min(1, y / .8);
      return [r * Math.cos(a), y, r * Math.sin(a), nr / l * Math.cos(a), ny / l, nr / l * Math.sin(a), 0, 0, ...(k ? [.78, .62, .36] : [.56 + .36 * h, .27 + .47 * h * h, .1 + .55 * h * h]), .5]; };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < N; j++) bottle.push(pt(i, j), pt(i + 1, j), pt(i, j + 1), pt(i, j + 1), pt(i + 1, j), pt(i + 1, j + 1)); }

  let t = 0, yaw = -28, M;
  const shape = () => {
    tri = []; line = []; box = [];
    const wall = part(t, .04, .22), over = part(t, .14, .32), side = part(t, .32, .42), up = part(t, .42, .58), lock = part(t, .5, .6), glass = part(t, .6, .74), wrap = part(t, .7, .8), close = part(t, .8, .92), lid = part(t, .9, 1);
    const base = { o: [-.5, 0, .5], u: [1, 0, 0], v: [0, 0, -1] };
    panel(base, rect(1, 1), BOARD);
    panel(hinge(base, 1, .035, [-1, 0], [0, -1], 90 * lock), [[.03, 0], [.97, 0], [.9, K], [.1, K]], BOARD);
    const back = hinge(base, 0, 1, [1, 0], [0, 1], 90 * up); panel(back, rect(1, H), BOARD);
    const left = hinge(back, 0, 0, [0, 1], [-1, 0], 90 * wall); panel(left, rect(H, 1 - e), BOARD);
    panel(hinge(left, .012, 0, [0, 1], [-1, 0], 90 * side), [[.02, 0], [.98, 0], [.86, F], [.14, F]], BOARD);
    const right = hinge(back, 1, H, [0, -1], [1, 0], 90 * wall); panel(right, rect(H, 1), BOARD);
    panel(hinge(right, H - .012, 1, [0, -1], [1, 0], 90 * side), [[.02, 0], [.98, 0], [.86, F], [.14, F]], BOARD);
    const front = hinge(right, 0, 1, [1, 0], [0, 1], 90 * over); panel(front, rect(H, 1 - e), BOARD);
    panel(hinge(front, 0, 1 - e, [1, 0], [0, 1], 92 * over), [[.03, 0], [H - .03, 0], [H - .1, L], [.1, L]], BOARD);
    if (glass > 0) { const y = .02 + 3.3 * (1 - glass); bottle.forEach(b => { tri.push(b[0], b[1] + y, b[2], ...b.slice(3)); }); box.push([-.45, y, 0], [.45, y + 1.15, 0]); }
    if (wrap > 0) { const s = W / 2, h = (H + .03) * wrap, wb = { o: [-s, -.014, s], u: [1, 0, 0], v: [0, 0, -1] }, a = 90 * close, cap = .54 * wrap, red = (c, flipX) => (x, y) => [(c * 512 + 6 + 500 * (flipX ? 1 - x / W : x / W)) / 2048, 1 - y / (H + .03)], plain = (x, y) => [.77 + .1 * Math.abs(x), .1 + .3 * Math.abs(y)];
      panel(wb, rect(W, W), RED, plain);
      [[0, W, [1, 0], [0, 1], 3, 0], [W, 0, [-1, 0], [0, -1], 0, 0], [0, 0, [0, 1], [-1, 0], 1, 1], [W, W, [0, -1], [1, 0], 2, 1]].forEach(([x, y, du, dv, c, low]) => {
        const f = hinge(wb, x, y, du, dv, a); panel(f, rect(W, h), RED, c === 3 ? plain : red(c, true));
        panel(hinge(f, 0, h, [1, 0], [0, 1], (90 - (low ? .8 : 0)) * lid), [[0, 0], [W, 0], [W * .9, cap], [W * .1, cap]], RED, plain);
        if (!low) [[0, h, [0, -1], [-1, 0]], [W, 0, [0, 1], [1, 0]]].forEach(([x, y, a1, b1], i) => { const pts = i ? [[0, 0], [h, .36 * wrap], [h, 0]] : [[0, 0], [0, .36 * wrap], [h, 0]]; panel(hinge(f, x, y, a1, b1, 90.6 * close), pts, RED, plain); });
      }); }
  };
  const draw = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const d = Math.min(2, devicePixelRatio || 1) * 1.25, pw = Math.round(w * d), ph = Math.round(h * d); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    shape(); const pitch = (58 - 36 * part(t, .3, .6) + 14 * part(t, .68, .8) - 12 * part(t, .84, 1)) * R, a = yaw * R, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(pitch), sp = Math.sin(pitch);
    M = [[ca, 0, -sa], [sa * sp, cp, ca * sp], [sa * cp, -sp, ca * cp]].map(r => r); M[1] = [-sa * sp, cp, -ca * sp]; M[2] = [sa * cp, sp, ca * cp];
    const P = box.map(p => [M[0][0] * p[0] + M[0][2] * p[2], M[1][0] * p[0] + M[1][1] * p[1] + M[1][2] * p[2]]), xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min(w * .9 / (x1 - x0), h * .88 / (y1 - y0), h * .3), fx = 2 * s / w, fy = 2 * s / h;
    gl.viewport(0, 0, pw, ph); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    gl.uniformMatrix3fv(um, false, [M[0][0], M[1][0], M[2][0], M[0][1], M[1][1], M[2][1], M[0][2], M[1][2], M[2][2]]); gl.uniform4f(uf, fx, fy, -(x0 + x1) / 2 * fx, -(y0 + y1) / 2 * fy); gl.uniform3f(ue, ...M[2]);
    const all = new Float32Array(tri.concat(line)), n = tri.length / 12, m = line.length / 12; gl.bufferData(gl.ARRAY_BUFFER, all, gl.DYNAMIC_DRAW);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.uniform1f(us, 1); gl.drawArrays(gl.TRIANGLES, 0, n); gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.DEPTH_TEST); gl.uniform1f(us, 0); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 1.5); gl.drawArrays(gl.TRIANGLES, 0, n); gl.disable(gl.POLYGON_OFFSET_FILL); gl.drawArrays(gl.LINES, n, m);
  };
  return { draw, set: v => { t = v; draw(); }, turn: d => { yaw += d; draw(); } };
};
