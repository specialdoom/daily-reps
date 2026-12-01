### **Daily Frontend Challenge: [Core Web APIs & Performance] "+3 More": Fitting Chips in One Row with `ResizeObserver`**

> **Focus:** reacting to an element's *size* (not the window's) with `ResizeObserver`, and measuring without causing a render → resize → render loop · **Time box:** ~45 min
> **Format:** Component · **Stack:** Lit 3 (`lit@3.3.3`, decorators) + TypeScript 5.9 + Vite 8 (`vite@8.4.0`)

#### **Overview**
A tag list in a table cell or card must stay on one line and end with a "+N" chip for whatever doesn't fit. `window.resize` is the wrong signal: the container can change width from a sidebar toggle, a split pane or a font load. `ResizeObserver` is the right one, but a careless observer that changes its own size causes a feedback loop.

---

### **What You'll Learn**

**Core concept:** `ResizeObserver` reports size changes of any element; the callback runs after layout and before paint, so what you do in it must converge instead of changing the observed size forever.

**By the end you should be able to:**
- observe a host element and recompute state from `contentRect.width`
- measure chip widths without showing wrong intermediate frames
- explain the `ResizeObserver loop completed with undelivered notifications` warning and avoid it
- disconnect the observer when the element is removed

**Skills practised:** ResizeObserver · layout measurement · Lit lifecycle · cleanup

**Prerequisites:** custom elements or any component lifecycle, basic flexbox.

**Where this shows up in practice:** Jira/Linear label rows, breadcrumb collapsing, toolbar overflow menus; CSS container queries cover styling but cannot change *which items render*.

**Self-check (answer after solving):**
1. Why is `window.addEventListener("resize")` not enough here?
2. Why can the "+N" chip's own width change the answer, and how did you account for it?
3. What does the observer deliver on `observe()`, and why does that matter for the first render?

---

### **Starter**
Project: `chip-overflow/`. Run `cd chip-overflow && npm install && npm run dev`. Drag the dashed box's resize handle.

- `src/chip-row.ts` is where you work. Today all chips render in a clipped single row, with no "+N".
- `src/main.ts` and `index.html` are the demo; don't edit them.

---

### **Detailed Requirements**
- `<chip-row>` takes `items: string[]` and renders as many chips as fit on one line.
- The rest are replaced by one `+N` chip (`N` = hidden count). If everything fits, no `+N` chip.
- The `+N` chip must itself fit: its width is reserved when something is hidden.
- Re-evaluate when the host's width changes (use `ResizeObserver`, no window listener) and when `items` changes.
- Disconnect the observer in `disconnectedCallback`. No chip may be partially clipped.

### **Acceptance Criteria**
- At 420px some chips and a `+N` chip are visible; widening the box to full width shows all chips and no `+N`.
- Shrinking to ~80px shows at most the `+N` chip (or one chip + `+N`) and never a half-cut chip.
- Resizing never logs a `ResizeObserver loop` error in the console.
- Setting `row.items = [...]` with a different list updates immediately.

---

### **Edge Cases & Performance Considerations**
- The very first render (before any measurement) must not flash all chips then collapse, if you can avoid it.
- Fonts loading late change chip widths without changing the host width.
- Zero items and a single very wide chip that never fits.

**Stretch:** make the `+N` chip carry a `title` listing the hidden items.

---

### **Interactive Next Steps**
- **(A)** Ask for a Vitest or Playwright suite.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
