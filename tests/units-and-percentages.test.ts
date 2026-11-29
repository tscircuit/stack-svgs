import { describe, expect, test } from "bun:test"
import { stackSvgsHorizontally, stackSvgsVertically } from "../lib/index"

describe("percentage and physical SVG length parsing", () => {
  test("falls back to viewBox aspect ratio for percentage width and height", () => {
    const responsiveBanner = `<svg width="100%" height="100%" viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="240" height="120" fill="royalblue" />
</svg>`
    const squareIcon = `<svg width="120" height="120" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
  <circle cx="60" cy="60" r="50" fill="crimson" />
</svg>`

    const unnormalized = stackSvgsHorizontally([responsiveBanner, squareIcon], {
      normalizeSize: false,
    })
    expect(unnormalized).toContain('width="360" height="120"')
    expect(unnormalized).toContain("scale(1, 1)")

    const normalized = stackSvgsVertically([responsiveBanner, squareIcon], {
      targetSize: 200,
    })
    expect(normalized).toContain('width="200" height="300"')
    expect(normalized).toContain(`scale(${200 / 240}, ${100 / 120})`)
  })

  test("converts physical CSS units (in, mm, cm, pt, pc, Q) to 96-DPI CSS pixels", () => {
    const oneInch = `<svg width="1in" height="25.4mm" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="seagreen" />
</svg>`
    const pointsAndPicas = `<svg width="72pt" height="6pc" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="goldenrod" />
</svg>`
    const cmAndQ = `<svg width="2.54cm" height="101.6Q" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <rect width="100" height="100" fill="slateblue" />
</svg>`

    const stacked = stackSvgsHorizontally([oneInch, pointsAndPicas, cmAndQ], {
      normalizeSize: false,
    })
    expect(stacked).toContain('width="288" height="96"')
    expect(stacked).toContain("scale(0.96, 0.96)")
  })

  test("ignores negative or unknown unit lengths in favor of viewBox", () => {
    const invalidUnits = `<svg width="-50px" height="100unknown" viewBox="0 0 80 40" xmlns="http://www.w3.org/2000/svg">
  <rect width="80" height="40" fill="teal" />
</svg>`

    const stacked = stackSvgsHorizontally([invalidUnits], {
      normalizeSize: false,
    })
    expect(stacked).toContain('width="80" height="40"')
  })
})
