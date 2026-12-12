"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Cpu, Eye, RotateCcw, Sparkles } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  pickRandomStreamGlyph,
  samplePortrait,
} from "@/lib/matrix/samplePortrait";
import type {
  MatrixPortraitConfig,
  PortraitParticle,
  PortraitPhase,
} from "@/types/matrix";

interface RainColumn {
  x: number;
  y: number;
  speed: number;
  length: number;
  glyphs: string[];
}

interface TapRipple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
}

const STREAM_DURATION_MS = 900;
const ASSEMBLE_DURATION_MS = 1800;

function hexToRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.trim().replace("#", "");
  if (clean.length !== 6) return fallback;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return fallback;
  return [r, g, b];
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Interactive HTML5 Canvas engine that starts with falling Matrix character streams,
 * assembles particles into Gowtham's photograph (or neutral placeholder until uploaded),
 * and supports desktop hover & mobile touch ripples while honoring reduced-motion & GPU budgets.
 */
export function MatrixPortrait({
  imageUrl = null,
  alt = "Matrix digital portrait",
  className = "",
}: MatrixPortraitConfig) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [phase, setPhase] = useState<PortraitPhase>("initializing");
  const [usedPlaceholder, setUsedPlaceholder] = useState<boolean>(!imageUrl);
  const [erroredUrl, setErroredUrl] = useState<string | null>(null);
  const [canvasUnavailable, setCanvasUnavailable] = useState(false);
  const [replayNonce, setReplayNonce] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isPinnedReveal, setIsPinnedReveal] = useState(false);

  const photoError = Boolean(imageUrl) && erroredUrl === imageUrl;
  const hasPhoto = Boolean(imageUrl) && !photoError;
  const revealPhoto = hasPhoto && (isHovering || isPinnedReveal);

  const pointerRef = useRef<{
    x: number;
    y: number;
    active: boolean;
    isTouch: boolean;
  }>({ x: -999, y: -999, active: false, isTouch: false });
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);
  const ripplesRef = useRef<TapRipple[]>([]);
  const isVisibleRef = useRef(true);
  const revealRef = useRef(false);

  useEffect(() => {
    revealRef.current = revealPhoto;
  }, [revealPhoto]);

  const handleReplay = useCallback(() => {
    setIsPinnedReveal(false);
    setReplayNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCanvasUnavailable(true);
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let lastTime = performance.now();
    let startTime = performance.now();
    let currentPhase: PortraitPhase = prefersReducedMotion ? "reduced" : "streaming";
    setPhase(currentPhase);

    // Read CSS custom properties so Admin theme changes apply automatically
    const rootStyles = getComputedStyle(document.documentElement);
    const primaryRgb = hexToRgb(
      rootStyles.getPropertyValue("--accent-primary"),
      [0, 255, 136]
    );
    const secondaryRgb = hexToRgb(
      rootStyles.getPropertyValue("--accent-secondary"),
      [0, 229, 255]
    );

    let width = Math.max(240, container.clientWidth);
    let height = Math.max(300, container.clientHeight);
    let cellSize = width < 360 ? 9 : width < 460 ? 8 : 7;
    let particles: PortraitParticle[] = [];
    let columns: RainColumn[] = [];

    const buildRainColumns = (w: number, h: number, colStep: number): RainColumn[] => {
      const count = Math.max(12, Math.floor(w / (colStep * 1.9)));
      return Array.from({ length: count }, (_, idx) => {
        const length = 8 + Math.floor(Math.random() * 12);
        return {
          x: idx * (w / count) + colStep * 0.5,
          y: -Math.random() * h,
          speed: 145 + Math.random() * 170,
          length,
          glyphs: Array.from({ length }, () => pickRandomStreamGlyph()),
        };
      });
    };

    const initializeScene = async () => {
      width = Math.max(240, container.clientWidth);
      height = Math.max(300, container.clientHeight);
      cellSize = width < 360 ? 9 : width < 460 ? 8 : 7;

      const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const sampled = await samplePortrait({
        imageUrl,
        width,
        height,
        cellSize,
        dpr,
      });

      if (cancelled) return;
      setUsedPlaceholder(!imageUrl || (sampled.usedFallbackPlaceholder && photoError));

      const centerX = width * 0.5;
      const centerY = height * 0.48;
      const maxDist = Math.hypot(centerX, centerY) || 1;

      particles = sampled.cells.map((cell) => {
        const distRatio = Math.hypot(cell.x - centerX, cell.y - centerY) / maxDist;
        const spawnY = -20 - Math.random() * (height * 0.55);
        const spawnX = cell.x + (Math.random() - 0.5) * 44;

        return {
          ...cell,
          cx: prefersReducedMotion ? cell.x : spawnX,
          cy: prefersReducedMotion ? cell.y : spawnY,
          vx: 0,
          vy: 0,
          delay: Math.min(0.55, distRatio * 0.42 + Math.random() * 0.14),
          shimmerOffset: Math.random() * Math.PI * 2,
          displayChar: prefersReducedMotion ? cell.char : pickRandomStreamGlyph(),
        };
      });

      columns = buildRainColumns(width, height, cellSize);
      startTime = performance.now();
      lastTime = startTime;
      currentPhase = prefersReducedMotion ? "reduced" : "streaming";
      setPhase(currentPhase);

      if (prefersReducedMotion) {
        drawStaticReducedFrame();
      } else {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const drawStaticReducedFrame = () => {
      if (revealRef.current) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      ctx.fillStyle = "#030506";
      ctx.fillRect(0, 0, width, height);

      const fontSize = Math.max(8, cellSize + 1.5);
      ctx.font = `600 ${fontSize}px var(--font-jetbrains-mono), monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const p of particles) {
        const [r, g, b] = p.useSecondaryAccent ? secondaryRgb : primaryRgb;
        const alpha = Math.min(0.95, 0.18 + p.luminance * 0.8);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
        ctx.fillText(p.char, p.x, p.y);
      }
    };

    const renderFrame = (now: number) => {
      if (cancelled) return;

      if (!isVisibleRef.current || document.hidden) {
        lastTime = now;
        rafId = requestAnimationFrame(renderFrame);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const elapsed = now - startTime;

      // Update phase transitions cleanly without excessive React re-renders
      if (elapsed < STREAM_DURATION_MS) {
        if (currentPhase !== "streaming") {
          currentPhase = "streaming";
          setPhase("streaming");
        }
      } else if (elapsed < STREAM_DURATION_MS + ASSEMBLE_DURATION_MS) {
        if (currentPhase !== "assembling") {
          currentPhase = "assembling";
          setPhase("assembling");
        }
      } else if (currentPhase !== "locked") {
        currentPhase = "locked";
        setPhase("locked");
      }

      const isRevealing = revealRef.current;

      if (isRevealing) {
        // Clear to transparent so the hovered/tapped native <img> is 100% sharp
        ctx.clearRect(0, 0, width, height);
      } else {
        // Matrix code stream & pixel-glyph reconstruction on dark canvas
        const fadeAlpha = currentPhase === "locked" ? 0.34 : 0.24;
        ctx.fillStyle = `rgba(3, 5, 6, ${fadeAlpha})`;
        ctx.fillRect(0, 0, width, height);
      }

      const fontSize = Math.max(8, cellSize + 1.5);
      ctx.font = `600 ${fontSize}px var(--font-jetbrains-mono), monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // 1. Matrix rain streams (vivid in code mode, subtle faint edge stream when photo revealed)
      const rainOpacityScale = isRevealing
        ? 0.06
        : currentPhase === "streaming"
        ? 0.92
        : currentPhase === "assembling"
        ? Math.max(
            0.16,
            0.92 - ((elapsed - STREAM_DURATION_MS) / ASSEMBLE_DURATION_MS) * 0.76
          )
        : 0.14;

      for (const col of columns) {
        col.y += col.speed * dt;
        if (col.y - col.length * 13 > height) {
          col.y = -Math.random() * 140;
        }

        if (Math.random() < 0.08) {
          const idx = Math.floor(Math.random() * col.glyphs.length);
          col.glyphs[idx] = pickRandomStreamGlyph();
        }

        for (let i = 0; i < col.length; i++) {
          const gy = col.y - i * 13;
          if (gy < -12 || gy > height + 12) continue;

          const tailFade = 1 - i / col.length;
          const alpha = tailFade * rainOpacityScale * (i === 0 ? 1 : 0.62);
          if (alpha < 0.02) continue;

          if (i === 0) {
            ctx.fillStyle = `rgba(220, 255, 240, ${alpha.toFixed(3)})`;
          } else {
            const [r, g, b] = i % 6 === 0 ? secondaryRgb : primaryRgb;
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          }
          ctx.fillText(col.glyphs[i] ?? "0", col.x, gy);
        }
      }

      // 2. Update tap shockwave ripples (especially responsive on mobile)
      const activeRipples = ripplesRef.current;
      for (let i = activeRipples.length - 1; i >= 0; i--) {
        const ripple = activeRipples[i];
        ripple.radius += 260 * dt;
        ripple.alpha -= 1.35 * dt;
        if (ripple.alpha <= 0) {
          activeRipples.splice(i, 1);
        } else {
          ctx.beginPath();
          ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${secondaryRgb[0]}, ${secondaryRgb[1]}, ${secondaryRgb[2]}, ${(
            ripple.alpha * 0.42
          ).toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      // 3. Portrait particles assembly + living movement + pointer interaction
      if (elapsed >= STREAM_DURATION_MS * 0.72) {
        const globalAssembleProgress = Math.max(
          0,
          Math.min(1, (elapsed - STREAM_DURATION_MS) / ASSEMBLE_DURATION_MS)
        );
        const pointer = pointerRef.current;
        const interactRadius = pointer.isTouch ? 92 : 82;
        const timeSec = now * 0.001;

        for (const p of particles) {
          const localProgress = Math.max(
            0,
            Math.min(1, (globalAssembleProgress - p.delay) / (1 - p.delay))
          );
          if (localProgress <= 0) continue;

          const eased = easeOutCubic(localProgress);

          // Target coordinate with subtle organic breathing drift once locked
          const driftX =
            localProgress > 0.92
              ? Math.sin(timeSec * 1.4 + p.shimmerOffset) * 0.55
              : 0;
          const driftY =
            localProgress > 0.92
              ? Math.cos(timeSec * 1.15 + p.shimmerOffset) * 0.55
              : 0;

          const homeX = p.x + driftX;
          const homeY = p.y + driftY;

          // Pointer repulsion / ripple impulse
          let pointerBoost = 0;
          if (pointer.active) {
            const dx = p.cx - pointer.x;
            const dy = p.cy - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < interactRadius && dist > 0.001) {
              const force = (1 - dist / interactRadius) * 2.2;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
              pointerBoost = 1 - dist / interactRadius;
            }
          }

          // Tap ripple shockwave impulse
          for (const ripple of activeRipples) {
            const dx = p.cx - ripple.x;
            const dy = p.cy - ripple.y;
            const dist = Math.hypot(dx, dy);
            const band = Math.abs(dist - ripple.radius);
            if (band < 24 && dist > 0.001) {
              const waveForce = (1 - band / 24) * ripple.alpha * 1.9;
              p.vx += (dx / dist) * waveForce;
              p.vy += (dy / dist) * waveForce;
              pointerBoost = Math.max(pointerBoost, (1 - band / 24) * ripple.alpha);
            }
          }

          // Spring back to target portrait position
          const spring = 0.1 + eased * 0.06;
          p.vx = (p.vx + (homeX - p.cx) * spring) * 0.8;
          p.vy = (p.vy + (homeY - p.cy) * spring) * 0.8;
          p.cx += p.vx;
          p.cy += p.vy;

          // Morph character from random stream glyph -> portrait brightness glyph
          if (localProgress < 0.86) {
            if (Math.random() < 0.14) {
              p.displayChar = pickRandomStreamGlyph();
            }
          } else if (pointerBoost > 0.35 && Math.random() < 0.25) {
            p.displayChar = pickRandomStreamGlyph();
          } else if (p.edge > 0.38 && Math.random() < 0.004) {
            p.displayChar = pickRandomStreamGlyph();
          } else {
            p.displayChar = p.char;
          }

          const shimmer = 0.9 + Math.sin(timeSec * 2.2 + p.shimmerOffset) * 0.1;
          const baseAlpha = Math.min(
            0.98,
            eased * (0.16 + p.luminance * 0.82) * shimmer
          );
          // Hide dense glyphs over the face while photo is revealed; show full Matrix code when idle
          const alpha = isRevealing ? 0 : baseAlpha;
          if (alpha < 0.02) continue;

          const useCyan = p.useSecondaryAccent || pointerBoost > 0.25;
          const [r, g, b] = useCyan ? secondaryRgb : primaryRgb;

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.fillText(p.displayChar, p.cx, p.cy);
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    // Pause animation when scrolled out of viewport
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    // Re-sample smoothly if container width changes (e.g., mobile rotation / window resize)
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;
    const resizeObserver = new ResizeObserver(() => {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        const nextW = Math.max(240, container.clientWidth);
        if (Math.abs(nextW - width) > 24) {
          void initializeScene();
        }
      }, 180);
    });
    resizeObserver.observe(container);

    void initializeScene();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (resizeTimeout) clearTimeout(resizeTimeout);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, [imageUrl, hasPhoto, photoError, prefersReducedMotion, replayNonce]);

  const updatePointer = (clientX: number, clientY: number, isTouch: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    pointerRef.current = {
      x: clientX - rect.left,
      y: clientY - rect.top,
      active: true,
      isTouch,
    };
  };

  const phaseLabelMap: Record<PortraitPhase, string> = {
    initializing: "INIT",
    streaming: "STREAMING",
    assembling: "ASSEMBLING",
    locked: "INTERACTIVE",
    reduced: "REDUCED_MOTION",
  };

  return (
    <div className={`flex flex-col ${className}`}>
      {/* Top Telemetry Bar */}
      <div className="mb-3 flex items-center justify-between border-b border-white/[0.07] pb-3 font-mono text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-2 text-[var(--accent-primary)]">
          <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
          <span>MATRIX_PORTRAIT.CANVAS</span>
        </span>
        <span className="inline-flex items-center gap-1.5 text-[var(--accent-secondary)]">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>{phaseLabelMap[phase]}</span>
        </span>
      </div>

      {/* Interactive Canvas Viewport */}
      <div
        ref={containerRef}
        className={`${
          revealPhoto ? "" : "scanline-overlay "
        }relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#030506]`}
      >
        {hasPhoto && imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={alt}
            decoding="async"
            onLoad={() => {
              setUsedPlaceholder(false);
            }}
            onError={() => {
              setErroredUrl(imageUrl);
              setUsedPlaceholder(true);
            }}
            className={`absolute inset-0 h-full w-full object-cover object-[50%_35%] transition-opacity duration-500 ${
              revealPhoto ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {canvasUnavailable ? (
          !hasPhoto && (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="font-mono text-xs text-[var(--accent-primary)] uppercase">
                Canvas Fallback Active
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                HTML5 Canvas rendering is unavailable in this browser environment.
              </p>
            </div>
          )
        ) : (
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={alt}
            style={{ touchAction: "pan-y" }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse" && hasPhoto) {
                setIsHovering(true);
              }
            }}
            onPointerMove={(e) => {
              const isTouch = e.pointerType === "touch";
              updatePointer(e.clientX, e.clientY, isTouch);
              if (!isTouch && hasPhoto) {
                setIsHovering(true);
              }
            }}
            onPointerDown={(e) => {
              const isTouch = e.pointerType === "touch";
              pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
              updatePointer(e.clientX, e.clientY, isTouch);
              const rect = e.currentTarget.getBoundingClientRect();
              ripplesRef.current.push({
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                radius: 6,
                alpha: 1,
              });
            }}
            onPointerUp={(e) => {
              pointerRef.current.active = false;
              const startPos = pointerDownPosRef.current;
              pointerDownPosRef.current = null;
              if (hasPhoto && startPos) {
                const moveDist = Math.hypot(
                  e.clientX - startPos.x,
                  e.clientY - startPos.y
                );
                if (moveDist < 12) {
                  setIsPinnedReveal((prev) => !prev);
                }
              }
            }}
            onPointerCancel={() => {
              pointerRef.current.active = false;
              pointerDownPosRef.current = null;
            }}
            onPointerLeave={() => {
              pointerRef.current.active = false;
              pointerDownPosRef.current = null;
              setIsHovering(false);
            }}
            className="relative z-10 block h-full w-full cursor-pointer select-none"
          />
        )}

        {/* Subtle Source Mode Badge */}
        <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-md border border-white/10 bg-black/65 px-2.5 py-1 font-mono text-[10px] tracking-wider text-[var(--text-secondary)] backdrop-blur-sm">
          {usedPlaceholder
            ? "SRC // PLACEHOLDER"
            : revealPhoto
            ? "SRC // PHOTO_FEED"
            : "SRC // MATRIX_CODE"}
        </div>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="mt-3 flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
        <span className="truncate">
          {hasPhoto
            ? revealPhoto
              ? "Photo revealed — tap or move away for Matrix"
              : "Hover or tap portrait to reveal photo"
            : prefersReducedMotion
            ? "Static matrix mode (reduced motion)"
            : "Hover or tap canvas to ripple matrix"}
        </span>

        <div className="flex shrink-0 items-center gap-1.5">
          {hasPhoto && (
            <button
              type="button"
              onClick={() => setIsPinnedReveal((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
                revealPhoto
                  ? "border-[var(--accent-secondary)]/60 bg-[var(--accent-secondary)]/15 text-[var(--accent-secondary)]"
                  : "border-white/10 bg-white/[0.03] text-[var(--text-secondary)] hover:border-[var(--accent-secondary)]/50 hover:text-[var(--accent-secondary)]"
              }`}
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              <span>{revealPhoto ? "Matrix" : "Reveal"}</span>
            </button>
          )}

          {!prefersReducedMotion && !canvasUnavailable && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-primary)]/50 hover:text-[var(--accent-primary)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Replay</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
