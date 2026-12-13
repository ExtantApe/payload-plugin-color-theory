# payload-plugin-color-theory

Color Theory for Payload: build site and admin themes from color harmonies (complementary, triadic, tetradic and more), with contrast checked in light and dark, an Auto, Light and Dark switch, and JSON import and export with hex values.

**Status:** early, 0.x. 78 tests. Tried on a local copy of a real site in Chromium, light and dark:

- the editor works: presets, harmonies, import, export and save;
- the admin takes on a saved theme's colors;
- axe finds no contrast problems in anything this plugin draws.

On a local copy of a real site (Chromium, light and dark, desktop and phone), the light/dark switch, Bold brand intensity, the header and its menus passed axe on eight pages. The editor's UI kit and the exact-colors warnings have only been tested in jsdom so far.

## What it does

- **Harmonies.** From one base color: monochromatic, analogous, complementary, split complementary, triadic, tetradic (rectangle) and square. Monochromatic gives lighter and darker versions. The others rotate the hue in OKLCH, a perceptual color space, so the results look equally light and belong together.
- **Themes from a few colors.** A theme is a name and a handful of hex colors: primary and a neutral (the color grays lean toward), and optionally secondary, accent, success, warning and error.
- **Tokens for the site.** `--palette-*` variables for light and dark: surfaces, text, borders, and for each role a fill, the text on it, a readable text shade and a soft background.
- **Payload's admin, too.** It gets its own `--color-base-*`, success, warning and error scales, the variables Payload is themed with, so the admin's own dark mode keeps working. Off until you turn it on.
- **Readable by construction.** By default, site colors aim for 4.5:1 contrast for text on the page, cards, sunken areas and soft badge backgrounds. Fills aim for 3:1 against the page. The editor shows the ratio for each pair it checks.
- **Light, dark and Auto.** The CSS follows `data-theme="light|dark"` on `<html>`. With no choice saved, it follows the device. `@extantape/payload-plugin-color-theory/mode` has the pieces a site needs:
  - `colorModeScript()`: an inline script for `<head>` that sets the mode before the page draws when local storage is available. Import it from the main entry or `@extantape/payload-plugin-color-theory/mode/script`, neither of which is a client module, so a server layout can call it. The `/mode` entry is a client module and also re-exports it, but a server component can't call it from there;
  - `ColorModeProvider` and `useColorMode()`: in Auto, these follow the device live;
  - `ColorModeSelector`: an Auto / Light / Dark select you can label in any language.

  The choice is stored under `payload-theme`, the key Payload's website template uses, so choices people already made carry over.
- **Brand intensity.** One setting for how much of the site carries the brand colors: Off, Subtle, Balanced or Bold (the default). Each level turns on more kinds of element: Subtle colors button fills; Balanced adds the header and badge colors; Bold adds the thin bands on cards and the washes behind page intros. Any kind can be set to always on or always off. The site reads them as tokens (`--palette-button`, `--palette-header`, `--palette-header-rule`, `--palette-badge-*`, `--palette-band`, `--palette-wash`), so it needs no settings code. Every level passes WCAG AA with every preset (tested).
- **Adjust, or keep my exact colors.** By default colors are adjusted for accessibility. Switch a theme to "Use my exact colors" to keep your chosen colors in the site's role fills and text shades. Neutral-derived colors can still be adjusted. The editor marks failing checks and offers a passing color when it finds one. Saving still works.
- **A live UI kit in the editor.** A header, buttons, links, a card with its band, badges, a form field and an alert, in light and dark side by side, updated as you change colors. A red mark flags a failed check on a preview element. Open it for the failed ratio and, when available, "Better for accessibility: #xxxxxx" and a "Use this" button. Under the kit, a live WCAG table (closed by default) gives each checked pair's ratio, graded AAA, AA, "AA, close" or Fails in color and in words. Choosing a row points at its preview element when one is linked. The result is announced politely once you pause.
- **Import and export.** Themes are plain JSON with hex values (`format: "color-theory/1"`). Import reports validation errors. The admin refuses to save a theme that wouldn't import.
- **Presets:** Field Guide, Terracotta, Rainforest, Reef, Desert bloom, Night market, High contrast. Each passes contrast in light and dark.

```json
{
  "format": "color-theory/1",
  "name": "Field Guide",
  "colors": { "primary": "#cf8137", "secondary": "#e48185", "accent": "#5a8f6b", "neutral": "#3b2a26" },
  "radius": { "md": 8, "lg": 14 }
}
```

## On its own, and with others

**On its own.** Color Theory adds its own collection, global and CSS endpoints, and your site links the CSS. It doesn't use any other plugin.

**Needs.** Payload `^3.80.0`, `@payloadcms/ui` `^3.80.0` and React `^19.0.0` as peer dependencies. No other EXTANT APE plugin is required.

**Works with:**

- **Nested Docs Browser** (`@extantape/payload-plugin-nested-docs-browser`): the browser's `--ndb-*` variables fall back to the `--palette-*` tokens Color Theory writes, so it picks up the site's theme with nothing to set. Neither imports the other. Only the token names are shared.
- **Polyglot** (`@extantape/payload-plugin-polyglot`): the language picker and the translation notice fall back to the same `--palette-*` tokens.
- **Standalone pages of other plugins** (a closed-site page, a sign-in or confirmation page): these carry their own styles and never load your stylesheet, so they can't read `--palette-*`. `pageColors(theme)` from `@extantape/payload-plugin-color-theory/core` returns the theme's background, text, muted text and accent as plain hex values for light and dark, and you pass them as that plugin's page theme (for example `renderPage(content, pageColors(theme))` in Maintenance). The accent is the readable shade of the primary color (in "use my exact colors" mode it is the chosen color as it is, so check its contrast yourself). Each plugin keeps its own colors when you pass nothing.
- **Admin screens of other plugins:** with `applyToAdmin` on, any plugin whose admin screens use Payload's `--theme-*` colors follows your palette there too. Each plugin's README says whether it does.

**Family.** Color Theory is in the Theme family, with Stock Images, which is named but not built yet. The families are a working draft that may change.

## Install

```bash
npm install @extantape/payload-plugin-color-theory
```

```ts
import { colorTheory } from '@extantape/payload-plugin-color-theory'

// Add this to the plugins array in your existing payload.config.ts.
// This access check assumes your users have a role field.
colorTheory({
  access: ({ req }) => (req.user as { role?: string } | null)?.role === 'admin', // who may save and choose themes; required
  adminGroup: 'Design',
})
```

`access` must answer exactly `true` to allow a write. Anything else, including a Payload where query such as "only rows you own", counts as no, and so does a thrown error.

This adds:

- a **Color themes** collection with the editor;
- a **Color theory** global, which picks the theme in use and whether it applies to the site, the admin or both;
- three endpoints: `/api/color-theory/theme.css`, `/api/color-theory/admin.css` and `/api/color-theory/presets`.

The CSS is sent with an ETag and `no-cache`. A change shows on the next page load. A request with a matching ETag gets a 304. Everyone may read themes, because they're only colors.

On the site, link the CSS and add the mode script:

```tsx
import { colorModeScript } from '@extantape/payload-plugin-color-theory' // server-safe
import { ColorModeProvider, ColorModeSelector } from '@extantape/payload-plugin-color-theory/mode' // client
import type { ReactNode } from 'react'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorModeScript() }} />
        <link rel="stylesheet" href="/api/color-theory/theme.css" />
      </head>
      <body>
        <ColorModeProvider>
          <ColorModeSelector />
          {children}
        </ColorModeProvider>
      </body>
    </html>
  )
}
```

Or render the CSS on the server with `await activeThemeCss(payload)`. The selector has the classes `ct-mode`, `ct-mode__label` and `ct-mode__select`, plus `data-mode` and `data-resolved` for styling.

## Limits

- Payload's own admin uses gray step 500 on step 100 for a few small labels, such as the locale switcher. That pair is under 4.5:1 with Payload's default grays as well, and this plugin doesn't change which steps Payload uses.
- One theme is in use at a time, across the whole install. Per-site themes for multi-tenant setups aren't built.
- Contrast adjustments change lightness without rotating the hue. Conversion to hex can also reduce chroma, and the contrast routine can fall back to black or white.

## Commands

```bash
npm test          # Vitest
npm run typecheck
npm run build
```

## License

MIT. See `LICENSE`.
