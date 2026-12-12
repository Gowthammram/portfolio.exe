"use client";

import { useEffect, useRef } from "react";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";
import { getParticleCount } from "@/lib/motion/config";
import { detectWebGLSupport } from "@/lib/motion/webgl";

interface ParticleNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  useCyan: boolean;
}

function parseHexRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length !== 6) return fallback;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return fallback;
  return [r, g, b];
}

/**
 * Lightweight lazy-loaded 2D Canvas ambient particle field.
 * Scales particle count for mobile vs desktop, responds gently to pointer proximity,
 * pauses when tab is hidden, and provides automatic fallback if Canvas/WebGL is constrained.
 */
export function ParticleBackdrop() {
  const { settings, shouldAnimate } = useAnimationSettings();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const enabled = shouldAnimate && settings.features.particles;

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Capability probe kept for graceful fallback telemetry
    const hasWebGL = detectWebGLSupport();
    canvas.dataset.renderer = hasWebGL ? "canvas2d-webgl-ready" : "canvas2d-fallback";

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let nodes: ParticleNode[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const styles = getComputedStyle(document.documentElement);
    const primaryRgb = parseHexRgb(styles.getPropertyValue("--accent-primary"), [0, 255, 136]);
    const secondaryRgb = parseHexRgb(
      styles.getPropertyValue("--accent-secondary"),
      [0, 229, 255]
    );

    const setup = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const isMobile = width < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = getParticleCount(settings.particleDensity, isMobile);
      const speedScale = settings.speed * (isMobile ? 0.28 : 0.38);

      nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speedScale,
        vy: (Math.random() - 0.5) * speedScale,
        radius: 1.1 + Math.random() * 1.3,
        useCyan: idx % 3 === 0,
      }));
    };

    const maxLinkDist = 115;

    const tick = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;

        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        if (pointer.active) {
          const dx = a.x - pointer.x;
          const dy = a.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            const push = ((1 - dist / 130) * 0.45) * settings.intensity;
            a.x += (dx / dist) * push;
            a.y += (dy / dist) * push;
          }
        }

        const [r, g, b] = a.useCyan ? secondaryRgb : primaryRgb;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.42)`;
        ctx.fill();

        // Connect close neighbors lightly
        for (let j = i + 1; j < nodes.length; j++) {
          const bNode = nodes[j];
          const dx = a.x - bNode.x;
          const dy = a.y - bNode.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxLinkDist) {
            const lineAlpha = (1 - dist / maxLinkDist) * 0.14 * settings.intensity;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(bNode.x, bNode.y);
            ctx.strokeStyle = `rgba(${primaryRgb[0]}, ${primaryRgb[1]}, ${primaryRgb[2]}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const handleResize = () => {
      // Ignore mobile address bar show/hide height changes when width hasn't changed
      const widthDelta = Math.abs(window.innerWidth - width);
      const heightDelta = Math.abs(window.innerHeight - height);
      if (widthDelta < 16 && heightDelta < 120) return;
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(setup, 200);
    };

    setup();
    rafId = requestAnimationFrame(tick);

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
    };
  }, [enabled, settings.intensity, settings.particleDensity, settings.speed]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 opacity-75"
    />
  );
}
