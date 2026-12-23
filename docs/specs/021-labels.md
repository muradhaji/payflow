# 021 — Labels

**Status:** done · **Goal:** G3 · **Affects:** libs, api, web · **Stories:** adds [US-LABEL-01](../product/labels.md#us-label-01-manage-my-labels), [US-LABEL-02](../product/labels.md#us-label-02-label-an-installment), [US-LABEL-03](../product/labels.md#us-label-03-filter-payments-by-label) and [US-LABEL-04](../product/labels.md#us-label-04-see-what-is-left-per-label) in [labels](../product/labels.md); changes [US-DASH-01](../product/dashboard.md#us-dash-01-see-my-totals), [US-INST-01](../product/installments.md#us-inst-01-add-an-installment), [US-INST-03](../product/installments.md#us-inst-03-see-one-installment), [US-INST-04](../product/installments.md#us-inst-04-edit-an-installment) and [US-AUTH-05](../product/auth.md#us-auth-05-delete-my-account)

<!-- Link every spec, story and finding you mention; see "Links" in docs/README.md. -->

## Why
Installments can't be grouped. Someone with purchases for the home, for work and for others sees one list, and can't tell how much is left for each.

## What
- **Labels belong to the account.** A label has a name and one color. An installment has none, one or several.
- **A Labels page** (`/labels`): the labels with their color and how many installments use each, and a form to add, rename, recolor or delete one. It opens from the account menu and from the **Manage labels** links.
- **Colors in the form:** 8 predefined ones and a **Random** button. At first only the 8 show. The first click adds a random color **before** them, selected and marked with a small icon. Every further click replaces it, so there are never more than 9. Choosing one of the 8 keeps the random one until the form is saved or cancelled. A label saved with a random color shows it first when edited.
- **A label input** on the add form, the edit form and the details page: search, tick, remove. A name that does not exist yet can be created there and is selected at once, with a **random color**.
- **Deleting a label** asks first and says how many installments use it. The installments keep everything else.
- **Payments page:** labels on each installment, and a filter by one or more labels, where an installment shows if it has **any** of them, plus **No label**. The filter stays when the tab or month changes.
- **Dashboard:** labels on the installments, and a **By label** block with what is left to pay, how many installments and how much of it is paid. An installment with two labels counts under both. A click opens the unpaid payments with that label.
- **An account without labels** sees no filter and no **By label** block, so nothing changes for people who don't use them.

**Not included:** choosing any color freely; labels on single payments; labels on the dashboard's **Due now** rows; sorting or merging labels; sharing them between accounts.

## Done when
1. A label can be created, renamed, recolored and deleted, and shows the same on a second device after a reload (API and browser tests).
2. "Home" and " home " can't both exist in one account, also when both requests arrive together; the second one answers `400 LABEL_EXISTS`. Another account can have its own "Home" (API tests).
3. Nobody can read, change, delete or use another account's label (API tests).
4. Deleting a label removes it from every installment and changes nothing else in them. Deleting the account deletes its labels (API tests).
5. An installment saved before this spec reads as having no labels, with no database migration. An update without `labels` keeps the stored ones (API tests).
6. An edit form opened before one of the installment's labels was deleted answers `409 INSTALLMENT_CHANGED` when saved (API test).
7. The form shows 8 colors; after **Random** 9, the random one first and selected; after another click still 9, with a new color (browser test).
8. A label created in the label input gets a random color, not one of the 8, and is on the installment after saving (browser test).
9. Label text has a contrast of at least 4.5:1 on its background in both themes, for the 8 colors and for 1,000 random ones (library test).
10. The filter survives a reload, the Back button and a change of tab or month, and changing it empties the selection, so hidden payments are never marked (browser test).
11. Every page passes the accessibility checks in both themes with labels on it, `/labels` included (browser test).
12. Works at 360, 768 and 1280 px in both languages and themes, also with a name of 30 characters (manual check).
13. The [smoke test](../smoke-test.md) passes on production.

## How
- **Design:** the [mockup](https://claude.ai/artifact/Jo6YdvdbT2vU5KAaRj6P7p#page-labels), page "Labels"; read the current version before building. The frames are in light only; the same file has the dark label colors.

### Data
- **`Label`:** `user`, `name`, `nameKey`, `color`, with a unique index on `user` and `nameKey`.

  ```json
  { "name": "Home", "nameKey": "home", "color": "#3A9A55" }
  ```

- **`nameKey` is the trimmed name in lowercase**, with İ, I, ı and i as one letter, because lowercase alone keeps "İş" and "iş" apart. The server sets it and never sends it. Only the database can stop two equal names that arrive at the same moment, as with usernames.
- **`color` is always a code** (`#RRGGBB`, uppercase; Murad, 2026-12-23), also for the 8. When it is one of the 8 codes, the app shows the approved colors for it; otherwise it calculates them. Changing how green looks later changes the app, not the saved labels.
- **`labels` on the installment:** a list of label ids, empty by default. Mongoose fills the default when it reads an older installment, so production needs no migration.
- **Names have 1 to 30 characters** after trimming.

### API

| Route | Does | Errors besides `401` |
|---|---|---|
| `GET /api/labels` | The account's labels, oldest first | |
| `POST /api/labels` | Creates one from `{ name, color }` | `400` invalid, `400 LABEL_EXISTS` |
| `PUT /api/labels/:id` | Replaces name and color | the same, `404 LABEL_NOT_FOUND` |
| `DELETE /api/labels/:id` | Removes it from the installments, then deletes it | `404 LABEL_NOT_FOUND` |

- **No route of its own for an installment's labels** (Murad, 2026-12-23): `POST` and `PUT /api/installments` take an optional `labels`. Every id must be a label of the account, otherwise `400 LABEL_NOT_FOUND`; an id sent twice is stored once.
- **Left out means unchanged** on `PUT`. The old web app does not send `labels`, so a tab that was open during the release can't erase them. An empty list removes all.
- **Deleting a label** first takes it out of the installments and increases their version (`__v`), so an older edit form can't bring it back ([payment state](../architecture.md#payment-state-spec-005)). There is no transaction: if the second step fails, the label still exists and deleting it again finishes the work. The web app ignores ids it does not know.
- **How many installments use a label** is counted in the web app, which has all of them loaded.

### Shared library
- `label.ts`: `labelSchema`, used by the API and the form. `labels` in `installmentSchema`: without it, the form's resolver would drop the field before sending.
- `labelColor.ts`: the 8 codes, `randomLabelColor()` and the calculation of background, text and dot from one code for light and dark, taken over from the mockup. It is here because the web app has no unit tests.
- **Random** means any hue, with saturation and lightness kept in a middle range, so it is never near white, black or grey. It never returns one of the 8.
- **Calculated colors:** the background is the color mixed mostly with white (dark theme: with a dark tone); the text is the same color, darkened (dark theme: lightened) until it is readable.

### Web
- **Labels** come from the API client ([spec 008](008-api-client.md)) under a new `Label` tag; no new Redux slice. Deleting a label also reloads the installments. Creating one must not: the edit form shows a skeleton while its installment reloads, and what was typed would be lost.
- **The colors of a chip** come from the shared library for both kinds, the approved ones for the 8 and calculated ones for others. One `LabelChip` component shows every label. (Changed in T1: the 8 were planned as roles in `theme.ts`, but then the contrast test could not reach them and a chip would have two ways to get its colors.)
- **The random color** lives in the label form only: one value, replaced by each click. That is what keeps the maximum at 9.
- **The label input** creates the label at once with `randomLabelColor()`, then selects it. It stays when the installment form is cancelled: it is a label of the account, not of the form. Enter in the input must not submit the installment form.
- **Details page:** each change sends the whole installment with its `version` through today's `PUT`. The label controls are disabled until the save is done **and** the new version is loaded; otherwise a quick second click would answer `409`.
- **The filter is in the address** (`?labels=<id>,none`), like the month. `useMonthParam` and the tab links drop other values today and have to keep it. Unknown ids are ignored. The list's `key` includes the filter, which empties the selection as it does for tabs and months ([013, decision 2](013-payments-page.md#how)).
- **Filtered to nothing** has its own empty text; "All caught up" would be wrong.

### Texts
English from the mockup, Azerbaijani proposed by Claude and accepted with the spec (Murad, 2026-12-23):

| Where | English | Azerbaijani |
|---|---|---|
| Page, menu, field, filter | Labels | Etiketlər |
| Page text | Group your installments, for example Home or Work. One installment can have several labels, or none. | Taksitlərinizi qruplaşdırın, məsələn: Ev və ya İş. Bir taksitin bir neçə etiketi ola bilər və ya heç biri olmaya bilər. |
| List | Your labels / 4 labels | Etiketləriniz / 4 etiket |
| List | Used by 3 installments / Not used yet | 3 taksitdə istifadə olunur / Hələ istifadə olunmur |
| No labels | No labels yet. Create one to group your installments. | Hələ etiket yoxdur. Taksitləri qruplaşdırmaq üçün birini yaradın. |
| Form | New label / Edit label | Yeni etiket / Etiketi redaktə et |
| Form | Name / For example Home | Ad / Məsələn, Ev |
| Form | Colour / Random / Preview | Rəng / Təsadüfi / Görünüş |
| Form buttons | Create label / Save changes / Cancel | Etiket yarat / Yadda saxla / Ləğv et |
| Color names (screen readers) | Green, Blue, Violet, Pink, Red, Orange, Amber, Slate / Random colour | Yaşıl, Mavi, Bənövşəyi, Çəhrayı, Qırmızı, Narıncı, Kəhrəba, Boz-mavi / Təsadüfi rəng |
| Errors | Enter a name. / Use at most 30 characters. / A label with this name already exists. | Ad daxil edin. / Ən çox 30 simvol istifadə edin. / Bu adda etiket artıq var. |
| Delete dialog | Delete label Home? | Etiket silinsin: Home? |
| Delete dialog | It is used by 3 installments. They keep everything else, only this label is removed from them. / No installment uses it. | 3 taksitdə istifadə olunur. Taksitlər olduğu kimi qalır, onlardan yalnız bu etiket silinir. / Heç bir taksitdə istifadə olunmur. |
| Messages | Label created. / Label saved. / Label deleted. | Etiket yaradıldı. / Etiket yadda saxlanıldı. / Etiket silindi. |
| Messages | The label could not be saved. / The label could not be deleted. | Etiketi yadda saxlamaq mümkün olmadı. / Etiketi silmək mümkün olmadı. |
| Errors (added in T4) | This label no longer exists. Reload the page and try again. / The labels could not be loaded. | Bu etiket artıq mövcud deyil. Səhifəni yeniləyib yenidən cəhd edin. / Etiketləri yükləmək mümkün olmadı. |
| Label input | optional / Add label / Done | istəyə bağlı / Etiket əlavə et / Hazırdır |
| Label input | Find or create a label / Create label “Travel” | Etiket axtar və ya yarat / Etiket yarat: “Travel” |
| Label input | No labels yet. Type a name to create one. | Hələ etiket yoxdur. Yaratmaq üçün ad yazın. |
| Details | No labels yet. | Hələ etiket yoxdur. |
| Chip button (screen readers) | Remove label Home | Etiketi çıxar: Home |
| Filter | No label / Clear / Manage labels | Etiketsiz / Təmizlə / Etiketləri idarə et |
| Filtered to nothing | No matching installments. No installment in this list has the selected labels. | Uyğun taksit yoxdur. Bu siyahıda seçilmiş etiketləri olan taksit yoxdur. |
| Dashboard | By label | Etiketlər üzrə |
| Dashboard | Left to pay. An installment with more than one label counts under each of them. | Qalan məbləğ. Bir neçə etiketi olan taksit onların hər birində sayılır. |
| Dashboard | 3 installments, 40% paid | 3 taksit, 40% ödənilib |

### Release
- **Rollout:** the API first (T1–T3); the old web app ignores the new field. Then the web app, one pull request per task. The Labels page goes live before the label input, so a created label can always be managed.
- **Rollback:** promote the previous Vercel deployment and revert the web merges. The API can stay. If it is reverted too, saved labels stay in the database unused, and an account deleted meanwhile leaves its labels behind.

## Tasks
- [x] T1 Library: `labelSchema`, optional `labels` in `installmentSchema`, error codes; the 8 codes, `randomLabelColor()` and the color calculation. Tests first.
- [x] T2 API: the `Label` model with its unique index, the four routes, duplicate names in the error handler, labels deleted with the account; Swagger. Tests first; they wait for the index (`Label.init()`) before the duplicate test.
- [x] T3 API: `labels` on the installment: create, update, the owner check, removal when a label is deleted, with the version; Swagger. Tests first.
- [x] T4 Web: labels in the API client, the color roles, `LabelChip`, the Labels page with its form and delete dialog, the account menu item, all texts. Browser tests, accessibility included.
- [x] T5 Web: the label input on the add and edit forms. Browser tests.
- [x] T6 Web: the labels section on the details page, disabled while saving. Browser test with two quick changes.
- [x] T7 Web: labels and the filter on the Payments page, the filter in the address. Browser tests.
- [x] T8 Web: labels and **By label** on the dashboard. Browser test.
- [x] T9 Add `product/labels.md` and update the other feature files in `product/`, [`architecture.md`](../architecture.md) (API table, entities) and `roadmap.md`; add a label to the smoke test and run it; set status to `done`.

## Retro

**Went well**

- The rules both apps need (names, colors, random colors) went into the library first, so the API and the web app never disagreed about them.
- The API was live before any page used it, so each web task could be released on its own.

**Changed on purpose**

- The tones of the 8 predefined colors are in the shared library, not in `theme.ts`, next to the calculation for the random ones.
- İ, I, ı and i count as the same letter when names are compared.

**Next time**

- A browser test that presses Tab should start from the control right before the target. An older test started from the title; after the label input came between them, it passed only while the labels were still loading, and it failed in CI.
