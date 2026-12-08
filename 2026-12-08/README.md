### **Daily Frontend Challenge: [HTML & Semantics] Clipped, Stuck Open, No Escape: Replace a Hand-Rolled Menu with the `popover` Attribute**

> **Focus:** the native Popover API (`popover`, `popovertarget`, top layer, light dismiss) replacing JS open/close state · **Time box:** ~35 min
> **Format:** Inside an existing app · **Stack:** Svelte 5 (`svelte@5.60.2`, runes) + TypeScript 5.9 + Vite 8 (`vite@8.4.1`)

#### **Overview**
A files table has a per-row "⋯" actions menu built with a boolean and absolutely positioned `<ul>`. In production it is clipped by the table's `overflow: auto` wrapper, it never closes when you click elsewhere or press Escape, and several menus can be open at once. The platform solves all of this with the `popover` attribute, so most of the component's JavaScript should disappear.

---

### **What You'll Learn**

**Core concept:** a `popover="auto"` element is promoted to the *top layer* (so no ancestor can clip it) and gets *light dismiss*, Escape handling and "one auto popover at a time" for free, wired to its button declaratively with `popovertarget`.

**By the end you should be able to:**
- explain why `z-index` cannot escape an `overflow` ancestor but the top layer can;
- wire a button to a popover with `popovertarget` and no event handlers;
- close a popover from inside itself (`popovertargetaction="hide"`);
- position a top-layer popover relative to its invoker (CSS anchor positioning, or a simple fallback).

**Skills practised:** Popover API · top layer · light dismiss · CSS anchor positioning · deleting JS

**Prerequisites:** basic Svelte 5 runes; buttons and ARIA expanded state.

**Where this shows up in practice:** row action menus, tooltips, dropdowns and toasts in GitHub, Linear and Notion-style UIs; Radix, Headless UI and Floating UI wrap the same ideas for older browsers.

**Self-check (answer after solving):**
1. What does the top layer change compared with `position: absolute; z-index: 9999`?
2. Why does opening a second `popover="auto"` close the first, and when would you use `popover="manual"` instead?
3. Which accessibility attributes did the browser add for you, and what is still your job (e.g. menu roles, arrow-key navigation)?

---

### **Why Svelte 5?**
Runes make "state you can delete" obvious: removing `$state` and handlers is a one-line diff. See the [Svelte docs](https://svelte.dev/docs/svelte/what-are-runes).

---

### **Starter**
The app lives in [`row-menu/`](./row-menu). Run it with:

```bash
cd row-menu && npm install && npm run dev
```

`src/RowMenu.svelte` is the hand-rolled menu (an `open` boolean, a `{#if}` list). `src/App.svelte` renders three rows inside a `.table-wrap` with `overflow: auto`:

```svelte
let open = $state(false);
<button aria-expanded={open} onclick={() => (open = !open)}>…</button>
{#if open}<ul class="list">…</ul>{/if}
```

Reproduce the bugs first: open the last row's menu (clipped), click outside (stays open), press Escape (stays open), open two menus (both visible).

---

### **Detailed Requirements**
Change only `RowMenu.svelte` (and CSS). `App.svelte` and the `RowMenu` props must keep working unchanged.

- Remove the `open` state and the `{#if}`: the list is always in the DOM, hidden by the browser.
- The list is a `popover="auto"` element with a unique `id` per row (use `$props.id()`); the "⋯" button opens it with `popovertarget`.
- Choosing an action calls `onaction(action)` and closes the popover declaratively (`popovertargetaction="hide"` on the action buttons), without calling `hidePopover()` from script.
- Place the popover under its button, right-aligned. Prefer CSS anchor positioning (`anchor-name` / `position-anchor` / `position-area` or `anchor()`), with unique anchor names per row; a small fallback is fine.
- Keep the button's `aria-expanded` correct without a `$state` boolean (the browser sets it for `popovertarget` invokers; verify in devtools).

### **Acceptance Criteria**
- The last row's menu is fully visible, not clipped by `.table-wrap`.
- Clicking outside the menu, or pressing Escape, closes it, and focus returns to its "⋯" button.
- Opening a second row's menu closes the first.
- Clicking "Delete" updates "Last action" to `Delete <file>` and closes the menu.
- `RowMenu.svelte` contains no `$state`, no `onclick` on the invoker, and no `addEventListener`.

---

### **Edge Cases & Performance Considerations**
- Browsers without anchor positioning: the popover must still be usable (it may appear at a default position), not broken.
- Popovers have a default UA style (`inset: 0; margin: auto`, centred): make sure your reset does not leave it centred on the screen.
- Many rows means many hidden popovers in the DOM; hidden popovers are `display: none`, so confirm they cost no layout.

**Stretch:** animate open/close with `@starting-style` and `transition-behavior: allow-discrete`.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright spec covering the acceptance criteria.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
