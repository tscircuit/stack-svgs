import type { ParsedSvg } from "./types"

export function buildTransform(
  svg: ParsedSvg,
  offset: { x: number; y: number },
): string {
  const transforms: string[] = [`translate(${offset.x}, ${offset.y})`]

  const hasViewBox =
    svg.viewBoxMinX !== undefined &&
    svg.viewBoxMinY !== undefined &&
    svg.viewBoxWidth &&
    svg.viewBoxHeight

  if (hasViewBox) {
    const minX = svg.viewBoxMinX!
    const minY = svg.viewBoxMinY!
    const widthPx = svg.width || svg.viewBoxWidth!
    const heightPx = svg.height || svg.viewBoxHeight!

    const scaleX = widthPx / svg.viewBoxWidth!
    const scaleY = heightPx / svg.viewBoxHeight!

    transforms.push(`scale(${scaleX}, ${scaleY})`)
    transforms.push(`translate(${-minX}, ${-minY})`)
  }

  return transforms.join(" ")
}
