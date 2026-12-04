// Pure helpers (no three.js, no DOM), unit-tested in view.test.ts.

/**
 * Camera distance so a sphere of `radius` fits in the visible part of the viewport.
 * visW/visH: the part not covered by a panel (equal to viewW/viewH when nothing covers it).
 */
export function fitDistance(radius: number, fovDeg: number, viewH: number, visW: number, visH: number): number {
  const tanHalf = Math.tan(((fovDeg / 2) * Math.PI) / 180);
  return radius / (tanHalf * (Math.min(visW, visH) / viewH));
}

/** Texture repeat/offset that makes an image "cover" a plane, cropping the overflow centered (like CSS object-fit). */
export function coverUV(imageAspect: number, planeAspect: number): { repeat: [number, number]; offset: [number, number] } {
  if (imageAspect > planeAspect) {
    const rx = planeAspect / imageAspect;
    return { repeat: [rx, 1], offset: [(1 - rx) / 2, 0] };
  }
  const ry = imageAspect / planeAspect;
  return { repeat: [1, ry], offset: [0, (1 - ry) / 2] };
}

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
