# Test audit

## 2026-12-13: pageColors

A new helper turns the theme into plain hex colors for other plugins' standalone pages.

**Gap added:** `test/pageColors.test.ts` (matches the tokens, is six-digit hex even for a three-digit primary, 4.5:1 for text, muted text and accent in adjust mode in every preset).

**Skipped:** exact mode contrast (the host chose those colors), and how a page looks.

## 2026-12-12

- Access tests check all four write permissions with string, object, numeric, boolean, and promise answers, plus thrown errors and rejected promises.
- Parser tests check that objects with a non-callable `toString` in format, harmony scheme, and intensity level produce validation problems. The editor test checks that importing such a JSON file shows a refusal and keeps the current theme.
- Nested validation tests cover unknown keys, malformed values, round trips, and the save hook. The contrast tests verify that grading uses the raw ratio when the display rounds up. The contrast rounding gap is closed.

## 2026-12-12: periodic audit (14 days)

- Promises: The README and decisions call for seven OKLCH harmonies, lighter and darker monochromatic shades, seven presets, and hex themes with primary and neutral required. Sites get light and dark palette tokens. Payload gets its own color scales, with admin styling off by default. One active theme serves the install. CSS revalidates with an ETag. Auto follows the device live, keeps the Payload storage key, and has a server-safe head script. Adjust mode aims for 4.5:1 text and 3:1 fills on their intended surfaces. Exact mode keeps chosen colors, shows warnings, and allows saves. Four brand levels and overrides control five kinds of element. The editor shows a live kit and graded contrast table, suggests fixes, announces results after a pause, and imports and exports hex JSON. The changelog since the last audit only corrects README claims about counts, required colors, monochromatic shades, override coverage, and live use. The code makes collection and settings reads public and gates all writes on the configured access rule. Import and save refuse bad input, failed imports keep the current field, and missing, unreadable, or disabled themes serve no CSS. Blocked storage should leave mode controls usable.
- Covered: OKLCH and hex conversion, WCAG math, and hue-preserving adjustment by `test/core.test.ts: round-trips hex through OKLCH, and reads 3-digit hex`, `gives WCAG contrast: 21 for black on white, about 4.5 for a known AA pair`, and `nudges a brand color until it passes contrast, keeping its hue`; wheel positions and scheme list by `test/core.test.ts: places colors at the right angles on the wheel` (partial angles); preset and generated theme contrast by `test/core.test.ts: every preset passes WCAG AA for text and UI, in light and in dark` and `a theme from any harmony is readable, whatever the base color` (pairs in the report and six hard base colors); light and dark CSS, Auto CSS, and admin scale output by `test/core.test.ts: gives CSS for light, dark and the admin`, `in Auto, uses dark when the device prefers it, unless light was chosen; Auto can be turned off`, `makes a 21-step scale from light to dark, like Payload’s`, and `writes Payload’s admin color scales: base (grays) plus success, warning and error`; brand defaults, levels, overrides, tokens, and contrast by `test/core.test.ts: turns on more kinds of element at each level, Bold by default, and per-group overrides win`, `gives plain tokens where the brand is off and brand ones where it is on`, and `every level, and every override, passes WCAG AA in light and dark for every preset` (default, all on, and all off per level); exact color, adjusted color, and passing suggestions by `test/core.test.ts: uses the chosen colors as they are, so the report shows what falls short`, `suggests a color for each failure that, used, makes that check pass` (checks failures with a suggestion), and `never moves neutral-derived text: body, muted and header text pass even in exact mode` (checks contrast); JSON export, hex normalization, and import refusals by `test/core.test.ts: round-trips a theme through JSON`, `accepts hex with or without #, and normalizes it`, `refuses what it can’t trust, saying why`, and `keeps valid settings and refuses unknown ones, saying why`; save normalization, create refusal, and member access by `test/plugin.test.ts: stores a theme normalized and named like its record`, `refuses a theme that wouldn’t import, saying why`, and `only people with access can save themes or choose one; everyone can read them` (member create and settings update refused, member collection read allowed); active theme, site and admin defaults, public CSS and preset output, and provider registration by `test/plugin.test.ts: serves the site’s tokens, and the admin’s colors only when switched on`, `answers the CSS and preset endpoints`, and `adds the admin provider and leaves other providers alone` (checks registration); device, stored choice, storage refusal, and translations by `test/mode.test.tsx: uses a saved choice, else the device, and keeps the template’s storage key`, `never throws, even with storage blocked`, `Auto follows the device, live`, `a choice sticks, is saved, and ignores the device; Auto clears it`, and `reads a choice saved earlier, and labels can be translated`; server-safe source and built script by `test/mode.test.tsx: is importable outside client code: its module has no "use client"` and `test/mode-script.test.ts: is exported from a source module and a main entry with no "use client"`, `is in built modules with no "use client" (the main entry, /mode/script and what they import)`, `declares the server-safe subpath in package.json exports, with types`, and `gives the same script from source and from the build, for defaults and custom options`; editor kit, warnings, Escape, failing grade, highlight, settings, and polite status by `test/editor.test.tsx: shows the kit in light and dark with no warnings when everything passes, and the WCAG table starts closed`, `marks failing elements with a warning that offers a passing color, and "Use this" applies it without blocking`, `closes the suggestion with Escape`, `table rows show ratio and grade in words, and choosing one highlights that element in the kit`, `the intensity slider and the accessibility switch change the theme`, and `announces the result once the person pauses, politely`.
- Gaps added: Guest reads and write refusals, member edit and delete refusals, admin edit and delete, invalid update refusal with the record kept, and saving exact colors now covered by `test/plugin.test.ts: lets guests read themes and settings, but refuses their writes and member edits and deletes`; public stylesheet revalidation and refresh now covered by `test/plugin.test.ts: revalidates both stylesheets and sends new CSS after the theme changes`; empty CSS gates now covered by `test/plugin.test.ts: serves no CSS for a disabled site or an unreadable active theme`; parser shape, format, and required field refusals now covered by `test/core.test.ts: refuses a non-object, an unknown format, missing required colors and malformed intensity`; split, rectangle, square, and monochromatic behavior now covered by `test/core.test.ts: keeps lightness when rotating hues and changes it for monochromatic shades`; a refused import keeps the field and a valid import can be downloaded by `test/editor.test.tsx: keeps the current theme on a bad import and exports the next valid import`; hex input guards now covered by `test/editor.test.tsx: refuses invalid hex in the editor without replacing the theme`; provider preservation now covered by `test/plugin.test.ts: keeps existing admin providers when it registers its stylesheet provider`; the independent save guard now covered by `test/plugin.test.ts: the save hook refuses an invalid theme even when field validation is bypassed`; blocked storage with a working mode selector now covered by `test/mode.test.tsx: falls back to the device with storage blocked and still applies a choice for this visit`.
- Gaps skipped (and why): Payload, React, jsdom, and Mongo internals and trivial getters are outside this audit. Core JSON and token tests cover repeated preset, import path, and rendering logic. Browser file and clipboard controls still need an integration check. The test count, package metadata, and live trial are documentation claims. Money and child safety have no paths here. Cleanup review: the build test removes its own temp tree in afterAll. The database fixture uses a private replica set and stops it in afterAll, but a failed Payload destroy skips Mongo stop. A downloaded Mongo binary can remain in the cache. The jsdom suites unmount after each test. The mode suite clears the whole isolated storage on setup and leaves matchMedia and the last mode attribute until the environment ends. The old blocked-storage test restores its stub only after its assertion. The new storage test restores the original descriptor in finally. No dependencies, dist output, or test runtime leftovers were present to inspect in this checkout. Vitest was unavailable.
- Bigger gaps for the lead: `src/core/theme.ts` rounds contrast before grading, so a ratio just under 4.5:1 can be marked as passing; grade the raw ratio. Check all promised surface pairs independently of the report, mixed overrides, and real browser layout, keyboard use and axe. Check actual Next.js server imports and installed integrations with Payload, Nested Docs Browser and Polyglot. Source review also raised findings that went to the maintainer privately; they are not listed here.

## 2026-11-22: colorModeScript in the built package (0.1.1)

- Promises: `colorModeScript` can be called from server code: no "use client" in its source, its main entry, `/mode/script` or what they import, a typed server-safe subpath in `exports`, and the same script from source and build.
- Covered: `test/mode-script.test.ts`.
- Gaps skipped (and why): the docs-only CI gate and the 0.1.1 version bump have no behaviour to test.

## 2026-11-10: brand intensity, exact colors, UI kit

37 tests: core 20, plugin 6, mode 5, editor 6 (`test/editor.test.tsx`, jsdom, Payload's `useField` replaced with React state).

| Promise | Covered by |
| --- | --- |
| Levels turn on the right kinds of element; Bold by default; overrides win | core: brand intensity |
| Brand-off groups get plain tokens, brand-on groups brand ones | core: brand intensity |
| **Every level and every override passes WCAG AA, light and dark, for every preset** | core: 7 presets × 4 levels × 3 override sets |
| Exact mode keeps chosen colors and reports failures; adjust mode fixes the same theme | core: exact colors |
| Each suggestion, applied, makes its check pass, keeping the hue | core: exact colors |
| Neutral-derived text (body, muted, header) passes even in exact mode | core: exact colors |
| New settings are validated with reasons; old themes still read | core: reading intensity |
| Kit in light and dark; no warnings when all pass; table closed by default | editor |
| Warning opens a suggestion; "Use this" applies it, keeps exact mode, and the check passes; Escape closes | editor |
| Table rows grade in words; choosing a row highlights the element in both modes | editor |
| Slider, overrides and the switch change the saved theme | editor |
| Polite announcement after a pause, not on every change | editor |

Gaps skipped: the kit's look and the warning popover's placement need a browser. They'll be checked when the site is wired to the plugin, and are noted in the README until then.

## 2026-11-10: plugin, editor and light/dark mode

24 tests: `test/core.test.ts` (13), `test/plugin.test.ts` (6), `test/mode.test.tsx` (5).

| Promise | Covered by |
| --- | --- |
| Harmonies rotate hues correctly for all 7 schemes | core: harmony tests |
| OKLCH and hex round-trips, contrast math | core: color tests |
| Every preset and generated theme passes every contrast pair, light and dark (page, cards, badges, buttons, focus) | core: `contrastReport` over all presets and over harmonies from hard base colors |
| Import says what's wrong; export re-imports unchanged | core: parse/export tests |
| Admin variables are Payload's names and scales | core: `payloadAdminVariables` test |
| Auto block in the CSS for devices that prefer dark | core: `themeCss` test |
| Saved themes are normalized; bad themes are refused with a reason | plugin: saved themes |
| **Only people with access save or choose themes** (refusal tested); everyone reads | plugin: access test |
| Admin CSS only when switched on; site CSS when a theme is in use | plugin: theme in use |
| Endpoints answer; the admin provider is added without dropping others | plugin |
| No-flash script: saved choice, else device; never throws with storage blocked | mode |
| Auto follows the device live; a choice is saved, sticks, and Auto clears it; labels translate | mode |

Gaps added this pass: badge contrast pairs (found in the browser trial), mode tests.

Gaps skipped, and why:
- The ETag/304 path: about five lines of plain header logic, checked by hand in the browser trial. Add a test if it grows.
- The editor UI (`ThemeEditor`): it's built from the core functions tested above. The browser trial covered it (presets, harmony, import errors, save, axe). Rendering tests would mostly test Payload's field hooks.
- Data loss and money: none. Themes are colors and can be exported.

## 2026-11-09: first audit (starter kit)

- Promises: none yet.
