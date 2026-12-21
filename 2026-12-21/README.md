### **Daily Frontend Challenge: [CSS] Every Card Different, Every Row Aligned: Subgrid for Pricing Cards**

> **Focus:** `grid-template-rows: subgrid` so nested card parts share row tracks with their siblings · **Time box:** ~35 min
> **Format:** HTML/CSS only · **Stack:** plain HTML + CSS (no JavaScript, no framework), Chromium 117+ / Firefox 71+ / Safari 16+

#### **Overview**
A pricing page has three plan cards with different amounts of text. Each card is a flex column, so titles, prices and buttons sit at different heights from card to card. Teams usually "fix" this with fixed heights or JavaScript measuring. Subgrid lets each card's children participate in the *parent* grid's rows, so the same part of every card lines up automatically.

---

### **What You'll Learn**

**Core concept:** a grid item can become a grid itself that *inherits* its parent's tracks (`subgrid`), so content in sibling components aligns across component boundaries.

**By the end you should be able to:**
- Explain why flexbox/nested grids inside each card cannot align content across cards.
- Make a card span N parent rows with `grid-row: span N` and adopt them with `grid-template-rows: subgrid`.
- Predict how the row heights are chosen (tallest content in each row wins) and how `gap`/`row-gap` is inherited or overridden.
- Provide a sensible fallback for browsers without subgrid using `@supports`.

**Skills practised:** CSS grid · subgrid · `grid-row: span` · `@supports` · intrinsic sizing

**Prerequisites:** CSS grid basics (`grid-template-columns`, `gap`, `auto-fit`).

**Where this shows up in practice:** pricing tables, product cards, feature comparison grids, dashboards with titled panels. Equivalent: fixed-height hacks, `display: contents`, or JS equal-height libraries.

**Self-check (answer after solving):**
1. Why does `align-items: stretch` on the outer grid make the cards equally tall but not align their internals?
2. What happens to the card's own `row-gap` once it uses `subgrid`, and how do you override it?
3. What would break if the card used `grid-row: span 4` but had five children?

---

### **Starter**
Project: `subgrid-pricing/` (two static files, no build). Open `subgrid-pricing/index.html` in a browser, or run `cd subgrid-pricing && npx serve .`.

Each card has this structure: `h2.plan__title`, `p.plan__blurb`, `p.plan__price`, `ul.plan__features`, `a.plan__cta`. The cards are `li.plan` inside `ul.plans`. Currently `.plan` is a flex column, so rows don't line up. Edit only `styles.css` (don't change the HTML structure or add wrappers).

---

### **Detailed Requirements**
- Make `.plans` define the rows: each `.plan` must span **5** rows of the outer grid and use `grid-template-rows: subgrid`.
- Across all cards, the titles share a row, the blurbs share a row, the prices share a row, the feature lists share a row and the CTA buttons share a row, so every CTA's top edge is at the same y position.
- No fixed heights, no `min-height` tricks, no JavaScript, no extra HTML.
- Spacing between the parts inside a card stays `0.75rem`, while the gap between cards stays `1.5rem` (row and column).
- Wrap the subgrid rules in `@supports (grid-template-rows: subgrid)` and keep the current flex layout as the fallback.

### **Acceptance Criteria**
- At a desktop width (3 columns), the three titles, blurbs, prices, feature lists and CTAs line up horizontally across cards. Verify with DevTools' grid overlay (the cards' rows are the outer grid's rows).
- Editing the "Team" blurb to be much longer grows the blurb row for *all* cards; nothing overlaps or clips.
- At a narrow width (cards wrap to one column), each card still looks correct (no huge empty gaps between cards' parts).
- In DevTools, disabling the `@supports` block returns the original flex layout without breaking.

---

### **Edge Cases & Performance Considerations**
- **Wrapping to multiple columns:** with `auto-fit`, cards that wrap onto a second grid row need their own 5 rows. Think about how `grid-row: span 5` and auto-placement interact when there are more cards than columns, and whether the first row's alignment affects the second.
- **Gap inheritance:** a subgrid inherits the parent's `row-gap` by default. Decide how to get `0.75rem` inside cards with `1.5rem` between cards.
- **Content-driven tracks:** use `auto` rows, not fixed units, so the tallest item in each row sets the height. Check what happens if one card has no blurb.

**Stretch:** make the features row take all leftover height (`1fr`) so CTAs stay bottom-aligned when the cards are stretched by a taller container.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright check that compares the bounding boxes of each part across cards.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and fallback behaviour.
