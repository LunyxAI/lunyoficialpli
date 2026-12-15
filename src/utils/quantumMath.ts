export type GeometricShape =
  | 'square'
  | 'triangle'
  | 'circle'
  | 'diamond'
  | 'hexagon'
  | 'star';

export const GEOMETRIC_SHAPES: GeometricShape[] = [
  'square',
  'triangle',
  'circle',
  'diamond',
  'hexagon',
  'star',
];

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface QuantumCycleState {
  phase: 'solid' | 'quantum';
  dispersion: number; // 0 = solid 3D letters, 1 = full quantum particles
  lightProgress: number; // 0..1 sweep across the letters
}

/**
 * Computes the 5s solid -> 2s quantum dispersion loop state.
 */
export function getQuantumTitleCycleState(
  elapsedMs: number,
  solidMs = 5000,
  quantumMs = 2000
): QuantumCycleState {
  const totalCycle = solidMs + quantumMs;
  const mod = ((elapsedMs % totalCycle) + totalCycle) % totalCycle;

  // Light sweeps smoothly every 2.8 seconds across the 3D title
  const lightProgress = ((elapsedMs % 2800) / 2800);

  if (mod < solidMs) {
    return {
      phase: 'solid',
      dispersion: 0,
      lightProgress,
    };
  }

  const qElapsed = mod - solidMs;
  const rampDuration = Math.min(380, quantumMs * 0.2);

  let dispersion = 1;
  if (qElapsed < rampDuration) {
    // Ease out cubic into quantum state
    const t = qElapsed / rampDuration;
    dispersion = 1 - Math.pow(1 - t, 3);
  } else if (qElapsed > quantumMs - rampDuration) {
    // Ease in-out back into solid 3D letters
    const t = (quantumMs - qElapsed) / rampDuration;
    dispersion = 1 - Math.pow(1 - t, 3);
  }

  return {
    phase: 'quantum',
    dispersion,
    lightProgress,
  };
}

/**
 * Interpolates along a polygon perimeter in 2D/3D with subtle z depth.
 */
function samplePolygonEdges(vertices: Vec3[], count: number): Vec3[] {
  const points: Vec3[] = [];
  const edgeCount = vertices.length;
  for (let i = 0; i < count; i++) {
    const tTotal = (i / count) * edgeCount;
    const edgeIdx = Math.floor(tTotal) % edgeCount;
    const nextIdx = (edgeIdx + 1) % edgeCount;
    const localT = tTotal - Math.floor(tTotal);
    const a = vertices[edgeIdx];
    const b = vertices[nextIdx];
    points.push({
      x: a.x + (b.x - a.x) * localT,
      y: a.y + (b.y - a.y) * localT,
      z: a.z + (b.z - a.z) * localT,
    });
  }
  return points;
}

/**
 * Generates 3D target coordinates for geometric fragment formations.
 */
export function generateGeometricShapePoints(
  shape: GeometricShape,
  count: number,
  radius: number
): Vec3[] {
  if (count <= 0) return [];

  if (shape === 'square') {
    const r = radius * 0.82;
    const front = [
      { x: -r, y: -r, z: r * 0.45 },
      { x: r, y: -r, z: r * 0.45 },
      { x: r, y: r, z: r * 0.45 },
      { x: -r, y: r, z: r * 0.45 },
    ];
    const back = [
      { x: -r, y: -r, z: -r * 0.45 },
      { x: r, y: -r, z: -r * 0.45 },
      { x: r, y: r, z: -r * 0.45 },
      { x: -r, y: r, z: -r * 0.45 },
    ];
    const half = Math.floor(count / 2);
    return [
      ...samplePolygonEdges(front, half),
      ...samplePolygonEdges(back, count - half),
    ];
  }

  if (shape === 'triangle') {
    const r = radius * 0.96;
    const verts: Vec3[] = [];
    for (let i = 0; i < 3; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
      verts.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r + r * 0.12,
        z: i % 2 === 0 ? r * 0.25 : -r * 0.25,
      });
    }
    return samplePolygonEdges(verts, count);
  }

  if (shape === 'circle') {
    const points: Vec3[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / Math.max(1, count - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * rAtY * radius * 0.9,
        y: y * radius * 0.9,
        z: Math.sin(theta) * rAtY * radius * 0.9,
      });
    }
    return points;
  }

  if (shape === 'diamond') {
    const r = radius * 0.95;
    const verts: Vec3[] = [
      { x: 0, y: -r, z: 0 },
      { x: r * 0.78, y: 0, z: r * 0.32 },
      { x: 0, y: r, z: 0 },
      { x: -r * 0.78, y: 0, z: -r * 0.32 },
    ];
    return samplePolygonEdges(verts, count);
  }

  if (shape === 'hexagon') {
    const r = radius * 0.9;
    const verts: Vec3[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      verts.push({
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        z: Math.sin(angle * 2) * r * 0.28,
      });
    }
    return samplePolygonEdges(verts, count);
  }

  // star (6-pointed quantum star formed by two overlapping triangles)
  const r = radius * 0.96;
  const triA: Vec3[] = [];
  const triB: Vec3[] = [];
  for (let i = 0; i < 3; i++) {
    const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
    const a2 = Math.PI / 2 + (i * 2 * Math.PI) / 3;
    triA.push({ x: Math.cos(a1) * r, y: Math.sin(a1) * r, z: r * 0.22 });
    triB.push({ x: Math.cos(a2) * r, y: Math.sin(a2) * r, z: -r * 0.22 });
  }
  const half = Math.floor(count / 2);
  return [
    ...samplePolygonEdges(triA, half),
    ...samplePolygonEdges(triB, count - half),
  ];
}

export function rotatePoint3D(
  point: Vec3,
  pitch: number,
  yaw: number,
  roll = 0
): Vec3 {
  // Rotate around Y (yaw)
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x1 = point.x * cy - point.z * sy;
  const z1 = point.x * sy + point.z * cy;
  const y1 = point.y;

  // Rotate around X (pitch)
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;
  const x2 = x1;

  // Rotate around Z (roll)
  if (roll === 0) {
    return { x: x2, y: y2, z: z2 };
  }
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  return {
    x: x2 * cr - y2 * sr,
    y: x2 * sr + y2 * cr,
    z: z2,
  };
}

export function projectPoint3D(
  point: Vec3,
  fov: number,
  centerX: number,
  centerY: number
): { x: number; y: number; scale: number } {
  const denom = Math.max(20, fov + point.z);
  const scale = fov / denom;
  return {
    x: centerX + point.x * scale,
    y: centerY + point.y * scale,
    scale,
  };
}

/**
 * Distorts a 3D point when the user's pointer interacts with the geometric field.
 */
export function applyPointerManipulation(
  point: Vec3,
  pointerLocal: { x: number; y: number } | null,
  influenceRadius: number,
  strength: number
): Vec3 {
  if (!pointerLocal || strength <= 0) {
    return point;
  }

  const dx = point.x - pointerLocal.x;
  const dy = point.y - pointerLocal.y;
  const dist = Math.hypot(dx, dy);

  if (dist >= influenceRadius || dist < 0.0001) {
    return point;
  }

  const falloff = 1 - dist / influenceRadius;
  const smoothFalloff = falloff * falloff;
  const push = smoothFalloff * strength;

  // Radial displacement + subtle vortex swirl + z elevation
  const nx = dx / dist;
  const ny = dy / dist;
  const swirlX = -ny * push * 0.65;
  const swirlY = nx * push * 0.65;

  return {
    x: point.x + nx * push + swirlX,
    y: point.y + ny * push + swirlY,
    z: point.z + smoothFalloff * strength * 0.8,
  };
}

export type LivingFormShape =
  | 'lunyx_crescent'
  | 'neural_eye'
  | 'living_sphere'
  | 'quantum_bloom'
  | 'octahedron_core'
  | 'torus_pulse';

export const LIVING_FORMS: LivingFormShape[] = [
  'lunyx_crescent',
  'neural_eye',
  'living_sphere',
  'quantum_bloom',
  'octahedron_core',
  'torus_pulse',
];

export interface LivingPoint extends Vec3 {
  layer: 'core' | 'shell' | 'aura';
}

/**
 * Generates multi-layered 3D points for Lunyx's living organic & geometric entity.
 */
export function generateLivingLunyxPoints(
  form: LivingFormShape,
  count: number,
  radius: number
): LivingPoint[] {
  if (count <= 0) return [];

  const points: LivingPoint[] = [];
  const coreCount = Math.max(12, Math.floor(count * 0.18));
  const auraCount = Math.max(12, Math.floor(count * 0.18));
  const shellCount = count - coreCount - auraCount;

  // Inner living nucleus (Fibonacci micro-sphere)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < coreCount; i++) {
    const y = 1 - (i / Math.max(1, coreCount - 1)) * 2;
    const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const coreR = radius * 0.24;
    points.push({
      x: Math.cos(theta) * rAtY * coreR,
      y: y * coreR,
      z: Math.sin(theta) * rAtY * coreR,
      layer: 'core',
    });
  }

  // Main living body silhouette
  if (form === 'lunyx_crescent') {
    for (let i = 0; i < shellCount; i++) {
      const t = (i / shellCount) * Math.PI * 1.52 - Math.PI * 0.76;
      const thickness = ((i % 7) / 6 - 0.5) * radius * 0.3;
      const r = radius * 0.88 + thickness;
      const arcShift = -radius * 0.1;
      const zBand = (((i * 3) % 9) / 8 - 0.5) * radius * 0.48;
      points.push({
        x: Math.cos(t) * r + arcShift,
        y: Math.sin(t) * r,
        z: zBand + Math.sin(t * 2) * radius * 0.24,
        layer: 'shell',
      });
    }
  } else if (form === 'neural_eye') {
    const rings = 3;
    for (let i = 0; i < shellCount; i++) {
      const ringIdx = i % rings;
      const ringProgress = Math.floor(i / rings) / Math.max(1, Math.floor(shellCount / rings));
      const angle = ringProgress * Math.PI * 2;
      const rx = radius * (0.48 + ringIdx * 0.24);
      const ry = radius * (0.36 + ringIdx * 0.16);
      points.push({
        x: Math.cos(angle) * rx,
        y: Math.sin(angle) * ry * (1 - 0.12 * Math.cos(angle * 2)),
        z: (ringIdx - 1) * radius * 0.22 + Math.sin(angle * 3) * radius * 0.08,
        layer: 'shell',
      });
    }
  } else if (form === 'living_sphere') {
    for (let i = 0; i < shellCount; i++) {
      const y = 1 - (i / Math.max(1, shellCount - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const r = radius * 0.88;
      points.push({
        x: Math.cos(theta) * rAtY * r,
        y: y * r,
        z: Math.sin(theta) * rAtY * r,
        layer: 'shell',
      });
    }
  } else if (form === 'quantum_bloom') {
    for (let i = 0; i < shellCount; i++) {
      const t = (i / shellCount) * Math.PI * 2;
      const petal = Math.cos(t * 3);
      const r = radius * (0.58 + 0.36 * Math.abs(petal));
      points.push({
        x: Math.cos(t) * r,
        y: Math.sin(t) * r,
        z: Math.sin(t * 3) * radius * 0.38,
        layer: 'shell',
      });
    }
  } else if (form === 'octahedron_core') {
    const vertices: Vec3[] = [
      { x: 0, y: -radius * 0.96, z: 0 },
      { x: radius * 0.9, y: 0, z: 0 },
      { x: 0, y: radius * 0.96, z: 0 },
      { x: -radius * 0.9, y: 0, z: 0 },
      { x: 0, y: 0, z: radius * 0.9 },
      { x: 0, y: 0, z: -radius * 0.9 },
    ];
    const edges: [number, number][] = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [0, 4], [1, 4], [2, 4], [3, 4],
      [0, 5], [1, 5], [2, 5], [3, 5],
    ];
    for (let i = 0; i < shellCount; i++) {
      const edge = edges[i % edges.length];
      const localT = (Math.floor(i / edges.length) + 0.5) / Math.max(1, Math.ceil(shellCount / edges.length));
      const a = vertices[edge[0]];
      const b = vertices[edge[1]];
      points.push({
        x: a.x + (b.x - a.x) * localT,
        y: a.y + (b.y - a.y) * localT,
        z: a.z + (b.z - a.z) * localT,
        layer: 'shell',
      });
    }
  } else {
    // torus_pulse
    const majorR = radius * 0.68;
    const minorR = radius * 0.26;
    for (let i = 0; i < shellCount; i++) {
      const u = (i / shellCount) * Math.PI * 2 * 3;
      const v = (i / shellCount) * Math.PI * 2 * 7;
      points.push({
        x: (majorR + minorR * Math.cos(v)) * Math.cos(u),
        y: (majorR + minorR * Math.cos(v)) * Math.sin(u),
        z: minorR * Math.sin(v),
        layer: 'shell',
      });
    }
  }

  // Outer living orbital aura shards
  for (let i = 0; i < auraCount; i++) {
    const theta = (i / auraCount) * Math.PI * 2;
    const phi = Math.sin(i * 1.7) * 0.7;
    const r = radius * (1.06 + (i % 3) * 0.08);
    points.push({
      x: Math.cos(theta) * Math.cos(phi) * r,
      y: Math.sin(theta) * r * 0.85,
      z: Math.sin(phi) * r,
      layer: 'aura',
    });
  }

  return points;
}

