import React, { useEffect, useRef, useState } from 'react';
import {
  GEOMETRIC_SHAPES,
  GeometricShape,
  Vec3,
  generateGeometricShapePoints,
  rotatePoint3D,
  projectPoint3D,
  applyPointerManipulation,
} from '../utils/quantumMath';

interface QuantumSendCoreProps {
  canSend: boolean;
  isStreaming: boolean;
  onStop: () => void;
}

interface ShardParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  angleOffset: number;
}

const PARTICLE_COUNT = 54;
const RADIUS = 15.5;

export const QuantumSendCore: React.FC<QuantumSendCoreProps> = ({
  canSend,
  isStreaming,
  onStop,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const stateRef = useRef({ canSend, isStreaming });
  stateRef.current = { canSend, isStreaming };

  const [currentShape, setCurrentShape] = useState<GeometricShape>('square');
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const logicalSize = 50;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalSize * dpr;
    canvas.height = logicalSize * dpr;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Precompute shape target arrays
    const shapeCache = new Map<GeometricShape, Vec3[]>();
    for (const shape of GEOMETRIC_SHAPES) {
      shapeCache.set(shape, generateGeometricShapePoints(shape, PARTICLE_COUNT, RADIUS));
    }

    // Initialize particles at first shape
    const initialTargets = shapeCache.get('square') || [];
    const particles: ShardParticle[] = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
      const target = initialTargets[i] || { x: 0, y: 0, z: 0 };
      return {
        x: target.x,
        y: target.y,
        z: target.z,
        vx: 0,
        vy: 0,
        vz: 0,
        size: i % 5 === 0 ? 1.7 : 1.05,
        angleOffset: (i / PARTICLE_COUNT) * Math.PI * 2,
      };
    });

    let shapeIdx = 0;
    let lastShapeSwitch = performance.now();
    let manipulateBlend = 0;
    let rafId = 0;

    const render = (now: number) => {
      const { canSend: activeSend, isStreaming: streaming } = stateRef.current;

      // Cycle geometric forms every 2.2 seconds
      if (!reducedMotion && now - lastShapeSwitch > 2200) {
        shapeIdx = (shapeIdx + 1) % GEOMETRIC_SHAPES.length;
        lastShapeSwitch = now;
        setCurrentShape(GEOMETRIC_SHAPES[shapeIdx]);
      }

      const activeShapeName = GEOMETRIC_SHAPES[shapeIdx];
      const targets = shapeCache.get(activeShapeName) || initialTargets;

      // Smoothly ramp pointer manipulation in/out
      const targetBlend = pointerRef.current.active ? 1 : 0;
      manipulateBlend += (targetBlend - manipulateBlend) * 0.14;

      const t = now * 0.001;
      const spinMultiplier = streaming ? 2.8 : activeSend ? 1.45 : 0.85;
      const pitch = reducedMotion ? 0.35 : t * 0.85 * spinMultiplier;
      const yaw = reducedMotion ? 0.45 : t * 1.15 * spinMultiplier;
      const roll = reducedMotion ? 0 : t * 0.32 * spinMultiplier;

      const cx = logicalSize / 2;
      const cy = logicalSize / 2;

      const pointerLocal =
        manipulateBlend > 0.01
          ? { x: pointerRef.current.x - cx, y: pointerRef.current.y - cy }
          : null;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalSize, logicalSize);

      const projected: Array<{ x: number; y: number; z: number; scale: number; size: number }> = [];

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = particles[i];
        const target = targets[i] || { x: 0, y: 0, z: 0 };

        // Rotate geometric target in 3D first
        const rotatedTarget = rotatePoint3D(target, pitch, yaw, roll);

        // Apply pointer distortion when mouse hovers/manipulates
        const manipulatedTarget = applyPointerManipulation(
          rotatedTarget,
          pointerLocal,
          28,
          13 * manipulateBlend
        );

        // Spring physics back to normal geometric form when mouse leaves
        const stiffness = 0.18;
        const damping = 0.72;
        p.vx = (p.vx + (manipulatedTarget.x - p.x) * stiffness) * damping;
        p.vy = (p.vy + (manipulatedTarget.y - p.y) * stiffness) * damping;
        p.vz = (p.vz + (manipulatedTarget.z - p.z) * stiffness) * damping;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        const proj = projectPoint3D({ x: p.x, y: p.y, z: p.z }, 95, cx, cy);
        projected.push({
          x: proj.x,
          y: proj.y,
          z: p.z,
          scale: proj.scale,
          size: p.size * proj.scale,
        });
      }

      const baseOpacity = streaming ? 1 : activeSend ? 1 : 0.75;

      // Connect adjacent geometric fragments with fine silver wireframe filaments
      ctx.save();
      ctx.lineWidth = activeSend || streaming ? 0.75 : 0.65;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        const b = projected[(i + 1) % projected.length];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 17) {
          const lineAlpha = (1 - d / 17) * 0.5 * baseOpacity;
          ctx.strokeStyle = `rgba(244, 244, 245, ${lineAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      ctx.restore();

      // Draw each spinning metallic silver/white fragment shard
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const depthAlpha = Math.max(0.25, Math.min(1, 0.72 + pt.z / 32)) * baseOpacity;
        const shardAngle = t * 2.5 + particles[i].angleOffset;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(shardAngle);

        const w = Math.max(1.2, pt.size * 1.55);
        const h = Math.max(0.7, pt.size * 0.75);

        ctx.fillStyle =
          activeSend || streaming
            ? `rgba(255, 255, 255, ${depthAlpha.toFixed(3)})`
            : `rgba(212, 212, 216, ${depthAlpha.toFixed(3)})`;

        // Diamond-cut metallic micro-fragment
        ctx.beginPath();
        ctx.moveTo(-w, 0);
        ctx.lineTo(0, -h);
        ctx.lineTo(w, 0);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
    if (!isHovered) setIsHovered(true);
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    setIsHovered(false);
  };

  if (isStreaming) {
    return (
      <button
        type="button"
        onClick={onStop}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        data-testid="quantum-send-core"
        data-shape={currentShape}
        data-manipulated={isHovered ? 'true' : 'false'}
        aria-label="Parar geração da resposta"
        className="relative w-[50px] h-[50px] flex items-center justify-center rounded-full bg-transparent cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400"
      >
        <canvas ref={canvasRef} className="w-[50px] h-[50px] pointer-events-none" />
      </button>
    );
  }

  return (
    <button
      type="submit"
      disabled={!canSend}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-testid="quantum-send-core"
      data-shape={currentShape}
      data-manipulated={isHovered ? 'true' : 'false'}
      aria-label="Enviar mensagem"
      className={`relative w-[50px] h-[50px] flex items-center justify-center rounded-full bg-transparent shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-400 ${
        canSend ? 'cursor-pointer' : 'cursor-default'
      }`}
    >
      <canvas ref={canvasRef} className="w-[50px] h-[50px] pointer-events-none" />
    </button>
  );
};
