export function namespaceIds(content: string, suffix: string): string {
  const idLookup: Record<string, string> = Object.create(null)
  const idRegex = /\bid="([^"]+)"/g
  let hasIds = false
  let match: RegExpExecArray | null

  while ((match = idRegex.exec(content)) !== null) {
    const oldId = match[1]
    if (!oldId) continue
    idLookup[oldId] = `${oldId}${suffix}`
    hasIds = true
  }

  if (!hasIds) {
    return content
  }

  let result = content.replace(idRegex, (_, id: string) => {
    return `id="${idLookup[id] ?? id}"`
  })

  result = result.replace(/url\(#([^)]+)\)/g, (fullMatch, id: string) => {
    return idLookup[id] !== undefined ? `url(#${idLookup[id]})` : fullMatch
  })

  result = result.replace(
    /(xlink:href|href)="#([^"]+)"/g,
    (fullMatch, attr: string, id: string) => {
      return idLookup[id] !== undefined
        ? `${attr}="#${idLookup[id]}"`
        : fullMatch
    },
  )

  result = result.replace(
    /style="([^"]*)"/g,
    (_fullMatch, styleContent: string) => {
      const updatedStyle = styleContent.replace(
        /url\(#([^)]+)\)/g,
        (innerMatch: string, id: string) => {
          return idLookup[id] !== undefined
            ? `url(#${idLookup[id]})`
            : innerMatch
        },
      )
      return `style="${updatedStyle}"`
    },
  )

  return result
}
