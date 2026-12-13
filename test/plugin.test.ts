import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { MongoMemoryReplSet } from 'mongodb-memory-server'
import { buildConfig, getPayload, type Config, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { activeTheme, activeThemeCss, colorTheory, PRESETS } from '../src/index.js'

let payload: Payload
let mongo: MongoMemoryReplSet
let admin: Record<string, unknown>
let member: Record<string, unknown>

beforeAll(async () => {
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } })
  payload = await getPayload({
    config: await buildConfig({
      secret: 'test-secret-not-for-production',
      telemetry: false,
      typescript: { autoGenerate: false },
      db: mongooseAdapter({ url: mongo.getUri('colortheory'), ensureIndexes: true }),
      collections: [{ slug: 'users', auth: true, fields: [{ name: 'role', type: 'text' }] }],
      plugins: [colorTheory({ access: ({ req }) => (req.user as { role?: string } | null)?.role === 'admin' })],
    }),
  })
  admin = { ...(await payload.create({ collection: 'users', data: { email: 'admin@example.invalid', password: 'correct-horse-battery', role: 'admin' } as never })), collection: 'users' }
  member = { ...(await payload.create({ collection: 'users', data: { email: 'member@example.invalid', password: 'correct-horse-battery', role: 'member' } as never })), collection: 'users' }
}, 120_000)

afterAll(async () => {
  await payload?.destroy()
  await mongo?.stop()
})

const create = (data: object, user = admin) => payload.create({ collection: 'color-themes' as never, data: data as never, user: user as never, overrideAccess: false })

describe('saved themes', () => {
  it('stores a theme normalized and named like its record', async () => {
    const doc = (await create({ name: 'Brand', theme: { name: 'ignored', colors: { primary: 'CF8137', neutral: '#3B2A26' } } })) as unknown as { theme: { name: string; colors: Record<string, string>; format: string } }
    expect(doc.theme).toEqual({ format: 'color-theory/1', name: 'Brand', colors: { primary: '#cf8137', neutral: '#3b2a26' } })
  })

  it('refuses a theme that wouldn’t import, saying why', async () => {
    await expect(create({ name: 'Bad', theme: { colors: { primary: 'orange', neutral: '#000000' } } })).rejects.toThrow(/primary.*hex/)
  })

  it('only people with access can save themes or choose one; everyone can read them', async () => {
    await expect(create({ name: 'Nope', theme: PRESETS[1] }, member)).rejects.toThrow()
    await expect(payload.updateGlobal({ slug: 'color-theory' as never, data: { applyToAdmin: true } as never, user: member as never, overrideAccess: false })).rejects.toThrow()
    const seen = await payload.find({ collection: 'color-themes' as never, user: member as never, overrideAccess: false })
    expect(seen.totalDocs).toBeGreaterThan(0)
  })
})

describe('the theme in use', () => {
  it('serves the site’s tokens, and the admin’s colors only when switched on', async () => {
    expect(await activeTheme(payload)).toBeNull()
    expect(await activeThemeCss(payload)).toBe('')
    const reef = (await create({ name: 'Reef', theme: PRESETS.find((p) => p.name === 'Reef') })) as unknown as { id: string }
    await payload.updateGlobal({ slug: 'color-theory' as never, data: { activeTheme: reef.id } as never, user: admin as never, overrideAccess: false })
    expect((await activeTheme(payload))!.theme.name).toBe('Reef')
    const site = await activeThemeCss(payload)
    expect(site).toContain('--palette-primary:')
    expect(site).not.toContain('--color-base-')
    expect(await activeThemeCss(payload, { for: 'admin' })).toBe('')
    await payload.updateGlobal({ slug: 'color-theory' as never, data: { applyToAdmin: true } as never, user: admin as never, overrideAccess: false })
    expect(await activeThemeCss(payload, { for: 'admin' })).toContain('--color-base-500:')
  })

  it('answers the CSS and preset endpoints', async () => {
    const ep = (path: string) => payload.config.endpoints.find((e) => e.path === path)!
    const css = (await ep('/color-theory/theme.css').handler({ payload } as never)) as Response
    expect(css.headers.get('content-type')).toContain('text/css')
    expect(await css.text()).toContain(':root {')
    const presets = (await (await (ep('/color-theory/presets').handler({ payload } as never) as Promise<Response>)).json()) as { presets: { name: string }[] }
    expect(presets.presets.map((p) => p.name)).toContain('Field Guide')
  })

  it('adds the admin provider and leaves other providers alone', () => {
    expect(payload.config.admin.components.providers).toContainEqual('@extantape/payload-plugin-color-theory/client#AdminThemeStyles')
  })
})

describe('theme permissions', () => {
  it('lets guests read themes and settings, but refuses their writes and member edits and deletes', async () => {
    const collection = 'color-themes' as never
    const slug = 'color-theory' as never
    const doc = (await create({ name: 'Access check', theme: PRESETS[0] })) as unknown as { id: string }
    expect(await payload.findByID({ collection, id: doc.id, overrideAccess: false })).toMatchObject({ name: 'Access check' })
    expect(await payload.findGlobal({ slug, overrideAccess: false })).toMatchObject({ applyToSite: true })
    await expect(payload.create({ collection, data: { name: 'Guest', theme: PRESETS[0] } as never, overrideAccess: false })).rejects.toMatchObject({ status: 403 })
    await expect(payload.updateGlobal({ slug, data: { applyToSite: false } as never, overrideAccess: false })).rejects.toMatchObject({ status: 403 })
    for (const user of [undefined, member]) {
      const options = { collection, id: doc.id, user: user as never, overrideAccess: false }
      await expect(payload.update({ ...options, data: { name: 'Changed', theme: PRESETS[0] } as never })).rejects.toMatchObject({ status: 403 })
      await expect(payload.delete(options)).rejects.toMatchObject({ status: 403 })
    }
    expect(await payload.findByID({ collection, id: doc.id, overrideAccess: false })).toMatchObject({ name: 'Access check' })
    const options = { collection, id: doc.id, user: admin as never, overrideAccess: false }
    await expect(payload.update({ ...options, data: { name: 'Bad edit', theme: { ...PRESETS[0], format: 'color-theory/99' } } as never })).rejects.toThrow(/Unknown format/)
    expect(await payload.findByID({ collection, id: doc.id, overrideAccess: false })).toMatchObject({ name: 'Access check' })
    const exact = { ...PRESETS[0]!, accessibility: 'exact', colors: { primary: '#f5c99b', neutral: '#3b2a26' } }
    expect(await payload.update({ ...options, data: { name: 'Renamed', theme: exact } as never })).toMatchObject({
      name: 'Renamed', theme: { ...exact, name: 'Renamed' },
    })
    expect(await payload.delete(options)).toMatchObject({ id: doc.id })
  })
})

describe('public CSS', () => {
  it('revalidates both stylesheets and sends new CSS after the theme changes', async () => {
    for (const filename of ['theme.css', 'admin.css']) {
      const endpoint = payload.config.endpoints.find((e) => e.path === `/color-theory/${filename}`)!
      const request = (theme: typeof PRESETS[number], etag?: string) => endpoint.handler({
        payload: { findGlobal: async () => ({ activeTheme: { theme }, applyToAdmin: true }) },
        headers: new Headers(etag ? { 'if-none-match': etag } : {}),
      } as never)
      const first = await request(PRESETS[0]!)
      expect(first.status).toBe(200)
      expect(first.headers.get('cache-control')).toBe('no-cache')
      const etag = first.headers.get('etag')!
      expect(etag).toMatch(/^".+"$/)
      const unchanged = await request(PRESETS[0]!, etag)
      expect(unchanged.status).toBe(304)
      expect(unchanged.headers.get('etag')).toBe(etag)
      expect(await unchanged.text()).toBe('')
      const changed = await request(PRESETS[1]!, etag)
      expect(changed.status).toBe(200)
      expect(changed.headers.get('etag')).not.toBe(etag)
      expect(await changed.text()).not.toBe(await first.text())
    }
  })

  it('serves no CSS for a disabled site or an unreadable active theme', async () => {
    const css = (activeTheme: unknown, applyToSite: boolean, target: 'site' | 'admin') => activeThemeCss({
      findGlobal: async () => ({ activeTheme, applyToSite, applyToAdmin: true }),
    } as unknown as Payload, { for: target })
    expect(await css({ theme: PRESETS[0] }, false, 'site')).toBe('')
    for (const activeTheme of ['unresolved-id', { theme: { ...PRESETS[0], colors: { primary: 'orange' } } }]) {
      expect(await css(activeTheme, true, 'site')).toBe('')
      expect(await css(activeTheme, true, 'admin')).toBe('')
    }
  })
})

describe('plugin configuration', () => {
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
})
