/**
 * Safely checks whether WebGL rendering is available in the current browser.
 * Used to provide a graceful 2D Canvas / CSS fallback when WebGL is unavailable.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}
