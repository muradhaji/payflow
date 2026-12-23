# Labels (`US-LABEL`)

A **label** groups installments, for example "Home" or "Work". It has a name and a color and belongs to the account. An installment can have none, one or several. *(Added in [spec 021](../specs/021-labels.md).)*

## US-LABEL-01 Manage my labels
As a user, I can add, rename, recolor and delete labels on the **Labels** page, which opens from the account menu and from **Manage labels** on the dashboard and in the label list of the forms.
- The page lists my labels, oldest first, with how many installments use each.
- A new label starts with the first of the 8 predefined colors that no label has yet.
- **Random** adds one random color before the 8 and selects it. Clicking again replaces it, so there are never more than 9. It stays while the form is open, also when I choose another color. A label saved with a random color shows it first when I edit it.
- A preview shows the label as it will look.
- I can't save an empty name, or one another label has. The form says so while I type.
- **Delete** asks first and says how many installments use the label. They keep everything else.

## US-LABEL-02 Label an installment
As a user, I can choose an installment's labels when I add or edit it, and on its details.
- **Add label** opens a list to search and tick. Typing a name that does not exist offers to create it.
- A label created there is selected at once and gets a random color. It is saved right away, so it stays also when I cancel the form.
- In the forms the choice is saved with **Save**; on the details page every change is saved at once.

## US-LABEL-03 Filter payments by label
As a user, I can show only the installments with certain labels on every tab of **Payments**.
- I can choose several. An installment shows if it has **any** of them. **No label** shows those without one.
- The filter is part of the address. It stays when I change the tab or the month, after a reload and with the Back button.
- Changing it clears the selected payments, so I never mark a payment I don't see.
- The filter lists only labels that an installment uses. When there are none, it is not shown.

## US-LABEL-04 See what is left per label
As a user, I can see on the dashboard, under **By label**, how much is left to pay for each label, how many installments have it and how much of them is paid.
- An installment with several labels counts under each of them, so the amounts can add up to more than **Left to pay**.
- Installments without a label are under **No label**.
- A click opens the unpaid payments with that label.
- Without a label in use, the block is not shown.

## Rules
| Field | Rule |
|---|---|
| Name | 1–30 characters, counted and saved without the spaces around it. Unique in the account, whatever the case; İ, I, ı and i count as the same letter |
| Color | One of the 8 predefined colors or a random one |

- The text on a label is readable in the light and the dark theme, whatever its color.
- If a label is deleted while an installment with it is open in the edit form, saving shows "This installment was changed elsewhere. Reload the page and try again."

## Screens
| Screen | Route | Title shown in the app |
|---|---|---|
| Labels | `/labels` | "Labels" |

- On larger screens the form is beside the list. On phones it opens above it with **New label** or **Edit**.
- Labels also show on the cards of **Payments**.
