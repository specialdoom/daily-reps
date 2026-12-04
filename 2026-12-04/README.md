### **Daily Frontend Challenge: [CSS] A Progress Bar With No JavaScript: `animation-timeline: scroll()`**

> **Focus:** binding a CSS animation to scroll position with a scroll progress timeline · **Time box:** ~30 min
> **Format:** HTML/CSS only · **Stack:** plain HTML + CSS (no JavaScript, no framework), Chromium 115+ / Safari 26+

#### **Overview**
Reading-progress bars on articles and docs are usually built with a `scroll` listener that writes a width into the DOM on every event. CSS can now drive an animation directly from scroll position, off the main thread and with zero JavaScript. The catch is that the animation's *timeline* is the thing you change, and the shorthand makes that easy to get wrong.

---

### **What You'll Learn**

**Core concept:** a `scroll()` progress timeline replaces the document timeline, so keyframe progress (0%–100%) maps to scroll progress (top–bottom) instead of elapsed time.

**By the end you should be able to:**
- Attach an existing `@keyframes` animation to the root scroller using `animation-timeline: scroll()`.
- Explain why `animation-timeline` must come *after* the `animation` shorthand, and why `animation-duration` no longer matters.
- Choose the right scroller and axis argument (`root`, `nearest`, `block`, `inline`).
- Provide a sensible fallback for browsers without scroll-driven animations using `@supports`.

**Skills practised:** scroll-driven animations · animation shorthand and cascade · progressive enhancement · `prefers-reduced-motion`

**Prerequisites:** CSS `@keyframes`, `transform`, the `animation` shorthand.

**Where this shows up in practice:** reading progress on blogs and docs sites, sticky headers that shrink on scroll; the JS equivalent is a `scroll` listener or an `IntersectionObserver` plus `requestAnimationFrame`.

**Self-check (answer after solving):**
1. Why does the bar stay empty or finish instantly if you write `animation-timeline: scroll()` *before* `animation: grow 3s linear`?
2. What does `scroll(root block)` mean, and what changes with plain `scroll()` inside a nested scrolling container?
3. Why should the fallback keep the bar hidden rather than playing the 3-second animation?

---

### **Starter**

The starter is a single static page: `reading-progress/index.html`. Open it in a browser (or run `cd reading-progress && npx serve .`). It has a sticky header with a `.progress` bar and a long article.

Today the bar is a normal time-based animation: it grows from empty to full in 3 seconds, no matter what you scroll.

```css
.progress {
  position: absolute; left: 0; bottom: -1px; height: 4px; width: 100%;
  background: #5b5bf0;
  transform-origin: left;
  animation: grow 3s linear forwards;
  /* TODO */
}
@keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
```

---

### **Detailed Requirements**
- Edit **only the CSS** (no JavaScript, and don't change the HTML structure).
- The `.progress` bar is empty (`scaleX(0)`) at the top of the page and exactly full when the page is scrolled to the bottom, following the scrollbar at every position in between, forwards and backwards.
- Reuse the existing `grow` keyframes. Do not animate `width`; keep it on `transform` so it is compositor-friendly.
- Wrap the scroll-driven behaviour in `@supports (animation-timeline: scroll())`. Outside it, the bar must not play the 3s time-based animation: keep it hidden (e.g. `display: none` or `scaleX(0)`).
- Under `prefers-reduced-motion: reduce`, hide the bar (a bar that scrubs with scroll is optional decoration).

### **Acceptance Criteria**
- Load the page: the bar is empty. Scroll to 50% of the page: the bar is about half full. Scroll to the bottom: it is full. Scroll back up: it shrinks again.
- Waiting on the page without scrolling never changes the bar.
- In DevTools, disabling support (or emulating reduced motion) leaves no moving bar.
- Playwright check: set `window.scrollTo(0, (scrollHeight - innerHeight) / 2)` and assert the bar's computed `transform` matrix scale is ~0.5 (±0.05).

---

### **Edge Cases & Performance Considerations**
- **Declaration order:** the `animation` shorthand resets `animation-timeline` to `auto`, so the longhand must come after it.
- **Which scroller:** the sticky header isn't the scroller. Make sure the timeline follows the page, not the header (think about `root` vs `nearest`).
- **Duration:** with a scroll timeline, `3s` is ignored for pacing. Understand why `animation-fill-mode: forwards` is still harmless here.

*Stretch goal:* make the bar only start filling once the first `<p>` has scrolled past the top, using `animation-range`.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright spec that checks the bar at 0%, 50% and 100% scroll.
- **(B)** Paste your solution for a review of correctness, fallback behaviour, accessibility and performance.
