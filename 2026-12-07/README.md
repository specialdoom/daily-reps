### **Daily Frontend Challenge: [Design Systems & Accessibility] One Tab Stop, Many Buttons: A Roving-Tabindex Toolbar**

> **Focus:** the roving tabindex pattern: a composite widget is a single tab stop and arrow keys move focus inside it · **Time box:** ~35 min
> **Format:** Inside an existing app · **Stack:** Alpine.js 3 (`alpinejs@3.17.6`) + TypeScript 5.9 + Vite 8 (`vite@8.4.1`)

#### **Overview**
A rich-text editor has a formatting toolbar with five buttons. Today every button is a separate Tab stop, so a keyboard user must tab through all of them to reach the text area, and screen readers announce a "toolbar" that doesn't behave like one. The WAI-ARIA toolbar pattern says the toolbar is one Tab stop, and arrow keys move between its controls.

---

### **What You'll Learn**

**Core concept:** in a composite widget exactly one item has `tabindex="0"` (the "current" one) and the rest have `tabindex="-1"`; arrow keys move that `0` and focus together.

**By the end you should be able to:**
- explain why roving tabindex beats making every item tabbable
- implement arrow, Home and End navigation with wrap-around
- keep the tab stop in sync with where focus last was, including after a mouse click
- handle disabled items correctly in a roving set

**Skills practised:** roving tabindex · keyboard navigation · ARIA toolbar pattern · Alpine.js directives

**Prerequisites:** `tabindex` semantics, `KeyboardEvent.key`, basic Alpine (`x-data`, `x-on`, `x-bind`).

**Where this shows up in practice:** editor toolbars, tab lists, menus, radio groups and grids (Radix `RovingFocusGroup`, Reach, React Aria `useToolbar`, Angular CDK `FocusKeyManager`).

**Self-check (answer after solving):**
1. Why `tabindex="-1"` and not `disabled` or removing the buttons from the DOM for non-current items?
2. When the user tabs out and back, which button gets focus, and why is that the better default?
3. Why is skipping disabled buttons a judgement call, and what does the ARIA guidance say?

---

### **Why Alpine.js?**
Alpine is a tiny (~15 kB) framework that adds reactivity directly in HTML attributes, with no virtual DOM and no build step required. Good for sprinkling behaviour onto server-rendered markup. Docs: https://alpinejs.dev

---

### **Starter**
Project: `format-toolbar/`. Run it with `cd format-toolbar && npm install && npm run dev`.

`index.html` (toolbar part):

```html
<div class="toolbar" role="toolbar" aria-label="Text formatting" x-data="toolbar">
  <button type="button" aria-pressed="false" x-on:click="toggle($el)">Bold</button>
  <button type="button" aria-pressed="false" x-on:click="toggle($el)">Italic</button>
  <button type="button" aria-pressed="false" x-on:click="toggle($el)">Underline</button>
  <button type="button" aria-pressed="false" disabled>Strike</button>
  <button type="button" aria-pressed="false" x-on:click="toggle($el)">Code</button>
</div>
```

`src/main.ts`:

```ts
import Alpine from "alpinejs";

Alpine.data("toolbar", () => ({
  toggle(button: HTMLButtonElement) {
    const on = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!on));
  },
  // TODO: roving tabindex + arrow-key navigation goes here
}));

Alpine.start();
```

Today: Tab from the Title input lands on Bold, then Italic, Underline, Code, and only then the Body textarea. Arrow keys do nothing.

---

### **Detailed Requirements**
- Exactly one enabled button has `tabindex="0"`; all the others have `tabindex="-1"`. Initially it is the first enabled button.
- `ArrowRight` / `ArrowLeft` move focus to the next / previous enabled button and wrap around at the ends. `Home` / `End` jump to the first / last enabled button.
- The disabled "Strike" button is skipped by all navigation.
- Moving focus, by keyboard or by clicking a button, updates which button has `tabindex="0"`, so tabbing out and back returns to the last-used button.
- Keep the Alpine component generic: no hardcoded button count or names; adding a sixth button in the HTML must just work. Do not call `preventDefault` on keys you don't handle.

### **Acceptance Criteria**
- From the Title input, one Tab reaches the toolbar and a second Tab goes to the Body textarea.
- Shift+Tab from Body returns to the toolbar button that was last focused.
- ArrowRight from Underline lands on Code (skipping Strike); ArrowRight from Code wraps to Bold; End goes to Code, Home to Bold.
- Clicking Italic, then tabbing away and back with Shift+Tab, focuses Italic.
- Space and Enter still toggle `aria-pressed` on the focused button.

---

### **Edge Cases & Performance Considerations**
- All buttons disabled (or a button becoming disabled while it holds `tabindex="0"`): don't leave the toolbar with no tab stop or throw.
- Keys with modifiers (e.g. Alt+ArrowLeft for browser history) must not be hijacked.
- Use one listener on the container (event delegation), not one per button.

**Stretch:** make `ArrowUp`/`ArrowDown` work when the toolbar has `aria-orientation="vertical"`.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright suite covering the acceptance criteria.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
