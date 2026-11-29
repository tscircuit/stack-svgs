import type { ParsedSvg } from "./types"

export function mergeXmlnsAttributes(
  svgs: ParsedSvg[],
): Record<string, string> {
  const rootXmlns: Record<string, string> = {
    xmlns: "http://www.w3.org/2000/svg",
  }

  for (const svg of svgs) {
    for (const [key, uri] of Object.entries(svg.xmlnsAttributes)) {
      if (!rootXmlns[key]) {
        rootXmlns[key] = uri
      }
    }
  }

  return rootXmlns
}
