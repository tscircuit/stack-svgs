export interface StackOptions {
  gap?: number
  rootAttributes?: Record<string, string>
  normalizeSize?: boolean
  targetSize?: number
}

export interface ParsedSvg {
  width: number
  height: number
  viewBox?: string
  viewBoxMinX?: number
  viewBoxMinY?: number
  viewBoxWidth?: number
  viewBoxHeight?: number
  content: string
  attributes: Record<string, string>
  xmlnsAttributes: Record<string, string>
}
