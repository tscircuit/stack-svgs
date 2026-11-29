import { buildTransform } from "./buildTransform"
import { mergeXmlnsAttributes } from "./mergeXmlnsAttributes"
import { namespaceIds } from "./namespaceIds"
import { normalizeSvgSizes } from "./normalizeSvgSizes"
import { parseSvg } from "./parseSvg"
import { serializeAttributes } from "./serializeAttributes"
import type { StackOptions } from "./types"

export function stackSvgsHorizontally(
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

  const totalWidth =
    normalizedSvgs.reduce((sum, svg) => sum + svg.width, 0) +
    gap * (normalizedSvgs.length - 1)
  const maxHeight = Math.max(...normalizedSvgs.map((svg) => svg.height))

  let currentX = 0
  const groups: string[] = []

  for (let i = 0; i < normalizedSvgs.length; i++) {
    const svg = normalizedSvgs[i]
    if (!svg) continue

    const yOffset = (maxHeight - svg.height) / 2
    const content =
      i === 0 ? svg.content : namespaceIds(svg.content, `__stack${i}`)
    const transform = buildTransform(svg, { x: currentX, y: yOffset })
    groups.push(`  <g transform="${transform}">\n    ${content}\n  </g>`)
    currentX += svg.width + gap
  }

  const rootXmlns = mergeXmlnsAttributes(normalizedSvgs)
  const rootAttrs = {
    width: totalWidth.toString(),
    height: maxHeight.toString(),
    viewBox: `0 0 ${totalWidth} ${maxHeight}`,
    ...rootXmlns,
    ...(options.rootAttributes || {}),
  }

  const attrsString = serializeAttributes(rootAttrs)

  return `<svg ${attrsString}>
${groups.join("\n")}
</svg>`
}
