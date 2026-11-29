import { parseSvgLength } from "./parseSvgLength"
import type { ParsedSvg } from "./types"

export function parseSvg(svgString: string): ParsedSvg {
  const svgMatch = svgString.match(/<svg([^>]*)>/)
  if (!svgMatch) {
    throw new Error("Invalid SVG string: No <svg> tag found")
  }

  const attributes: Record<string, string> = {}
  const xmlnsAttributes: Record<string, string> = {}
  const attributeString = svgMatch[1] ?? ""

  const attrRegex = /([A-Za-z_:][A-Za-z0-9_.:-]*)=(?:"([^"]*)"|'([^']*)')/g
  let match: RegExpExecArray | null
  while ((match = attrRegex.exec(attributeString)) !== null) {
    const attrName = match[1]
    const rawAttrText = match[2] ?? match[3]

    if (!attrName || rawAttrText === undefined) continue

    if (attrName === "xmlns" || attrName.startsWith("xmlns:")) {
      xmlnsAttributes[attrName] = rawAttrText
    }

    attributes[attrName] = rawAttrText
  }

  let width = 0
  let height = 0
  let viewBox: string | undefined
  let viewBoxMinX: number | undefined
  let viewBoxMinY: number | undefined
  let viewBoxWidth: number | undefined
  let viewBoxHeight: number | undefined

  if (attributes.viewBox) {
    viewBox = attributes.viewBox
    const parts = viewBox
      .trim()
      .split(/[\s,]+/)
      .map((part) => Number.parseFloat(part))

    if (Number.isFinite(parts[0])) viewBoxMinX = parts[0]
    if (Number.isFinite(parts[1])) viewBoxMinY = parts[1]
    if (Number.isFinite(parts[2])) viewBoxWidth = parts[2]
    if (Number.isFinite(parts[3])) viewBoxHeight = parts[3]
  }

  const parsedWidth =
    attributes.width !== undefined ? parseSvgLength(attributes.width) : null
  const parsedHeight =
    attributes.height !== undefined ? parseSvgLength(attributes.height) : null

  if (parsedWidth !== null) {
    width = parsedWidth
  } else if (viewBoxWidth !== undefined && Number.isFinite(viewBoxWidth)) {
    width = viewBoxWidth
  }

  if (parsedHeight !== null) {
    height = parsedHeight
  } else if (viewBoxHeight !== undefined && Number.isFinite(viewBoxHeight)) {
    height = viewBoxHeight
  }

  if (!Number.isFinite(width)) width = 0
  if (!Number.isFinite(height)) height = 0

  const contentMatch = svgString.match(/<svg[^>]*>([\s\S]*)<\/svg>/)
  const content = contentMatch?.[1]?.trim() ?? ""

  return {
    width,
    height,
    viewBox,
    viewBoxMinX,
    viewBoxMinY,
    viewBoxWidth,
    viewBoxHeight,
    content,
    attributes,
    xmlnsAttributes,
  }
}
