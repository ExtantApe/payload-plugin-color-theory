# Changelog

## Unreleased

- **New `pageColors(theme)`.** Returns the theme's background, text, muted text and accent as plain hex values, for light and dark, so a host can pass them to another plugin's standalone page (closed-site, sign-in and confirmation pages cannot read `--palette-*`). Nothing existing changes. Tested: three new tests check the values match the site tokens in every preset, are six-digit hex (a three-digit or capitalised chosen color is rewritten), and keep text, muted text and the accent at 4.5:1 on the background when colors are adjusted. Not tested: the values on a real page; in `exact` mode the accent is the chosen color as it is, so it can be below 4.5:1.

## 0.2.0 (2026-12-12)

**Host action: give `access`.** Setup now refuses a missing `access` function, so a host that left it out must add one.

- Setup refuses a missing access function. Only an answer of exactly `true` allows a theme or settings write. Errors from the access function deny the write.
- Nested theme fields are checked and rebuilt from known keys. Odd input such as an object in place of a format, harmony scheme, or intensity level is reported as invalid without throwing.
- Contrast is graded on the raw ratio. Rounding is only used for display.

- README: corrected the test count, which theme colors are required, what the monochromatic harmony does, what the intensity test covers, and removed the line saying no live site used it. Tested: each claim was read against the source and the changelog. Not-tested: nothing was run locally.

## 0.1.1 (2026-11-15)

- `colorModeScript()` can be called from a server component (a root layout). It is exported from the main entry and from `@extantape/payload-plugin-color-theory/mode/script`, neither of which is a client module. The published 0.1.0 only had it in `/mode`, a `'use client'` module, so a server layout failed with "Attempted to call colorModeScript() from the server". The `/mode` entry still re-exports it for client code.
- A test now builds the package and checks the built `colorModeScript` modules have no `'use client'` line and give the same script as the source, for the defaults and a custom `storageKey` and `attribute`.
- Tested: the full suite, typecheck and leak check pass; the built output of the main entry and `mode/script` has no `'use client'`; the script text is the same from source and build.
- Not tested: a real Next.js server layout importing the built package (the failure was seen on a live site, not reproduced here).
