import type { ParsedSvg } from "./types"

export function normalizeSvgSizes(
  svgs: ParsedSvg[],
  targetSize?: number,
): ParsedSvg[] {
  if (svgs.length === 0) return svgs

  let maxDimension = 0
  for (const svg of svgs) {
    const largest = Math.max(svg.width, svg.height)
    if (largest > maxDimension) {
      maxDimension = largest
    }
  }

  if (maxDimension === 0) return svgs

  const target = targetSize ?? maxDimension

  return svgs.map((svg) => {
    const largest = Math.max(svg.width, svg.height)
    if (largest === 0) return svg

    const scale = target / largest
    return {
      ...svg,
      width: svg.width * scale,
      height: svg.height * scale,
    }
  })
}
