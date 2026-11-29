const SVG_LENGTH_REGEX =
  /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-zA-Z%]*)\s*$/

export function parseSvgLength(rawLength: string): number | null {
  if (!rawLength) return null
  const match = SVG_LENGTH_REGEX.exec(rawLength)
  if (!match) return null

  const numericAmount = Number(match[1])
  if (!Number.isFinite(numericAmount) || numericAmount < 0) {
    return null
  }

  const unit = (match[2] ?? "").toLowerCase()
  if (unit === "" || unit === "px") return numericAmount
  if (unit === "in") return numericAmount * 96
  if (unit === "cm") return (numericAmount * 96) / 2.54
  if (unit === "mm") return (numericAmount * 96) / 25.4
  if (unit === "q") return (numericAmount * 96) / 101.6
  if (unit === "pt") return (numericAmount * 96) / 72
  if (unit === "pc") return numericAmount * 16
  return null
}
