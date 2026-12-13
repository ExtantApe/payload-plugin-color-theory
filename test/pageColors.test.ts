import { describe, expect, it } from 'vitest'

import { contrast, hexToRgb, pageColors, PRESETS, rgbToHex, tokens, type Theme } from '../src/core/index.js'

const HEX = /^#[0-9a-f]{6}$/i

describe('pageColors', () => {
  it('returns the same background, text, muted text and readable primary as the site tokens, in both modes', () => {
    for (const preset of PRESETS) {
      const t = tokens(preset)
      const p = pageColors(preset)
      for (const mode of ['light', 'dark'] as const) {
        const same = (v: string | undefined) => rgbToHex(hexToRgb(v!))
        expect(p[mode]).toEqual({ background: same(t[mode]['--palette-surface']), text: same(t[mode]['--palette-text']), muted: same(t[mode]['--palette-text-muted']), accent: same(t[mode]['--palette-primary-text']) })
      }
    }
  })

  it('gives plain six-digit hex values, which a standalone page can use without any variable', () => {
    for (const preset of PRESETS) for (const mode of ['light', 'dark'] as const) for (const v of Object.values(pageColors(preset)[mode])) expect(v).toMatch(HEX)
  })

  it('writes a three-digit or capitalised chosen color as six lowercase digits, in exact and adjust mode', () => {
    for (const accessibility of ['exact', 'adjust'] as const) {
      const t: Theme = { ...PRESETS[0]!, accessibility, colors: { ...PRESETS[0]!.colors, primary: '#7A4' } }
      for (const mode of ['light', 'dark'] as const) for (const v of Object.values(pageColors(t)[mode])) expect(v).toMatch(HEX)
    }
    expect(pageColors({ ...PRESETS[0]!, accessibility: 'exact', colors: { ...PRESETS[0]!.colors, primary: '#7A4' } }).light.accent).toBe('#77aa44')
  })

  it('keeps text, muted text and the accent readable on the background (4.5:1) in every preset and mode when colors are adjusted', () => {
    for (const preset of PRESETS) {
      const t: Theme = { ...preset, accessibility: 'adjust' }
      for (const mode of ['light', 'dark'] as const) {
        const c = pageColors(t)[mode]
        for (const fg of [c.text, c.muted, c.accent]) expect(contrast(fg, c.background)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})
