# 019 — Tide colours

**Status:** done · **Goal:** G3 · **Affects:** web · **Stories:** none change

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
- **The colours are harsh.** The Cobalt colours from [spec 011](011-design-system.md#the-approved-design) use a very bright blue (`#2438F5`), pure white in light mode and an almost black page in dark mode. Murad finds them too strong for an app he looks at every day, and the dark theme dull.
- **The app icons don't match the app.** The favicon and the phone icons are an older bright blue "Pay" on white, from before the redesign.

## What
- **Every page uses the Tide colours**, in light and dark: sea teal as the main colour, a pale aqua-grey page by day and a deep sea-blue page at night. Light and dark share the same teal, so switching themes still looks like the same app.
- **Only colours change.** Layout, type, sizes, spacing and wording stay as they are.
- **New app icons** in the same teal: "Pay" on the phone and install icons (180, 192 and 512 px), "P" on the browser tab icons (16 and 32 px, `favicon.ico` and an SVG favicon), where "Pay" would be unreadable.
- **The browser's address bar and the installed app's splash screen** take the new page colour.

**Not included:** a choice between several colour sets in the app; changes to layout or fonts; the other colour pairs in the mockup.

## Done when
1. No page shows a colour of the old Cobalt set; `grep -ri 2438f5 apps/web` finds nothing.
2. The browser tests pass, including the accessibility rules that check readable colours on every page in both themes.
3. Every text colour reaches a contrast of at least 4.5:1 on each background it is used on (table in [How](#how)).
4. The browser tab shows the "P" icon; an installed app on a phone shows the "Pay" icon.
5. Murad's [smoke test](../smoke-test.md) passes on production, in light and dark.

## How
- **The mockup stays the source of truth.** The values are the `tide` palette on the mockup's page "Light and dark pairs", chosen by Murad on 2026-12-17. One change: muted text in light mode is `#4D6670` instead of the mockup's `#55707A`, which reaches only 4.29:1 on a selected row.
- **One file holds the colours.** Components use the colour roles (`--pf-*`) and the `brand`, `danger`, `gray` and `dark` colours, never a hex value ([spec 011](011-design-system.md#how)). So the change is the values in `apps/web/src/theme/theme.ts`, plus the loading spinner, `index.html` and `site.webmanifest`, which are read before the theme loads.

  | Role | Light | Dark |
  |---|---|---|
  | Page | `#F4F8F8` | `#0F1F26` |
  | Panel | `#E8F0F1` | `#162B34` |
  | Inner | `#FFFFFF` | `#1F3943` |
  | Text | `#18343A` | `#E6F2F2` |
  | Muted text | `#4D6670` | `#9DB8BD` |
  | Accent | `#1A6E79` | `#7FD3D6` |
  | Selected | `#D6ECEE` | `#1D4A52` |
  | Danger text | `#B04730` | `#FFA38C` |
  | Main panel (both) | `#1F7A86`, white text | `#1F7A86`, white text |

- **Contrast, measured:** text 10.6 to 14.8, muted text 4.65 to 8.06, accent 4.81 to 9.8, danger 4.51 to 8.74, white on the teal panel 5.02, white on the danger button 4.81.
- **Icons** are drawn once as SVG, with the letters turned into shapes so no font is needed. The PNG sizes and `favicon.ico` are rendered from them with the Playwright browser the repo already has; the script that does it is not kept, only the files.
- **Rollback:** revert the pull request; nothing else depends on the colours.

## Tasks
- [x] T1 The Tide values in `theme.ts`, the spinner, `index.html` and `site.webmanifest`.
- [x] T2 The new app icons and the SVG favicon.
- [x] T3 Update [`architecture.md`](../architecture.md), the feature files in `product/` that mention the blue panel and `roadmap.md`; set status to `done`.

## Retro

**Went well**

- One file held almost every colour, as [spec 011](011-design-system.md#how) intended: the switch was the values in `theme.ts` plus three small places outside it.
- The browser tests' contrast rule caught what the plan missed: the quiet buttons on the teal panel used a lighter shade of it, and white text on it reached only 3.58:1.

**Changed on purpose**

- The quiet buttons on the teal panel now use a darker shade of it instead of a lighter one (about 7:1).
- Light muted text is `#4D6670`, a shade darker than the mockup.

**Next time**

- When a palette changes, check the see-through colours too, not only the solid ones.
