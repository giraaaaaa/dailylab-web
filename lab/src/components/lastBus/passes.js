// Per-pass visibility, shared by the main camera and the wet road. The
// reflection is broken up by the asphalt so it only needs broad silhouettes.
export function waterPass(wave, reflected) {
  const quiet = wave === 0
  const standing = wave >= 1
  return {
    mesh: quiet ? 'ocean' : reflected ? 'mirror' : standing ? 'standing' : 'breaking',
    road: !reflected && wave > 0.14,
    bubbles: !reflected && wave > 0.58,
    spray: !reflected && wave > 0.04,
    spindrift: !reflected && wave > 0.002 && !standing,
  }
}

// Allocate samples by physical cross-section instead of splitting the grid
// into thirds. Anchor both joints exactly, including on the reflected mesh.
export function section(kind) {
  const [beach, face, offshore] = {
    ocean: [26, 24, 47],
    mirror: [16, 24, 10],
    standing: [12, 52, 9],
    breaking: [59, 59, 38],
  }[kind]
  const coords = [0]
  for (const [i, n] of [beach, face, offshore].entries()) {
    for (let j = 1; j <= n; j++) {
      const t = j / n
      const curledLip = i === 2 && kind === 'breaking'
      const toe = i === 0 && kind === 'standing'
      coords.push(i + (curledLip ? t ** 1.64 : toe ? 1 - (1 - t) ** 2 : t))
    }
  }
  return coords
}
