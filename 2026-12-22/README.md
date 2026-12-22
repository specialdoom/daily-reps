### **Daily Frontend Challenge: [Framework Mechanics & State Primitives] The Star That Waits: Optimistic Updates in a Query Cache**

> **Focus:** optimistic mutation against a shared query cache, with a rollback that only undoes its own change · **Time box:** ~45 min
> **Format:** Component · **Stack:** TanStack Query 5 (`@tanstack/react-query@5.108.9`) + React 19.3.1 + TypeScript 5.9 + Vite 8 (`vite@8.4.5`)

#### **Overview**
A reading list saves stars to a slow server, so every click sits there for more than two seconds before the star changes. Showing the result early is easy; keeping it correct while refetches, failures and other saves are all in flight is what separates a demo from production code.

---

### **What You'll Learn**

**Core concept:** an optimistic update is a temporary write into cached server state, so you have to protect it from stale reads, undo exactly that write on failure, and resync once the writes are done.

**By the end you should be able to:**
- Implement an optimistic mutation using the mutation lifecycle callbacks.
- Explain how an older in-flight read can overwrite a newer optimistic value, and prevent it.
- Choose a rollback strategy that is safe when several mutations overlap.
- Decide when to refetch so the UI ends up matching the server without flickering.

**Skills practised:** optimistic UI · cache writes · rollback · race conditions

**Prerequisites:** React hooks, promises, and the basics of `useQuery` / `useMutation`.

**Where this shows up in practice:** likes, bookmarks, drag-to-reorder, todo checkboxes. The same problem exists with SWR, Apollo Client, RTK Query, React's `useOptimistic` and the Vue, Solid, Svelte and Angular adapters of TanStack Query.

**Self-check (answer after solving):**
1. Why is restoring a snapshot of the whole list dangerous when two saves overlap?
2. A refetch started *before* your click resolves *after* it. What happens without protection, and why?
3. What goes wrong if every mutation refetches as soon as it settles, while others are still pending?

---

### **Why TanStack Query?**
It treats server data as a cache with its own lifecycle (staleness, cancellation, invalidation) rather than as app state you copy into a store. See the [official docs](https://tanstack.com/query/latest/docs/framework/react/overview).

---

### **Starter**
The project is in [`star-list/`](./star-list):

```bash
cd star-list && npm install && npm run dev
```

It works, but it is pessimistic: the star only changes after the save **and** the following refetch. The in-memory server in `src/api.ts` takes 800 ms to read and 1500 ms to write, and **Fail the next save** makes one write reject. Your work goes in `src/useToggleStar.ts`:

```ts
// TODO: the star should not wait for the server.
const mutation = useMutation({
  mutationFn: ({ id, starred }: StarChange) => api.setStarred(id, starred),
  onError: (_error, { id }) => {
    /* sets the error message */
  },
  onSuccess: () => queryClient.invalidateQueries({ queryKey: articlesKey }),
});
```

---

### **Detailed Requirements**
- A click flips the star immediately, by writing to the query cache. Don't mirror the articles in `useState`.
- A read that was already in flight when the user clicked must never overwrite the optimistic value.
- A failed save puts that article's star back and keeps the existing `role="alert"` message. It must not wait for a refetch to do so, and must not touch other articles.
- After saving activity ends, successful or not, the list is resynced with the server.
- Keep the public shape of the hook, with no `any`:

```ts
function useToggleStar(api: Api): {
  toggle(change: { id: string; starred: boolean }): void;
  errorMessage: string | null;
};
```

### **Acceptance Criteria**
- Click a star: `aria-pressed` changes at once and never flickers back.
- Click **Refresh**, then a star straight away: the star stays in its new state the whole time.
- Click **Fail the next save**, then a star: it flips, then reverts after about 1.5 s, and an alert names the article.
- Click **Fail the next save**, star article 1, then immediately star article 3: only article 1 reverts, and article 3 stays starred throughout.

---

### **Edge Cases & Performance Considerations**
- Overlapping saves: a refetch triggered by the first one can return data that doesn't include the second one yet.
- The same star clicked twice before the first save returns: the final UI must match the server, including when only the first request fails.
- A click must not be able to leave the list stuck stale: whatever you cancel has to be fetched again eventually.

**Stretch goal:** mark each star with a pending indicator while its own save is in flight, derived from mutation state rather than a new `useState`.

---

### **Interactive Next Steps**
- **(A)** Ask for a Vitest or Playwright suite.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
