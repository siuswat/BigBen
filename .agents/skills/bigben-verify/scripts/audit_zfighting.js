#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const htmlPath = path.resolve(
  process.argv[2] || path.resolve(__dirname, '../../../..', 'index.html')
);

if (!fs.existsSync(htmlPath)) {
  console.error(`File not found: ${htmlPath}`);
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf8');
const scriptMatch = html.match(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.error(`No inline <script> block found in ${htmlPath}`);
  process.exit(1);
}

const lines = scriptMatch[1].split('\n');
const findLine = (pat) => lines.findIndex((l) => l.includes(pat));

const iStart = findLine('const BELL_INFO = [');
const iEndSpec = findLine('class BellAudioEngine');
const iMB = findLine('class MeshBuilder {');
const iReturn = lines.findIndex(
  (l, idx) => idx > iMB && l.includes('hkClockRoomMesh') && l.includes(',')
);

if (iStart < 0 || iEndSpec < 0 || iMB < 0 || iReturn < 0) {
  console.error('Failed to locate expected sections inside index.html:', {
    iStart,
    iEndSpec,
    iMB,
    iReturn,
  });
  process.exit(1);
}

let iEndScene = iReturn;
while (iEndScene < lines.length && lines[iEndScene].trim() !== '}') iEndScene++;
iEndScene++;

const mockCtx2D = new Proxy(
  {},
  {
    get: (_t, p) =>
      p === 'createRadialGradient' || p === 'createLinearGradient'
        ? () => ({ addColorStop: () => {} })
        : () => {},
  }
);
const mockDocument = {
  createElement: () => ({ width: 512, height: 512, getContext: () => mockCtx2D }),
};
const mockGl = new Proxy(
  {
    getProgramParameter: () => true,
    getShaderParameter: () => true,
    getExtension: () => null,
  },
  {
    get: (t, p) =>
      p in t
        ? t[p]
        : typeof p === 'string' && p === p.toUpperCase()
          ? 1
          : () => ({}),
  }
);

const uploadVerts = [];
const scene = new Function(
  'mockGl',
  'document',
  '__uploadVerts',
  `
  ${lines.slice(iStart, iEndSpec).join('\n')}
  ${lines.slice(iMB, iEndScene).join('\n')}
  const origUpload = MeshBuilder.prototype.upload;
  MeshBuilder.prototype.upload = function(g) {
    const res = origUpload.call(this, g);
    const vCount = this.pos.length / 3;
    __uploadVerts.push(vCount);
    res._raw = { pos: this.pos, norm: this.norm, col: this.col, mat: this.mat, idx: this.idx };
    return res;
  };
  return buildScene(mockGl);
`
)(mockGl, mockDocument, uploadVerts);

// 1) WebGL 1 Uint16 vertex limit check (< 65,535 per single MeshBuilder upload)
const MAX_VERTS = 65535;
const maxUpload = uploadVerts.reduce((m, v) => Math.max(m, v), 0);
const overLimit = uploadVerts.filter((v) => v >= MAX_VERTS);
console.log(`=== VERTEX COUNT CHECK (${uploadVerts.length} MeshBuilder uploads) ===`);
console.log(`maxSingleUpload=${maxUpload} (limit < ${MAX_VERTS})`);
if (scene.vertexCounts) {
  console.log('scene.vertexCounts:', JSON.stringify(scene.vertexCounts));
}
if (overLimit.length > 0) {
  console.error(`ERROR: ${overLimit.length} upload(s) reached/exceeded ${MAX_VERTS} vertices:`, overLimit);
  process.exitCode = 1;
}

// 2) Sutherland-Hodgman 2D coplanar overlap detector
function extractTriangles(meshObj, meshName) {
  const raw = meshObj && meshObj._raw;
  if (!raw) return [];
  const { pos, col, mat, idx } = raw;
  const tris = [];
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i];
    const b = idx[i + 1];
    const c = idx[i + 2];
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
    const bx = pos[b * 3], by = pos[b * 3 + 1], bz = pos[b * 3 + 2];
    const cx = pos[c * 3], cy = pos[c * 3 + 1], cz = pos[c * 3 + 2];
    const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
    const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
    let nx = e1y * e2z - e1z * e2y;
    let ny = e1z * e2x - e1x * e2z;
    let nz = e1x * e2y - e1y * e2x;
    const len = Math.hypot(nx, ny, nz);
    if (len < 1e-7 || len * 0.5 < 0.001) continue;
    nx /= len;
    ny /= len;
    nz /= len;
    tris.push({
      mesh: meshName,
      v: [[ax, ay, az], [bx, by, bz], [cx, cy, cz]],
      n: [nx, ny, nz],
      d: nx * ax + ny * ay + nz * az,
      col: [
        (col[a * 3] + col[b * 3] + col[c * 3]) / 3,
        (col[a * 3 + 1] + col[b * 3 + 1] + col[c * 3 + 1]) / 3,
        (col[a * 3 + 2] + col[b * 3 + 2] + col[c * 3 + 2]) / 3,
      ],
      mat: mat
        ? [mat[a * 4], mat[a * 4 + 1], mat[a * 4 + 2], mat[a * 4 + 3]]
        : [0, 0, 0, 0],
      min: [Math.min(ax, bx, cx), Math.min(ay, by, cy), Math.min(az, bz, cz)],
      max: [Math.max(ax, bx, cx), Math.max(ay, by, cy), Math.max(az, bz, cz)],
    });
  }
  return tris;
}

function project2D(v, n) {
  const ax = Math.abs(n[0]);
  const ay = Math.abs(n[1]);
  const az = Math.abs(n[2]);
  if (ay >= ax && ay >= az) return [v[0], v[2]];
  if (ax >= ay && ax >= az) return [v[1], v[2]];
  return [v[0], v[1]];
}

function polyArea2D(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) * 0.5;
}

function ensureCCW(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % pts.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a < 0 ? pts.slice().reverse() : pts;
}

function clipPoly(subject, clip) {
  let output = subject;
  for (let i = 0; i < clip.length; i++) {
    const cp1 = clip[i];
    const cp2 = clip[(i + 1) % clip.length];
    const input = output;
    output = [];
    if (!input.length) break;
    const inside = (p) =>
      (cp2[0] - cp1[0]) * (p[1] - cp1[1]) - (cp2[1] - cp1[1]) * (p[0] - cp1[0]) >= -1e-7;
    const intersect = (s, e) => {
      const dc = [cp1[0] - cp2[0], cp1[1] - cp2[1]];
      const dp = [s[0] - e[0], s[1] - e[1]];
      const n1 = cp1[0] * cp2[1] - cp1[1] * cp2[0];
      const n2 = s[0] * e[1] - s[1] * e[0];
      const denom = dc[0] * dp[1] - dc[1] * dp[0];
      return Math.abs(denom) < 1e-12
        ? s
        : [(n1 * dp[0] - n2 * dc[0]) / denom, (n1 * dp[1] - n2 * dc[1]) / denom];
    };
    let s = input[input.length - 1];
    for (const e of input) {
      if (inside(e)) {
        if (!inside(s)) output.push(intersect(s, e));
        output.push(e);
      } else if (inside(s)) {
        output.push(intersect(s, e));
      }
      s = e;
    }
  }
  return output;
}

function auditGroup(label, meshList, { minArea = 0.08, skipGroundBottoms = true } = {}) {
  const tris = [];
  for (const [name, m] of meshList) {
    if (Array.isArray(m)) {
      m.forEach((item, idx) =>
        tris.push(...extractTriangles(item.mesh || item, `${name}[${idx}]`))
      );
    } else if (m) {
      tris.push(...extractTriangles(m, name));
    }
  }

  const buckets = new Map();
  const keyOf = (nx, ny, nz, di) =>
    `${Math.round(nx * 20)}_${Math.round(ny * 20)}_${Math.round(nz * 20)}_${di}`;
  for (let i = 0; i < tris.length; i++) {
    const t = tris[i];
    if (skipGroundBottoms && t.n[1] < -0.9 && t.min[1] < 2.5) continue;
    const di = Math.floor(t.d / 0.01);
    const k = keyOf(t.n[0], t.n[1], t.n[2], di);
    if (!buckets.has(k)) buckets.set(k, []);
    buckets.get(k).push(i);
  }

  const clusters = new Map();
  const checkPair = (i1, i2) => {
    const t1 = tris[i1];
    const t2 = tris[i2];
    if (t1.n[0] * t2.n[0] + t1.n[1] * t2.n[1] + t1.n[2] * t2.n[2] < 0.999) return;
    if (Math.abs(t1.d - t2.d) > 0.008) return;
    if (t1.max[0] < t2.min[0] - 0.009 || t2.max[0] < t1.min[0] - 0.009) return;
    if (t1.max[1] < t2.min[1] - 0.009 || t2.max[1] < t1.min[1] - 0.009) return;
    if (t1.max[2] < t2.min[2] - 0.009 || t2.max[2] < t1.min[2] - 0.009) return;
    const inter = clipPoly(
      ensureCCW(t1.v.map((v) => project2D(v, t1.n))),
      ensureCCW(t2.v.map((v) => project2D(v, t2.n)))
    );
    if (inter.length < 3) return;
    const ovArea = polyArea2D(inter);
    if (ovArea < 0.005) return;
    const colDiff = Math.hypot(
      t1.col[0] - t2.col[0],
      t1.col[1] - t2.col[1],
      t1.col[2] - t2.col[2]
    );
    const matDiff = Math.hypot(
      t1.mat[0] - t2.mat[0],
      t1.mat[1] - t2.mat[1],
      t1.mat[2] - t2.mat[2],
      t1.mat[3] - t2.mat[3]
    );
    if (colDiff + matDiff * 0.5 < 0.025) return;
    const cx = (Math.max(t1.min[0], t2.min[0]) + Math.min(t1.max[0], t2.max[0])) * 0.5;
    const cy = (Math.max(t1.min[1], t2.min[1]) + Math.min(t1.max[1], t2.max[1])) * 0.5;
    const cz = (Math.max(t1.min[2], t2.min[2]) + Math.min(t1.max[2], t2.max[2])) * 0.5;
    const pairKey =
      [t1.mesh, t2.mesh].sort().join(' <-> ') +
      ` | n=(${t1.n[0].toFixed(1)},${t1.n[1].toFixed(1)},${t1.n[2].toFixed(1)}) d=${t1.d.toFixed(2)}` +
      ` | cell=(${Math.round(cx / 3) * 3},${Math.round(cy / 3) * 3},${Math.round(cz / 3) * 3})`;
    if (!clusters.has(pairKey)) {
      clusters.set(pairKey, {
        totalArea: 0,
        maxColDiff: 0,
        maxMatDiff: 0,
        cx,
        cy,
        cz,
        n: t1.n,
        d1: t1.d,
        d2: t2.d,
        m1: t1.mesh,
        m2: t2.mesh,
      });
    }
    const cl = clusters.get(pairKey);
    cl.totalArea += ovArea;
    if (colDiff > cl.maxColDiff) cl.maxColDiff = colDiff;
    if (matDiff > cl.maxMatDiff) cl.maxMatDiff = matDiff;
  };

  for (const [k, indices] of buckets) {
    for (let a = 0; a < indices.length; a++) {
      for (let b = a + 1; b < indices.length; b++) checkPair(indices[a], indices[b]);
    }
    const p = k.split('_');
    const next = buckets.get(`${p[0]}_${p[1]}_${p[2]}_${Number(p[3]) + 1}`);
    if (next) {
      for (let a = 0; a < indices.length; a++) {
        for (let b = 0; b < next.length; b++) checkPair(indices[a], next[b]);
      }
    }
  }

  const list = Array.from(clusters.values())
    .filter((c) => c.totalArea >= minArea)
    .sort((a, b) => b.totalArea - a.totalArea);

  console.log(`\n=== ${label} (${tris.length} tris, ${list.length} clusters >= ${minArea}m^2) ===`);
  list.slice(0, 20).forEach((c, i) => {
    console.log(
      `${i + 1}. area=${c.totalArea.toFixed(2)} colD=${c.maxColDiff.toFixed(2)} matD=${c.maxMatDiff.toFixed(2)} ` +
        `pos=(${c.cx.toFixed(2)},${c.cy.toFixed(2)},${c.cz.toFixed(2)}) ` +
        `n=(${c.n[0].toFixed(1)},${c.n[1].toFixed(1)},${c.n[2].toFixed(1)}) ` +
        `d=${c.d1.toFixed(3)}/${c.d2.toFixed(3)} | ${c.m1} <-> ${c.m2}`
    );
  });
}

auditGroup(
  'LONDON TOWER + ROOMS',
  [
    ['staticMesh', scene.staticMesh],
    ['belfryScreens', scene.belfryScreenMeshes],
    ['clockWalls', scene.clockWallMeshes],
    ['linkWalls', scene.linkWallMeshes],
    ['weightWalls', scene.weightWallMeshes],
    ['clockRoom', scene.clockRoomMesh],
    ['linkRoom', scene.linkRoomMesh],
    ['weightRoom', scene.weightRoomMesh],
  ],
  { minArea: 0.08 }
);

auditGroup(
  'LONDON CITY + LANDSCAPE',
  [
    ['staticMesh', scene.staticMesh],
    ['cityMesh', scene.cityMesh],
    ['landscapeMesh', scene.landscapeMesh],
  ],
  { minArea: 0.25 }
);

auditGroup(
  'HK TOWER + ROOM',
  [
    ['hkStaticMesh', scene.hkStaticMesh],
    ['hkClockWalls', scene.hkClockWallMeshes],
    ['hkClockRoom', scene.hkClockRoomMesh],
  ],
  { minArea: 0.08 }
);

auditGroup(
  'HK CITY + LANDSCAPE',
  [
    ['hkStaticMesh', scene.hkStaticMesh],
    ['hkCityMesh', scene.hkCityMesh],
    ['hkLandscapeMesh', scene.hkLandscapeMesh],
  ],
  { minArea: 0.25 }
);

auditGroup(
  'BERN TOWER + ROOM',
  [
    ['bernStaticMesh', scene.bernStaticMesh],
    ['bernClockWalls', scene.bernClockWallMeshes],
    ['bernClockRoom', scene.bernClockRoomMesh],
  ],
  { minArea: 0.08 }
);

auditGroup(
  'BERN CITY + LANDSCAPE',
  [
    ['bernStaticMesh', scene.bernStaticMesh],
    ['bernCityMesh', scene.bernCityMesh],
    ['bernLandscapeMesh', scene.bernLandscapeMesh],
  ],
  { minArea: 0.25 }
);

auditGroup(
  'ZURICH TOWER + ROOMS',
  [
    ['zurichStaticMesh', scene.zurichStaticMesh],
    ['zurichClockWalls', scene.zurichClockWallMeshes],
    ['zurichBelfryWalls', scene.zurichBelfryWallMeshes],
    ['zurichClockRoom', scene.zurichClockRoomMesh],
    ['zurichBelfryRoom', scene.zurichBelfryRoomMesh],
  ],
  { minArea: 0.08 }
);

auditGroup(
  'ZURICH CITY + LANDSCAPE',
  [
    ['zurichStaticMesh', scene.zurichStaticMesh],
    ['zurichCityMesh', scene.zurichCityMesh],
    ['zurichLandscapeMesh', scene.zurichLandscapeMesh],
  ],
  { minArea: 0.25 }
);

auditGroup(
  'OTTAWA TOWER + ROOMS',
  [
    ['ottawaStaticMesh', scene.ottawaStaticMesh],
    ['ottawaClockWalls', scene.ottawaClockWallMeshes],
    ['ottawaBelfryWalls', scene.ottawaBelfryWallMeshes],
    ['ottawaClockRoom', scene.ottawaClockRoomMesh],
    ['ottawaBelfryRoom', scene.ottawaBelfryRoomMesh],
  ],
  { minArea: 0.08 }
);

auditGroup(
  'OTTAWA CITY + LANDSCAPE',
  [
    ['ottawaStaticMesh', scene.ottawaStaticMesh],
    ['ottawaCityMesh', scene.ottawaCityMesh],
    ['ottawaLandscapeMesh', scene.ottawaLandscapeMesh],
  ],
  { minArea: 0.25 }
);

auditGroup(
  'BRISBANE TOWER + ROOMS',
  [
    ['brisbaneStaticMesh', scene.brisbaneStaticMesh],
    ['brisbaneClockWalls', scene.brisbaneClockWallMeshes],
    ['brisbaneBelfryWalls', scene.brisbaneBelfryWallMeshes],
    ['brisbaneClockRoom', scene.brisbaneClockRoomMesh],
    ['brisbaneBelfryRoom', scene.brisbaneBelfryRoomMesh],
  ],
  { minArea: 0.08 }
);

auditGroup(
  'BRISBANE CITY + LANDSCAPE',
  [
    ['brisbaneStaticMesh', scene.brisbaneStaticMesh],
    ['brisbaneCityMesh', scene.brisbaneCityMesh],
    ['brisbaneLandscapeMesh', scene.brisbaneLandscapeMesh],
  ],
  { minArea: 0.25 }
);
