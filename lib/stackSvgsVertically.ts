import { buildTransform } from "./buildTransform"
import { mergeXmlnsAttributes } from "./mergeXmlnsAttributes"
import { namespaceIds } from "./namespaceIds"
import { normalizeSvgSizes } from "./normalizeSvgSizes"
import { parseSvg } from "./parseSvg"
import { serializeAttributes } from "./serializeAttributes"
import type { StackOptions } from "./types"

export function stackSvgsVertically(
  svgs: string[],
  options: StackOptions = {},
): string {
  let gap = options.gap ?? 0
  if (!Number.isFinite(gap)) gap = 0

  const normalizeSize = options.normalizeSize ?? true

  if (svgs.length === 0) {
    return '<svg width="0" height="0" viewBox="0 0 0 0" xmlns="http://www.w3.org/2000/svg"></svg>'
  }

  const parsedSvgs = svgs.map((svg, index) => {
    try {
      return parseSvg(svg)
    } catch (err) {
      throw new Error(
        `Failed to parse SVG at index ${index}: ${(err as Error).message}`,
      )
    }
  })

  const normalizedSvgs = normalizeSize
    ? normalizeSvgSizes(parsedSvgs, options.targetSize)
    : parsedSvgs

  const maxWidth = Math.max(...normalizedSvgs.map((svg) => svg.width))
  const totalHeight =
    normalizedSvgs.reduce((sum, svg) => sum + svg.height, 0) +
    gap * (normalizedSvgs.length - 1)

  let currentY = 0
  const groups: string[] = []

  for (let i = 0; i < normalizedSvgs.length; i++) {
    const svg = normalizedSvgs[i]
    if (!svg) continue

    const xOffset = (maxWidth - svg.width) / 2
    const content =
      i === 0 ? svg.content : namespaceIds(svg.content, `__stack${i}`)
    const transform = buildTransform(svg, { x: xOffset, y: currentY })
    groups.push(`  <g transform="${transform}">\n    ${content}\n  </g>`)
    currentY += svg.height + gap
  }

  const rootXmlns = mergeXmlnsAttributes(normalizedSvgs)
  const rootAttrs = {
    width: maxWidth.toString(),
    height: totalHeight.toString(),
    viewBox: `0 0 ${maxWidth} ${totalHeight}`,
    ...rootXmlns,
    ...(options.rootAttributes || {}),
  }

  const attrsString = serializeAttributes(rootAttrs)

  return `<svg ${attrsString}>
${groups.join("\n")}
</svg>`
}
