# UI checklist for Workout With Me

Every change has to pass this list before it goes live. Re-read it before each push.
Check at 360, 390 and 412 px wide, in portrait and landscape, on the live site, not only in tests.

## Lists and expandable items
- [ ] Only one item open at a time in any group of expandable items (vitamins, diet styles, Learn topics, profile cards, FAQ). Opening one closes the others next to it.
- [ ] Tapping an open item closes it.
- [ ] The opened item stays on screen when the one above it collapses (scrolls into view).
- [ ] Expanded or collapsed state is announced to screen readers (native `<details>`/`<summary>`, or `aria-expanded` kept in step).

## Layout and look
- [ ] One clear main action per screen or card (one filled button, the rest plain).
- [ ] Same spacing, type sizes, colours, icons and button styles everywhere. Use the CSS variables, never new hex colours.
- [ ] No horizontal scroll and no layout jump at 360, 390 and 412 px or in landscape.
- [ ] Long text wraps or ends with an ellipsis. Nothing spills out of its box.
- [ ] Safe areas respected (notch, home bar). The bottom tab bar and sticky bars never cover content or buttons.
- [ ] Images have a fixed box (no jump when they load), lazy loading and alt text (empty alt when purely decorative).

## Touch and feedback
- [ ] Every tappable thing is at least 44 × 44 px.
- [ ] Visible focus ring for keyboard users and a pressed state for touch.
- [ ] Buttons that start work are disabled while it runs. No double saves or double adds.
- [ ] Every save, add or delete gives feedback (toast or visible change).

## States
- [ ] Every list and screen has a loading, empty, error and offline state with a clear next step.
- [ ] Destructive actions (reset, clear, delete) ask first and offer Undo afterwards.

## Forms
- [ ] Correct keyboard: numbers open the number pad (`inputmode="decimal"` or `numeric`), email opens the email keyboard.
- [ ] Inline validation message next to the field, in plain words, never only a toast.
- [ ] The on-screen keyboard never covers the field being typed in.
- [ ] Units can be switched (kg/lb, cm/ft-in) and are shown the same way everywhere.

## Dialogs and navigation
- [ ] Sheets and dialogs close with the Android back button, Esc, the close button and a tap outside.
- [ ] Back returns to the previous tab or screen, not out of the app.
- [ ] Scroll position is kept when returning to a list.
- [ ] State survives a reload (tab, profile, logs, open diet style).

## Accessibility
- [ ] Text contrast meets WCAG AA (4.5:1 for body text, 3:1 for large text and icons).
- [ ] Works with text enlarged to 200% without cut-off text.
- [ ] Reduced motion respected (no smooth scrolling or animations when the phone asks for less motion).
- [ ] Every control has a name a screen reader can read.

## Numbers, dates, data
- [ ] Numbers rounded sensibly and formatted the same way (kcal, g, ml or litres).
- [ ] Dates and times in the phone's own time zone and format.
- [ ] No personal data in any public file. Grep for personal details before every push.
- [ ] Every study or guideline link was checked before it was added.

## Ready for the phone app (see PORTABILITY.md)
- [ ] New maths, parsing, scoring or guardrail logic goes in `core/` as pure functions with tests, then `node tools/inline-core.mjs`.
- [ ] Browser features (storage, camera, models, speech, files, notifications) are reached through an adapter, not called from UI code.
- [ ] Stored data: SI units, ISO dates, ids not positions, a version and a migration when the shape changes.
- [ ] Logic stays out of render code and HTML attributes. New text goes in a string table.
