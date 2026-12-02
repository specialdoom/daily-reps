### **Daily Frontend Challenge: [Modern JS/TS] The Search Box That Shows Yesterday's Results: Out-of-Order Responses**

> **Focus:** "latest request wins": cancelling or ignoring superseded async work (`AbortController` + a request token) · **Time box:** ~40 min
> **Format:** Debug / review · **Stack:** vanilla TypeScript 5.9 (strict), Node 22 (`--experimental-strip-types`), no framework

#### **Overview**
A search-as-you-type box fires one request per keystroke. Responses don't come back in the order they were sent, so the list sometimes shows results for an *older* query than the one in the input. It's one of the most common async bugs in production UIs, and the fix is a pattern you'll reuse in every data-fetching layer.

---

### **What You'll Learn**

**Core concept:** async results are only valid for the state that requested them; when newer work supersedes older work, the old work must be cancelled and, because cancellation is advisory, also ignored.

**By the end you should be able to:**
- explain why request *order* and response *order* differ, and name the invariant that was violated
- implement latest-wins with an `AbortController` per request
- explain why aborting alone is not a complete fix (fetchers that ignore the signal)
- keep `loading` and `error` correct when a request is superseded

**Skills practised:** async races · AbortController/AbortSignal · state machines · debugging from symptoms

**Prerequisites:** Promises, `async`/`await`, `AbortController`.

**Where this shows up in practice:** typeaheads, filter panels, route-change data loading. Equivalents: TanStack Query's `signal`, the `useEffect` cleanup `ignore` flag in React, RxJS `switchMap`.

**Self-check (answer after solving):**
1. If the fetcher ignores the abort signal, what still protects the state?
2. Why must an aborted request not set `error`, and not clear `loading` for the newer request?
3. How is this different from debouncing, and why is debouncing alone not a fix?

---

### **Starter**
The project lives in `stale-search/`:

```bash
cd stale-search && npm install && npm run repro
```

`src/search.ts` is the buggy module; `src/repro.ts` simulates fast typing against a slow network (shorter queries respond slower). Output ends with `INPUT SHOWS: "rea"  LIST SHOWS: result for "r"`.

```ts
export type Fetcher = (query: string) => Promise<string[]>;

export function createSearch(fetcher: Fetcher): Search {
  let state: SearchState = { query: "", loading: false, results: [], error: null };
  // ...
  return {
    setQuery(query) {
      set({ query, loading: true, error: null });
      fetcher(query)
        .then((results) => set({ results, loading: false }))
        .catch((e: Error) => set({ error: e.message, loading: false }));
    },
    // getState, subscribe ...
  };
}
```

---

### **Detailed Requirements**
- Write down the root cause in 2–3 sentences before changing code.
- Change the fetcher type to `(query: string, signal: AbortSignal) => Promise<string[]>` and abort the previous request on every `setQuery`.
- Even if a fetcher ignores `signal`, a superseded response must never touch the state (add a request token/identity check).
- After the fix the repro must end with `INPUT SHOWS: "rea"  LIST SHOWS: result for "rea"`, and `loading` must go `false` exactly once, after the latest response.
- Update `repro.ts` so its fetcher honours the signal (reject with the signal's reason when aborted), and add a second scenario with a fetcher that ignores it.

### **Edge Cases & Performance Considerations**
- An aborted request rejects: it must not set `error`, and must not flip `loading` to `false` while a newer request is in flight.
- `setQuery("")` should cancel in-flight work and clear results without calling the fetcher.
- A genuine error from the *latest* request must still surface.

**Stretch:** add a `dispose()` that aborts in-flight work and removes all listeners.

---

### **Interactive Next Steps**
- **(A)** Ask for a Vitest suite for the fixed module.
- **(B)** Paste your solution for a review of correctness, edge cases and performance.
