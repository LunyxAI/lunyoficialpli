import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GEOMETRIC_SHAPES,
  LIVING_FORMS,
  generateGeometricShapePoints,
  generateLivingLunyxPoints,
  getQuantumTitleCycleState,
  rotatePoint3D,
  projectPoint3D,
  applyPointerManipulation,
} from './quantumMath';

test('getQuantumTitleCycleState alternates 5s solid and 2s quantum dispersion', () => {
  const s0 = getQuantumTitleCycleState(0);
  assert.equal(s0.phase, 'solid');
  assert.equal(s0.dispersion, 0);

  const s4999 = getQuantumTitleCycleState(4999);
  assert.equal(s4999.phase, 'solid');
  assert.equal(s4999.dispersion, 0);

  const s6000 = getQuantumTitleCycleState(6000);
  assert.equal(s6000.phase, 'quantum');
  assert.equal(s6000.dispersion, 1);

  const s7000 = getQuantumTitleCycleState(7000);
  assert.equal(s7000.phase, 'solid');
  assert.equal(s7000.dispersion, 0);
});

test('generateGeometricShapePoints creates exact point count within radius for every shape', () => {
  for (const shape of GEOMETRIC_SHAPES) {
    const pts = generateGeometricShapePoints(shape, 48, 16);
    assert.equal(pts.length, 48);
    for (const p of pts) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z));
      assert.ok(Math.hypot(p.x, p.y, p.z) <= 25);
    }
  }
});

test('generateLivingLunyxPoints creates core, shell, and aura layers for all forms', () => {
  for (const form of LIVING_FORMS) {
    const pts = generateLivingLunyxPoints(form, 180, 90);
    assert.equal(pts.length, 180);
    const hasCore = pts.some((p) => p.layer === 'core');
    const hasShell = pts.some((p) => p.layer === 'shell');
    const hasAura = pts.some((p) => p.layer === 'aura');
    assert.ok(hasCore && hasShell && hasAura);
  }
});

test('rotatePoint3D and projectPoint3D preserve invariants', () => {
  const origin = { x: 0, y: 0, z: 0 };
  const rotated = rotatePoint3D(origin, 0.5, 0.8, 0.2);
  assert.deepEqual(rotated, { x: 0, y: 0, z: 0 });

  const projected = projectPoint3D({ x: 10, y: -5, z: 0 }, 200, 100, 100);
  assert.equal(projected.x, 110);
  assert.equal(projected.y, 95);
  assert.equal(projected.scale, 1);
});

test('applyPointerManipulation distorts near pointer and leaves untouched when pointer is null', () => {
  const base = { x: 4, y: 0, z: 0 };
  const untouched = applyPointerManipulation(base, null, 24, 12);
  assert.deepEqual(untouched, base);

  const distorted = applyPointerManipulation(base, { x: 0, y: 0 }, 24, 12);
  assert.ok(distorted.x > base.x);
  assert.ok(distorted.z > base.z);
});
