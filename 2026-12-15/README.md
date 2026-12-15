### **Daily Frontend Challenge: [CSS] Stop Fighting the Vendor Stylesheet: Cascade Layers with `@layer`**

> **Focus:** using `@layer` to decide who wins the cascade by *layer order* instead of specificity or `!important` · **Time box:** ~35 min
> **Format:** Inside an existing app · **Stack:** Astro 7 (`astro@7.5.1`, scoped component styles) + TypeScript 5.9 + `@astrojs/check`

#### **Overview**
A promo card is built on a third-party UI kit whose CSS you cannot edit. Because the kit uses compound selectors (`.ui-btn.ui-btn--primary`), the team's overrides only work after copying that specificity and sprinkling `!important`. Cascade layers let you declare once that "vendor CSS loses to ours", and then delete every hack.

---

### **What You'll Learn**

**Core concept:** within the cascade, *layer order* is checked before *specificity*. Unlayered styles beat all layered ones, and a later layer beats an earlier one, no matter how specific the selectors are.

**By the end you should be able to:**
- explain where "layer" sits in the cascade order (origin and importance, then layer, then specificity, then source order);
- declare a layer order up front with `@layer a, b, c;`;
- import a stylesheet you don't control into a layer with `@import url(...) layer(name)`;
- predict who wins when a vendor declaration uses `!important`, and why the layer order reverses.

**Skills practised:** cascade layers · specificity · `@import ... layer()` · Astro scoped styles · deleting hacks

**Prerequisites:** selector specificity, `!important`, basic Astro components with a `<style>` block.

**Where this shows up in practice:** Tailwind v4 (its output lives in layers), Bootstrap or Material overrides, design systems that ship `@layer` themselves, and CSS reset placement.

**Self-check (answer after solving):**
1. A layered rule has specificity `(1,0,0)`. An unlayered rule has `(0,0,1)`. Which wins, and why?
2. Declarations marked `!important` in layers `a, b` (in that order): which layer wins, and why is it the reverse of the normal case?
3. Astro compiles scoped styles with `:where(.astro-xxxx)`. How does that interact with specificity, and does it change your layering strategy?

---

### **Why Astro?**
Astro ships zero JS by default and compiles each component's `<style>` into scoped, low-specificity CSS, a good test bed for layering because component CSS and global CSS meet in one cascade. See the [Astro styling docs](https://docs.astro.build/en/guides/styling/).

---

### **Starter**
The app lives in [`layer-cake/`](./layer-cake). Run it with:

```bash
cd layer-cake && npm install && npm run dev
```

Files that matter:
- `src/styles/vendor-ui.css`: the "third-party" kit. **Do not edit it.** It has compound selectors and one `!important` (`.ui-btn[disabled]`).
- `src/styles/global.css`: imports the kit with a plain `@import "./vendor-ui.css";`.
- `src/components/PromoCard.astro`: the card, with override hacks in its `<style>`:

```css
.promo { background: #fef3c7 !important; border-color: #f59e0b !important; }
.promo .ui-card__title { color: #92400e; }
.buy.ui-btn.ui-btn--primary { background: #b45309; }
.buy.ui-btn.ui-btn--primary:hover { background: #92400e; }
```

Open the page: the card is amber and the buttons are brown. Now try removing any `!important` or the doubled `.ui-btn.ui-btn--primary`: the vendor blue wins.

---

### **Detailed Requirements**
Edit only `global.css` and `PromoCard.astro`. The page must look exactly the same as it does now.

- At the top of `global.css`, declare a layer order that includes at least `vendor` and `app`, e.g. `@layer vendor, app;`.
- Import the vendor stylesheet into the `vendor` layer using `@import ... layer(vendor)` (the import must stay before other rules, apart from `@layer` statements).
- In `PromoCard.astro`, remove every `!important` and reduce each selector to the minimum (`.promo`, `.promo .ui-card__title` or `.ui-card__title`, `.buy`, `.buy:hover`). Decide where the component rules live: unlayered scoped styles, or wrapped in `@layer app { ... }`, and justify the choice in a short comment.
- `global.css` body rules must not be able to lose to the vendor kit either.

### **Acceptance Criteria**
- The card background is `#fef3c7`, its title colour `#92400e`, and the "Buy now" button `#b45309` (hover `#92400e`), checked in devtools Computed.
- `grep -R '!important' src/components` finds nothing.
- Devtools Styles pane shows the vendor rules under a `Layer vendor` heading.
- The "Sold out" button still has `opacity: 0.4` (vendor behaviour must survive).
- `npm run build` passes.

---

### **Edge Cases & Performance Considerations**
- **Unlayered wins over layered:** if you put the component rules in `@layer app`, check that Astro's scoped output (`:where(.astro-xxxx)`) still lands in the layer you intended, and what order Astro emits the global and component stylesheets in.
- **Important reverses:** the vendor `opacity: 0.4 !important` is in layer `vendor`. Suppose you try `.buy[disabled] { opacity: 1 !important }` in `app`: which one wins, and why? Make a deliberate choice and note it.
- **Layer order is fixed by first mention:** a later `@layer app, vendor;` does not reorder them. Show where the first declaration must live for the order to be reliable.

**Stretch:** add a `reset` layer below `vendor`, and a `utilities` layer above `app` with a `.u-hidden` class that beats any component rule without `!important`.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright spec covering the acceptance criteria.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
