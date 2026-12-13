import { type Config } from 'payload'
import { describe, expect, it } from 'vitest'

import { colorTheory, PRESETS, type ColorTheoryOptions } from '../src/index.js'

describe('plugin configuration', () => {
  it('requires an access function at plugin setup', () => {
    const config = {} as unknown as Config
    expect(() => colorTheory({} as unknown as ColorTheoryOptions)(config)).toThrow(/color-theory needs an access function/)
  })

  it('uses the given access function for every write', async () => {
    const access = () => ({ name: { equals: 'Allowed' } })
    const config = await colorTheory({ access })({} as unknown as Config)
    const collection = config.collections!.find((c) => c.slug === 'color-themes')!
    const settings = config.globals!.find((g) => g.slug === 'color-theory')!
    for (const write of [collection.access?.create, collection.access?.update, collection.access?.delete, settings.access?.update]) {
      expect(write).toBe(access)
    }
  })

  it('keeps existing admin providers when it registers its stylesheet provider', async () => {
    const config = await colorTheory({ access: () => false })({
      secret: 'test-secret-not-for-production',
      admin: { components: { providers: ['example#Provider'] } },
    } as unknown as Config)
    expect(config.admin?.components?.providers).toEqual([
      'example#Provider',
      '@extantape/payload-plugin-color-theory/client#AdminThemeStyles',
    ])
  })

  it('the save hook refuses an invalid theme even when field validation is bypassed', async () => {
    const config = await colorTheory({ access: () => false })({ secret: 'test-secret-not-for-production' } as unknown as Config)
    const hook = config.collections!.find((c) => c.slug === 'color-themes')!.hooks!.beforeChange![0]!
    const data = { name: 'Bad', theme: { colors: { primary: 'orange', neutral: '#000000' } } }
    const save = async () => hook({ data } as unknown as Parameters<typeof hook>[0])
    await expect(save()).rejects.toMatchObject({ status: 400, message: expect.stringMatching(/primary.*hex/) })
  })

  it('the save hook refuses malformed nested fields when field validation is bypassed', async () => {
    const config = await colorTheory({ access: () => false })({} as unknown as Config)
    const hook = config.collections!.find((c) => c.slug === 'color-themes')!.hooks!.beforeChange![0]!
    for (const [field, value] of [
      ['harmony', { scheme: 'triadic', base: 'primary', extra: true }],
      ['radius', { md: 8, extra: true }],
      ['radius', []],
      ['intensity', { groups: false }],
    ] as const) {
      const data = { name: 'Bad', theme: { ...PRESETS[0], [field]: value } }
      const save = async () => hook({ data } as unknown as Parameters<typeof hook>[0])
      await expect(save(), field).rejects.toMatchObject({ status: 400, message: expect.stringMatching(new RegExp(field, 'i')) })
    }
  })
})
