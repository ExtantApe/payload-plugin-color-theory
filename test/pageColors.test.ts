import { describe, expect, it } from 'vitest'

import { contrast, pageColors, PRESETS, tokens, type Theme } from '../src/core/index.js'

const HEX = /^#[0-9a-f]{6}$/i

describe('pageColors', () => {
  it('returns the same background, text, muted text and readable primary as the site tokens, in both modes', () => {
    for (const preset of PRESETS) {
      const t = tokens(preset)
      const p = pageColors(preset)
      for (const mode of ['light', 'dark'] as const) {
        expect(p[mode]).toEqual({ background: t[mode]['--palette-surface'], text: t[mode]['--palette-text'], muted: t[mode]['--palette-text-muted'], accent: t[mode]['--palette-primary-text'] })
      }
    }
  })

  it('gives plain six-digit hex values, which a standalone page can use without any variable', () => {
    for (const preset of PRESETS) for (const mode of ['light', 'dark'] as const) for (const v of Object.values(pageColors(preset)[mode])) expect(v).toMatch(HEX)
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
