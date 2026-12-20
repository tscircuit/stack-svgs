import { describe, expect, test } from "bun:test"
import { stackSvgsHorizontally, stackSvgsVertically } from "../lib/index.ts"

describe("ID namespacing edge cases", () => {
  test("renames single-quoted id, href, xlink:href, and quoted/spaced url() references", () => {
    const svg1 = `<svg width='100' height='100' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink'>
  <defs>
    <linearGradient id='grad1'><stop offset='0%' stop-color='red' /></linearGradient>
    <circle id='dot1' cx='5' cy='5' r='5' />
  </defs>
  <rect x='0' y='0' width='50' height='50' fill="url('#grad1')" />
  <use xlink:href='#dot1' x='10' y='10' />
</svg>`

    const svg2 = `<svg width='100' height='100' xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink'>
  <defs>
    <linearGradient id='grad1'><stop offset='0%' stop-color='blue' /></linearGradient>
    <circle id='dot1' cx='5' cy='5' r='5' />
  </defs>
  <rect x='0' y='0' width='50' height='50' fill="url('#grad1')" />
  <rect x='50' y='0' width='50' height='50' style='fill: url( #grad1 )' />
  <use xlink:href='#dot1' x='10' y='10' />
  <use href='#dot1' x='20' y='20' />
</svg>`

    const result = stackSvgsHorizontally([svg1, svg2])

    expect(result).toContain("id='grad1__stack1'")
    expect(result).toContain("id='dot1__stack1'")
    expect(result).toContain("fill=\"url('#grad1__stack1')\"")
    expect(result).toContain("style='fill: url(#grad1__stack1)'")
    expect(result).toContain("xlink:href='#dot1__stack1'")
    expect(result).toContain("href='#dot1__stack1'")
  })

  test("does not rewrite hyphenated attributes like data-id or data-href", () => {
    const svg1 = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
  <rect id="box" width="50" height="50" fill="red" />
</svg>`

    const svg2 = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad"><stop offset="0%" stop-color="green" /></linearGradient>
  </defs>
  <rect data-id="external-id" data-href="#grad" width="50" height="50" fill="url(#grad)" />
</svg>`

    const result = stackSvgsVertically([svg1, svg2])

    expect(result).toContain('data-id="external-id"')
    expect(result).toContain('data-href="#grad"')
    expect(result).toContain('id="grad__stack1"')
    expect(result).toContain('fill="url(#grad__stack1)"')
  })

  test("avoids colliding with pre-existing suffixed IDs from earlier SVGs", () => {
    const svg1 = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1__stack1"><stop offset="0%" stop-color="red" /></linearGradient>
  </defs>
  <rect width="100" height="100" fill="url(#grad1__stack1)" />
</svg>`

    const svg2 = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1"><stop offset="0%" stop-color="blue" /></linearGradient>
  </defs>
  <rect width="100" height="100" fill="url(#grad1)" />
</svg>`

    const result = stackSvgsHorizontally([svg1, svg2])

    expect(result).toContain('id="grad1__stack1"')
    expect(result).toContain('id="grad1__stack1_1"')
    expect(result).toContain('fill="url(#grad1__stack1_1)"')
  })

  test("does not rewrite id/href/url text inside text nodes, comments, or quoted attribute values", () => {
    const svg1 = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" /></svg>`
    const svg2 = `<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad"><stop offset="0%" stop-color="blue" /></linearGradient>
    <style>.filled { fill: url(#grad); }</style>
  </defs>
  <!-- id="R1" href="#grad" -->
  <text x="0" y="10" data-note="id='R1' href='#grad'">id='R1' href='#R1' url(#grad)</text>
  <rect class="filled" width="10" height="10" />
</svg>`

    const result = stackSvgsHorizontally([svg1, svg2])

    expect(result).toContain("id='R1' href='#R1' url(#grad)</text>")
    expect(result).toContain('<!-- id="R1" href="#grad" -->')
    expect(result).toContain(`data-note="id='R1' href='#grad'"`)
    expect(result).toContain('id="grad__stack1"')
    expect(result).toContain("fill: url(#grad__stack1);")
  })
})
