### **Daily Frontend Challenge: [Framework Mechanics & State Primitives] Stop Syncing State With `effect()`: Resettable Derived State with `linkedSignal`**

> **Focus:** replacing "write a signal inside an `effect`" with `linkedSignal` (a writable signal whose value resets when its source changes) · **Time box:** ~40 min
> **Format:** Inside an existing app · **Stack:** Angular 22 (`@angular/core@22.3.3`, standalone, signals, zoneless-friendly `OnPush`) + TypeScript 6.0 (`typescript@6.0.3`) + `@angular/build@22.3.1`

#### **Overview**
A catalogue has a category filter, pagination and a selected item. Whenever the filter changes, the page must go back to 1 and a selection that is no longer visible must be dropped. The starter does this with two `effect()`s that call `.set()`: it works today, but every effect-driven write is a second reactive pass, the "source of truth" is scattered, and it breaks as soon as the rule gets slightly smarter. `linkedSignal` expresses "this state is derived from that one, but the user can still write to it" directly.

---

### **What You'll Learn**

**Core concept:** some state is *both* derived and user-writable (a page number, a selection). `computed` can't be written, `signal` can't be derived, and `effect` + `set` is the wrong tool. `linkedSignal` is the primitive for it, and its `previous` argument lets the reset rule look at the old value.

**By the end you should be able to:**
- explain why writing signals inside `effect()` is discouraged, and what `computed` / `linkedSignal` / `effect` are each for
- implement a `linkedSignal` with the `{ source, computation }` form and use `previous`
- decide when a reset rule must read other signals without becoming a dependency (`untracked`)
- remove all `effect()` calls from a component without changing visible behaviour

**Skills practised:** Angular signals · `linkedSignal` · `computed` · `untracked` · derived state · OnPush components

**Prerequisites:** Angular standalone components, `signal()` and `computed()`.

**Where this shows up in practice:** pagination that resets on filter change, a "selected row" that survives refetches, a form field that defaults from a parent value. Same idea as React's "reset state with a `key`" / derived-state guidance, Vue's writable `computed`, Solid's `createWritableMemo`-style patterns.

**Self-check (answer after solving):**
1. What does a `linkedSignal` do when you `.set()` it, and when does its computation run again?
2. Why is `effect(() => x.set(f(y())))` a smell, and what does `linkedSignal({source: y, computation: f})` give you instead?
3. What goes wrong if the computation reads `selectedId()` *without* `untracked`?

---

### **Why Angular signals?**
Angular's reactivity moved from zone-driven change detection to a signal graph (`signal`, `computed`, `effect`, `linkedSignal`, `resource`). The framework's own guidance is to derive state rather than sync it with effects. Docs: <https://angular.dev/guide/signals/linked-signal>

---

### **Starter**
Project: [`signal-pager/`](./signal-pager). Run it with `cd signal-pager && npm install && npm run dev` and open the printed URL. The whole app is `src/app.ts`; the part to change is the constructor:

```ts
constructor() {
  // TODO: these two effects are the "sync state with an effect" smell.
  effect(() => {
    this.category();
    this.page.set(1);
  });
  effect(() => {
    const ids = this.filtered().map((p) => p.id);
    if (!ids.includes(this.selectedId() ?? -1)) this.selectedId.set(null);
  });
}
```

State it works on: `category`, `page`, `selectedId` are plain `signal`s; `filtered`, `pageCount`, `pageItems` are `computed`.

---

### **Detailed Requirements**
- Delete both `effect()` calls (and the `effect` import). The component must contain **no** `effect()`.
- Turn `selectedId` into a `linkedSignal<number | null>` sourced from `filtered`: it keeps its value if that item is still in the new filtered list, otherwise becomes `null`. Clicking an item must still set it (it stays writable).
- Turn `page` into a `linkedSignal<number>` sourced from `filtered` (use the `{ source, computation }` form and `previous`) with this rule, which an effect can't express cleanly: when the filter changes, jump to the page that contains the **currently selected item** in the new list; if nothing is selected (or it is gone), go to page `1`. Prev / Next must still `.set()` it.
- Type everything strictly (no `any`). The template must not change.

### **Acceptance Criteria**
- Select "Item 7" while on `all`, then switch to `books`: if Item 7 is in `books` the page shows it and "Selected: 7" stays; otherwise "Selected: none" and page 1.
- On `all`, go to page 5 with nothing selected, then pick any category: page 1 and no flicker of "No items on this page."
- Prev / Next still work after a reset and are disabled at the ends.
- Switching `all` → `books` → `all` with Item 7 selected returns you to the page that shows Item 7.
- `grep -n "effect" src/app.ts` finds nothing.

---

### **Edge Cases & Performance Considerations**
- The computation must read `selectedId()` with `untracked`, otherwise clicking an item re-runs the page rule and yanks you to that item's page.
- A user `.set()` on the linked signal must survive until the *source* changes again (don't "re-derive" on every read).
- A category with fewer items than one page: `pageCount` is `1`, the page must never be `0` or out of range.

**Stretch:** clamp `page` into `1..pageCount()` with a third `linkedSignal`-free approach (a `computed` over the writable page) and explain which of the two you prefer.

---

### **Interactive Next Steps**
- **(A)** Ask for a Vitest / Playwright suite for this component.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
