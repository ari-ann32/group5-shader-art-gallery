export function createTeapotMesh() {
  const positions = [];
  const normals = [];
  const uvs = [];
  const indices = [];

  function pushTri(a, b, c) {
    const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2];
    const bx = positions[b * 3], by = positions[b * 3 + 1], bz = positions[b * 3 + 2];
    const cx = positions[c * 3], cy = positions[c * 3 + 1], cz = positions[c * 3 + 2];
    const ux = bx - ax, uy = by - ay, uz = bz - az;
    const vx = cx - ax, vy = cy - ay, vz = cz - az;
    const fnx = uy * vz - uz * vy;
    const fny = uz * vx - ux * vz;
    const fnz = ux * vy - uy * vx;
    const nx = normals[a * 3] + normals[b * 3] + normals[c * 3];
    const ny = normals[a * 3 + 1] + normals[b * 3 + 1] + normals[c * 3 + 1];
    const nz = normals[a * 3 + 2] + normals[b * 3 + 2] + normals[c * 3 + 2];
    if (fnx * nx + fny * ny + fnz * nz >= 0) {
      indices.push(a, b, c);
    } else {
      indices.push(a, c, b);
    }
  }

  function addLathe(profile, radSegs, uOffset, uScale) {
    const base = positions.length / 3;
    const rows = profile.length;
    for (let j = 0; j < rows; j++) {
      const [r, y] = profile[j];
      const prev = profile[Math.max(0, j - 1)];
      const next = profile[Math.min(rows - 1, j + 1)];
      const dr = next[0] - prev[0];
      const dy = next[1] - prev[1];
      let nr = dy;
      let ny = -dr;
      const nLen = Math.hypot(nr, ny) || 1;
      nr /= nLen;
      ny /= nLen;

      const v = j / (rows - 1);
      for (let i = 0; i <= radSegs; i++) {
        const u = i / radSegs;
        const theta = u * Math.PI * 2;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        positions.push(r * ct, y, r * st);
        normals.push(nr * ct, ny, nr * st);
        uvs.push(uOffset + u * uScale, v);
      }
    }

    const stride = radSegs + 1;
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < radSegs; i++) {
        const a = base + j * stride + i;
        const b = base + (j + 1) * stride + i;
        const c = base + (j + 1) * stride + (i + 1);
        const d = base + j * stride + (i + 1);
        if (profile[j][0] > 0.0001 || profile[j + 1][0] > 0.0001) {
          pushTri(a, b, d);
          pushTri(b, c, d);
        }
      }
    }
  }

  function cubicBezier(p0, p1, p2, p3, t) {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return [
      uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
      uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
      uuu * p0[2] + 3 * uu * t * p1[2] + 3 * u * tt * p2[2] + ttt * p3[2],
    ];
  }

  function addTube(p0, p1, p2, p3, radiusFn, pathSegs, radSegs) {
    const base = positions.length / 3;
    const pts = [];
    for (let j = 0; j <= pathSegs; j++) {
      pts.push(cubicBezier(p0, p1, p2, p3, j / pathSegs));
    }

    for (let j = 0; j <= pathSegs; j++) {
      const t = j / pathSegs;
      const prev = pts[Math.max(0, j - 1)];
      const next = pts[Math.min(pathSegs, j + 1)];
      let tx = next[0] - prev[0];
      let ty = next[1] - prev[1];
      let tz = next[2] - prev[2];
      const tLen = Math.hypot(tx, ty, tz) || 1;
      tx /= tLen;
      ty /= tLen;
      tz /= tLen;

      const bx = 0;
      const by = 0;
      const bz = 1;
      let nx = ty * bz - tz * by;
      let ny = tz * bx - tx * bz;
      let nz = tx * by - ty * bx;
      const nLen = Math.hypot(nx, ny, nz) || 1;
      nx /= nLen;
      ny /= nLen;
      nz /= nLen;

      const rad = radiusFn(t);
      const p = pts[j];
      for (let i = 0; i <= radSegs; i++) {
        const u = i / radSegs;
        const ang = u * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const rnx = nx * ca + bx * sa;
        const rny = ny * ca + by * sa;
        const rnz = nz * ca + bz * sa;
        positions.push(p[0] + rnx * rad, p[1] + rny * rad, p[2] + rnz * rad);
        normals.push(rnx, rny, rnz);
        uvs.push(u, t);
      }
    }

    const stride = radSegs + 1;
    for (let j = 0; j < pathSegs; j++) {
      for (let i = 0; i < radSegs; i++) {
        const a = base + j * stride + i;
        const b = base + (j + 1) * stride + i;
        const c = base + (j + 1) * stride + (i + 1);
        const d = base + j * stride + (i + 1);
        pushTri(a, b, d);
        pushTri(b, c, d);
      }
    }
  }

  const bodyProfile = [
    [0.001, -0.44],
    [0.34, -0.44],
    [0.36, -0.39],
    [0.44, -0.32],
    [0.54, -0.18],
    [0.58, -0.02],
    [0.56, 0.14],
    [0.48, 0.27],
    [0.37, 0.35],
    [0.39, 0.39],
    [0.34, 0.39],
    [0.31, 0.33],
  ];
  addLathe(bodyProfile, 56, 0.0, 1.0);

  const lidProfile = [
    [0.32, 0.35],
    [0.31, 0.41],
    [0.22, 0.47],
    [0.10, 0.50],
    [0.06, 0.52],
    [0.10, 0.57],
    [0.11, 0.62],
    [0.07, 0.66],
    [0.001, 0.67],
  ];
  addLathe(lidProfile, 48, 0.0, 1.0);

  addTube(
    [0.48, -0.14, 0.0],
    [0.78, -0.08, 0.0],
    [0.74, 0.22, 0.0],
    [0.92, 0.35, 0.0],
    (t) => 0.125 * (1 - 0.58 * t) + 0.015 * Math.sin(t * Math.PI),
    28,
    20
  );

  addTube(
    [-0.41, 0.25, 0.0],
    [-0.92, 0.32, 0.0],
    [-0.95, -0.26, 0.0],
    [-0.46, -0.24, 0.0],
    (t) => 0.068 + 0.012 * Math.sin(t * Math.PI),
    28,
    18
  );

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}
