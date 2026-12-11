"use client";

import dynamic from "next/dynamic";
import { FluidBackdrop } from "@/components/effects/FluidBackdrop";

const LazyParticleBackdrop = dynamic(
  () =>
    import("@/components/effects/ParticleBackdrop").then(
      (mod) => mod.ParticleBackdrop
    ),
  { ssr: false }
);

/** Combines ambient fluid gradients, cursor spotlight, and lazy-loaded particle canvas. */
export function EffectsLayer() {
  return (
    <>
      <FluidBackdrop />
      <LazyParticleBackdrop />
    </>
  );
}
