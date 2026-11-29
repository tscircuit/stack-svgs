export function serializeAttributes(attrs: Record<string, string>): string {
  return Object.entries(attrs)
    .map(([key, attrText]) => `${key}="${attrText}"`)
    .join(" ")
}
