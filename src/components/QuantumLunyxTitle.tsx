import React, { useEffect, useRef, useState } from 'react';
import {
  getQuantumTitleCycleState,
  rotatePoint3D,
  projectPoint3D,
} from '../utils/quantumMath';

interface QuantumParticle {
  hx: number;
  hy: number;
  hz: number;
  qx: number;
  qy: number;
  qz: number;
  phase: number;
  freq: number;
  size: number;
  brightness: number;
}

export const QuantumLunyxTitle: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const [phaseAttr, setPhaseAttr] = useState<'solid' | 'quantum'>('solid');

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let fontSize = 72;
    let particles: QuantumParticle[] = [];

    // Isolated offscreen canvas for 3D metallic text + passing light sheen
    const textCanvas = document.createElement('canvas');
    const textCtx = textCanvas.getContext('2d');

    const buildParticles = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(300, Math.floor(rect.width || window.innerWidth * 0.8));
      height = Math.max(180, Math.floor(rect.height || 200));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      textCanvas.width = Math.floor(width * dpr);
      textCanvas.height = Math.floor(height * dpr);

      fontSize = Math.max(46, Math.min(96, Math.floor(width * 0.145)));

      // Offscreen rasterization to sample exact letterform quantum anchors
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');
      if (!octx) return;

      octx.clearRect(0, 0, width, height);
      octx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillStyle = '#ffffff';
      octx.fillText('Lunyx 2.0', width / 2, height / 2);

      const img = octx.getImageData(0, 0, width, height).data;
      const step = width < 480 ? 3 : 4;
      const sampled: QuantumParticle[] = [];

      let seed = 1337;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const alpha = img[(y * width + x) * 4 + 3];
          if (alpha > 110) {
            const hx = x - width / 2;
            const hy = y - height / 2;
            const hz = (rand() - 0.5) * 16;

            const angle = Math.atan2(hy, hx) + (rand() - 0.5) * 1.4;
            const radialSpread = 28 + rand() * (width < 480 ? 52 : 95);
            sampled.push({
              hx,
              hy,
              hz,
              qx: hx + Math.cos(angle) * radialSpread,
              qy: hy + Math.sin(angle) * radialSpread * 0.72,
              qz: (rand() - 0.5) * 140,
              phase: rand() * Math.PI * 2,
              freq: 1.5 + rand() * 3.0,
              size: 0.95 + rand() * 1.35,
              brightness: 0.6 + rand() * 0.4,
            });
          }
        }
      }

      particles = sampled;
    };

    buildParticles();
    const resizeObserver = new ResizeObserver(() => buildParticles());
    resizeObserver.observe(container);

    let startTime: number | null = null;
    let rafId = 0;
    let lastPhase: 'solid' | 'quantum' = 'solid';

    const render = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }
      const elapsed = Math.max(0, now - startTime);
      const cycle = reducedMotion
        ? { phase: 'solid' as const, dispersion: 0, lightProgress: 0.5 }
        : getQuantumTitleCycleState(elapsed, 5000, 2000);

      if (cycle.phase !== lastPhase) {
        lastPhase = cycle.phase;
        setPhaseAttr(cycle.phase);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      const pointerTiltX = pointerRef.current.active
        ? ((pointerRef.current.y - cy) / height) * 0.24
        : 0;
      const pointerTiltY = pointerRef.current.active
        ? ((pointerRef.current.x - cx) / width) * 0.24
        : 0;

      const pitch = Math.sin(elapsed * 0.0007) * 0.06 - pointerTiltX;
      const yaw = Math.cos(elapsed * 0.00055) * 0.08 + pointerTiltY;

      const solidAlpha = Math.max(0, 1 - cycle.dispersion * 1.25);

      // 1. Render 3D Extruded Metallic Silver "Lunyx 2.0" on isolated offscreen canvas
      if (solidAlpha > 0.01 && textCtx) {
        textCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        textCtx.clearRect(0, 0, width, height);

        textCtx.font = `800 ${fontSize}px "Plus Jakarta Sans", system-ui, sans-serif`;
        textCtx.textAlign = 'center';
        textCtx.textBaseline = 'middle';

        const depthLayers = 8;
        const offsetX = -Math.sin(yaw) * 1.7;
        const offsetY = 1.25 + Math.sin(pitch) * 1.4;

        // 3D metallic extrusion stack (gunmetal -> dark brushed steel)
        for (let i = depthLayers; i >= 1; i--) {
          const shade = 24 + Math.round(((depthLayers - i) / depthLayers) * 58);
          textCtx.fillStyle = `rgb(${shade}, ${shade}, ${shade + 4})`;
          textCtx.fillText('Lunyx 2.0', cx + offsetX * i, cy + offsetY * i);
        }

        // Front silver metallic gradient face
        const faceGrad = textCtx.createLinearGradient(
          0,
          cy - fontSize * 0.55,
          0,
          cy + fontSize * 0.55
        );
        faceGrad.addColorStop(0, '#ffffff');
        faceGrad.addColorStop(0.42, '#e4e4e7');
        faceGrad.addColorStop(0.74, '#9ca3af');
        faceGrad.addColorStop(1, '#e4e4e7');
        textCtx.fillStyle = faceGrad;
        textCtx.fillText('Lunyx 2.0', cx, cy);

        // Passing silver light beam sweeping smoothly across the 3D letters
        const textMetrics = textCtx.measureText('Lunyx 2.0');
        const textHalfW = textMetrics.width * 0.65;
        const beamX = cx - textHalfW + cycle.lightProgress * (textHalfW * 2);
        const beamWidth = Math.max(48, fontSize * 1.0);

        const sheenGrad = textCtx.createLinearGradient(
          beamX - beamWidth,
          cy - fontSize * 0.55,
          beamX + beamWidth,
          cy + fontSize * 0.55
        );
        sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        sheenGrad.addColorStop(0.32, 'rgba(228, 228, 231, 0.2)');
        sheenGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
        sheenGrad.addColorStop(0.68, 'rgba(212, 212, 216, 0.25)');
        sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

        textCtx.save();
        textCtx.globalCompositeOperation = 'source-atop';
        textCtx.fillStyle = sheenGrad;
        textCtx.fillRect(0, 0, width, height);
        textCtx.restore();

        // Crisp specular edge highlight
        textCtx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
        textCtx.lineWidth = 0.8;
        textCtx.strokeText('Lunyx 2.0', cx, cy);

        // Composite onto main canvas with subtle silver atmospheric glow
        ctx.save();
        ctx.globalAlpha = solidAlpha;
        ctx.shadowColor = 'rgba(255, 255, 255, 0.16)';
        ctx.shadowBlur = 18;
        ctx.drawImage(textCanvas, 0, 0, width, height);
        ctx.restore();
      }

      // 2. Render Realistic 3D Quantum Particle Field & Entanglement Filaments
      const d = cycle.dispersion;
      if (d > 0.01) {
        const projectedPoints: Array<{
          x: number;
          y: number;
          scale: number;
          alpha: number;
          size: number;
        }> = [];

        // Subtle quantum probability wave ellipses
        ctx.save();
        const ringAlpha = Math.sin(Math.min(1, d) * Math.PI) * 0.18;
        ctx.strokeStyle = `rgba(228, 228, 231, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.8;
        const maxR = Math.max(40, Math.min(width, height) * 0.44);
        for (let r = 0; r < 2; r++) {
          const radius = Math.max(0, ((elapsed * 0.045 + r * 50) % maxR) * d);
          if (radius > 2) {
            ctx.beginPath();
            ctx.ellipse(cx, cy, radius * 1.65, radius * 0.62, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.restore();

        const fov = 360;
        const timeSec = elapsed * 0.001;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          const waveX = Math.sin(timeSec * p.freq + p.phase) * 14 * d;
          const waveY = Math.cos(timeSec * (p.freq * 0.85) + p.phase) * 10 * d;
          const waveZ = Math.sin(timeSec * 2.1 + p.phase * 1.7) * 28 * d;

          let px = p.hx + (p.qx - p.hx) * d + waveX;
          let py = p.hy + (p.qy - p.hy) * d + waveY;
          let pz = p.hz + (p.qz - p.hz) * d + waveZ;

          if (pointerRef.current.active) {
            const localPtrX = pointerRef.current.x - cx;
            const localPtrY = pointerRef.current.y - cy;
            const dist = Math.hypot(px - localPtrX, py - localPtrY);
            if (dist < 95 && dist > 0.1) {
              const force = (1 - dist / 95) * 24;
              px += ((px - localPtrX) / dist) * force;
              py += ((py - localPtrY) / dist) * force;
              pz += force * 1.4;
            }
          }

          const rot = rotatePoint3D({ x: px, y: py, z: pz }, pitch * 1.8, yaw * 2.2);
          const proj = projectPoint3D(rot, fov, cx, cy);

          const flicker = 0.62 + 0.38 * Math.sin(timeSec * 9 + p.phase);
          const alpha = Math.min(1, d * 1.25) * p.brightness * flicker;

          projectedPoints.push({
            x: proj.x,
            y: proj.y,
            scale: proj.scale,
            alpha,
            size: p.size * proj.scale,
          });
        }

        // Quantum entanglement filaments
        ctx.save();
        ctx.lineWidth = 0.55;
        const stride = particles.length > 600 ? 3 : 2;
        for (let i = 0; i < projectedPoints.length - stride; i += stride) {
          const a = projectedPoints[i];
          const b = projectedPoints[i + stride];
          const distSq = (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
          if (distSq < 820) {
            const lineAlpha = (1 - distSq / 820) * 0.28 * d;
            ctx.strokeStyle = `rgba(244, 244, 245, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        ctx.restore();

        // Luminous silver/white quantum nodes
        for (let i = 0; i < projectedPoints.length; i++) {
          const pt = projectedPoints[i];
          ctx.fillStyle = `rgba(255, 255, 255, ${pt.alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, Math.max(0.7, pt.size), 0, Math.PI * 2);
          ctx.fill();
        }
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
      data-testid="quantum-title-stage"
      data-quantum-phase={phaseAttr}
      onPointerMove={(e) => {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative w-full max-w-2xl h-48 sm:h-60 flex items-center justify-center select-none"
    >
      <h1 className="sr-only">Lunyx 2.0</h1>
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
