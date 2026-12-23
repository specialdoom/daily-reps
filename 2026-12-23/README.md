### **Daily Frontend Challenge: [Testing & Tooling] Three Green Examples, Three Live Bugs: Property-Based Testing with fast-check**

> **Focus:** finding bugs by testing invariants over generated inputs · **Time box:** ~45 min
> **Format:** Debug / review · **Stack:** vanilla TypeScript 5.9 (strict) + Vitest 5 (`vitest@5.1.2`) + fast-check 5 (`fast-check@5.0.1`), Node 22.18+

#### **Overview**
A team calendar merges everyone's meetings into "busy" blocks before drawing the free time. The author checked a few examples by eye and shipped it, and now support has tickets. Example tests only cover the cases you thought of; this time you'll state what must *always* be true and let the machine look for the case that breaks it.

---

### **What You'll Learn**

**Core concept:** a property is an invariant that holds for every valid input; a property-based test generates many inputs, and shrinks any failure to a minimal counterexample.

**By the end you should be able to:**
- Write properties that check behaviour without re-implementing the function under test.
- Choose generator ranges that actually produce the interesting cases.
- Read a shrunk counterexample and name the root cause from it.
- Replay a failure deterministically from its `seed` and `path`.

**Skills practised:** property-based testing · invariants · test oracles · shrinking · debugging

**Prerequisites:** TypeScript, basic Vitest (`test`, `expect`).

**Where this shows up in practice:** interval merging, serializers and parsers, reducers, undo/redo, diffing, pagination. The same idea exists as Hypothesis (Python), jqwik (Java) and QuickCheck (Haskell).

**Self-check (answer after solving):**
1. Why is "compare the output with a second merge implementation" a weak oracle, and what did you use instead?
2. If you draw starts and ends from `0..1_000_000`, which of your bugs become hard to find, and why?
3. Which of your properties would still pass for a function that always returns `[]`?

---

### **Starter**
The project is in [`busy-merge/`](./busy-merge):

```bash
cd busy-merge && npm install && npm run demo   # the examples that "look right"
npm test                                        # no test files yet
```

`src/mergeBusy.ts`:

```ts
/** A half-open interval [start, end) in minutes since midnight, with start < end. */
export interface Slot {
  start: number;
  end: number;
}

export function mergeBusy(slots: Slot[]): Slot[] {
  const merged: Slot[] = [];

  for (const slot of slots.sort((a, b) => a.start - b.start)) {
    const last = merged.at(-1);
    if (last && slot.start < last.end) {
      last.end = slot.end;
    } else {
      merged.push(slot);
    }
  }

  return merged;
}
```

The open tickets:
1. "A room showed as free while a meeting was still running in it."
2. "The timeline draws a zero-minute free gap between some meetings."
3. "After opening the availability view, the meeting list itself looks different."

Note for fast-check 5: import it with `import * as fc from "fast-check"`, and **always `await fc.assert(...)`**, or a failing property can show up as a passing test.

---

### **Detailed Requirements**
- In `src/mergeBusy.test.ts`, write an arbitrary for `Slot[]` that only produces valid slots (`start < end`) by construction, without `filter`.
- Write properties, against the **unfixed** code, that expose all three tickets. Don't call `mergeBusy` to compute the expected value, and don't write a second merge inside the test.
- Between them, the properties must pin down the full contract:
  - the output is ordered by `start`, with a real gap between neighbouring blocks;
  - a minute is busy in the output **if and only if** it is busy in the input;
  - the input is left as it was.
- For each ticket, note the shrunk counterexample in a comment next to the property, with one line on the root cause.
- Then fix the function. Its signature becomes:

```ts
function mergeBusy(slots: readonly Readonly<Slot>[]): Slot[];
```

---

### **Edge Cases & Performance Considerations**
- Generator density: confirm with `fc.statistics` that a good share of your runs contain overlapping, touching and nested slots. A property that never sees a case proves nothing about it.
- Properties can contaminate each other: if the function under test changes its input, what does your expected value get computed from?
- Keep each property's work proportional to the generated data, so 1,000 runs (`numRuns`) still finish quickly.

**Stretch goal:** add metamorphic properties that need no oracle at all, such as what must happen when you merge the output again, or shuffle the input.

---

### **Interactive Next Steps**
- **(A)** Ask for a reference property suite.
- **(B)** Paste your properties and fix for a review of coverage, oracle strength and correctness.
