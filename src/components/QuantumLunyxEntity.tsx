import React, { useEffect, useRef, useState } from 'react';
import {
  LIVING_FORMS,
  LivingFormShape,
  LivingPoint,
  generateLivingLunyxPoints,
  rotatePoint3D,
  projectPoint3D,
  applyPointerManipulation,
} from '../utils/quantumMath';

export type LunyxMood = 'idle' | 'listening' | 'thinking';

interface QuantumLunyxEntityProps {
  mood?: LunyxMood;
}

interface LivingShard {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  size: number;
  phase: number;
  layer: 'core' | 'shell' | 'aura';
}

const ENTITY_PARTICLES = 210;

export const QuantumLunyxEntity: React.FC<QuantumLunyxEntityProps> = ({
  mood = 'idle',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const moodRef = useRef<LunyxMood>(mood);
  moodRef.current = mood;

  const [activeForm, setActiveForm] = useState<LivingFormShape>('lunyx_crescent');
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 320;
    let height = 320;
    let dpr = 1;
    let radius = 92;
    let formCache = new Map<LivingFormShape, LivingPoint[]>();

    const rebuildShapes = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width || 420));
      height = Math.max(260, Math.floor(rect.height || 420));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      radius = Math.max(82, Math.min(146, Math.min(width, height) * 0.36));
      formCache = new Map<LivingFormShape, LivingPoint[]>();
      for (const form of LIVING_FORMS) {
        formCache.set(form, generateLivingLunyxPoints(form, ENTITY_PARTICLES, radius));
      }
    };

    rebuildShapes();
    const resizeObserver = new ResizeObserver(() => rebuildShapes());
    resizeObserver.observe(container);

    const initialTargets = formCache.get('lunyx_crescent') || [];
    const shards: LivingShard[] = Array.from({ length: ENTITY_PARTICLES }, (_, i) => {
      const pt = initialTargets[i] || { x: 0, y: 0, z: 0, layer: 'shell' as const };
      return {
        x: pt.x,
        y: pt.y,
        z: pt.z,
        vx: 0,
        vy: 0,
        vz: 0,
        size: pt.layer === 'core' ? 2.1 : pt.layer === 'aura' ? 1.2 : 1.55,
        phase: (i / ENTITY_PARTICLES) * Math.PI * 2,
        layer: pt.layer,
      };
    });

    let formIdx = 0;
    let lastFormSwitch = performance.now();
    let manipulateBlend = 0;
    let gazeX = 0;
    let gazeY = 0;
    let rafId = 0;

    const render = (now: number) => {
      const currentMood = moodRef.current;

      // Morph smoothly through Lunyx's living forms every 3.8s
      if (!reducedMotion && now - lastFormSwitch > 3800) {
        formIdx = (formIdx + 1) % LIVING_FORMS.length;
        lastFormSwitch = now;
        setActiveForm(LIVING_FORMS[formIdx]);
      }

      const formName = LIVING_FORMS[formIdx];
      const targets = formCache.get(formName) || initialTargets;

      const targetBlend = pointerRef.current.active ? 1 : 0;
      manipulateBlend += (targetBlend - manipulateBlend) * 0.12;

      const t = now * 0.001;
      const cx = width / 2;
      const cy = height / 2;

      // Living breathing & heartbeat pulse
      const moodSpeed = currentMood === 'thinking' ? 2.2 : currentMood === 'listening' ? 1.35 : 1.0;
      const breath = reducedMotion
        ? 1
        : 1 + 0.055 * Math.sin(t * 1.45 * moodSpeed) + 0.02 * Math.sin(t * 2.9 * moodSpeed);

      // Periodic heartbeat pulse traveling from core to outer shell (every ~3.1s)
      const pulsePhase = (t * 0.34) % 1;
      const heartbeatCoreBoost = Math.exp(-Math.pow((pulsePhase - 0.12) * 8, 2)) * 0.32;

      // Curious living gaze toward pointer or toward bottom input when listening
      const desiredGazeX = pointerRef.current.active
        ? ((pointerRef.current.x - cx) / width) * 0.65
        : Math.sin(t * 0.42) * 0.16;
      const desiredGazeY = pointerRef.current.active
        ? ((pointerRef.current.y - cy) / height) * 0.65
        : currentMood === 'listening'
        ? 0.24
        : Math.cos(t * 0.35) * 0.12;

      gazeX += (desiredGazeX - gazeX) * 0.06;
      gazeY += (desiredGazeY - gazeY) * 0.06;

      const pitch = (reducedMotion ? 0.15 : t * 0.22 * moodSpeed) - gazeY;
      const yaw = (reducedMotion ? 0.25 : t * 0.36 * moodSpeed) + gazeX;
      const roll = reducedMotion ? 0 : Math.sin(t * 0.28) * 0.14;

      const pointerLocal =
        manipulateBlend > 0.01
          ? { x: pointerRef.current.x - cx, y: pointerRef.current.y - cy }
          : null;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Soft silver neural glow behind the living core
      const coreRadius = radius * (0.5 + heartbeatCoreBoost * 0.35);
      const auraGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreRadius * 1.8);
      auraGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.12 + heartbeatCoreBoost * 0.2).toFixed(3)})`);
      auraGrad.addColorStop(0.45, 'rgba(161, 161, 170, 0.04)');
      auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      const projected: Array<{
        x: number;
        y: number;
        z: number;
        scale: number;
        size: number;
        layer: 'core' | 'shell' | 'aura';
        pulseGlow: number;
      }> = [];

      for (let i = 0; i < ENTITY_PARTICLES; i++) {
        const p = shards[i];
        const target = targets[i] || { x: 0, y: 0, z: 0, layer: 'shell' as const };
        p.layer = target.layer;

        // Organic micro-oscillation so every fragment feels alive
        const layerScale =
          target.layer === 'core'
            ? breath + heartbeatCoreBoost * 0.45
            : target.layer === 'aura'
            ? breath * 1.04
            : breath;

        const microJitter = reducedMotion ? 0 : Math.sin(t * 2.4 + p.phase) * 2.4;
        const scaledTarget = {
          x: target.x * layerScale + microJitter,
          y: target.y * layerScale + Math.cos(t * 2.1 + p.phase) * 2.4,
          z: target.z * layerScale,
        };

        // Rotate in 3D (aura drifts slightly out of phase for organic depth)
        const layerYaw = target.layer === 'aura' ? -yaw * 0.7 : yaw;
        const rotated = rotatePoint3D(scaledTarget, pitch, layerYaw, roll);

        // Pointer manipulation bends and swirls the living fragments
        const manipulated = applyPointerManipulation(
          rotated,
          pointerLocal,
          radius * 0.95,
          34 * manipulateBlend
        );

        // Spring physics back to Lunyx's living form
        const stiffness = target.layer === 'core' ? 0.18 : 0.12;
        const damping = 0.78;
        p.vx = (p.vx + (manipulated.x - p.x) * stiffness) * damping;
        p.vy = (p.vy + (manipulated.y - p.y) * stiffness) * damping;
        p.vz = (p.vz + (manipulated.z - p.z) * stiffness) * damping;

        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        const proj = projectPoint3D({ x: p.x, y: p.y, z: p.z }, 340, cx, cy);

        // Distance from center for traveling heartbeat pulse wave
        const distRatio = Math.min(1.2, Math.hypot(p.x, p.y, p.z) / Math.max(1, radius));
        const waveMatch = Math.exp(-Math.pow((pulsePhase - distRatio * 0.75) * 6, 2));

        projected.push({
          x: proj.x,
          y: proj.y,
          z: p.z,
          scale: proj.scale,
          size: p.size * proj.scale,
          layer: p.layer,
          pulseGlow: waveMatch,
        });
      }

      // Connect nearby living shards with silver synaptic filaments
      ctx.save();
      const maxLinkDist = radius * 0.34;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        // Connect to next few neighbors for crisp neural mesh without O(n^2) cost
        for (let step = 1; step <= 4; step++) {
          const b = projected[(i + step) % projected.length];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxLinkDist) {
            const pulseBoost = (a.pulseGlow + b.pulseGlow) * 0.25;
            const alpha = Math.min(0.65, (1 - d / maxLinkDist) * (0.28 + pulseBoost));
            ctx.lineWidth = a.layer === 'core' ? 0.85 : 0.55;
            ctx.strokeStyle = `rgba(228, 228, 231, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Draw each spinning metallic silver & white living fragment
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const depthFactor = Math.max(0.28, Math.min(1, 0.68 + pt.z / (radius * 1.6)));
        const energyBoost = pt.layer === 'core' ? 0.3 : pt.pulseGlow * 0.35;
        const alpha = Math.min(1, depthFactor * (0.72 + energyBoost));
        const shardAngle = t * 1.9 + shards[i].phase;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(shardAngle);

        const w = Math.max(1.4, pt.size * (pt.layer === 'core' ? 1.85 : 1.65));
        const h = Math.max(0.75, pt.size * 0.8);

        ctx.fillStyle =
          pt.layer === 'core' || pt.pulseGlow > 0.45
            ? `rgba(255, 255, 255, ${alpha.toFixed(3)})`
            : `rgba(212, 212, 216, ${alpha.toFixed(3)})`;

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
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="lunyx-living-entity"
      data-form={activeForm}
      data-mood={mood}
      data-manipulated={isHovered ? 'true' : 'false'}
      onPointerMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
        if (!isHovered) setIsHovered(true);
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
        setIsHovered(false);
      }}
      className="relative w-full max-w-xl h-80 sm:h-[26rem] flex items-center justify-center select-none cursor-pointer"
    >
      <h1 className="sr-only">Lunyx 2.0</h1>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
