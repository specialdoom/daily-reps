### **Daily Frontend Challenge: [Testing & Tooling] Mock the Network, Not the Component: Per-Test Overrides with MSW**

> **Focus:** wiring an MSW server's lifecycle and overriding handlers per test (`server.use`, `resetHandlers`, `once`) · **Time box:** ~40 min
> **Format:** Component · **Stack:** React 19 (`react@19.3.1`) + Vitest 5 (`vitest@5.1.2`) + MSW 3 (`msw@3.0.8`) + Testing Library + jsdom

#### **Overview**
A `UserCard` component fetches `/api/users/:id` and renders loading, success and error states with a retry button. Instead of mocking `fetch` or the component, you test it against a fake *network*, so the real `fetch` code path runs. The skill is making each test own its scenario without leaking into the next one.

---

### **What You'll Learn**

**Core concept:** one shared "happy path" server, with each test temporarily overriding only the response it cares about, and the server reset automatically afterwards.

**By the end you should be able to:**
- wire `listen`, `resetHandlers` and `close` into Vitest's lifecycle hooks;
- explain why `onUnhandledRequest: "error"` is safer than the default warning;
- override a handler for a single test, and for a single request with `{ once: true }`;
- explain what happens to test isolation if you forget `resetHandlers`.

**Skills practised:** MSW · Vitest lifecycle hooks · Testing Library async queries · test isolation

**Prerequisites:** basic Vitest and Testing Library usage, `fetch` and HTTP status codes.

**Where this shows up in practice:** most React/Vue/Svelte codebases that test data-fetching UI; the same MSW handlers can also run in the browser or Storybook.

**Self-check (answer after solving):**
1. Why is mocking at the network boundary more trustworthy than `vi.mock("fetch")`?
2. A test passes alone but fails after another test. Which MSW call is the first suspect, and why?
3. What is the difference between `server.use(...)` and editing `handlers.ts`?

---

### **Starter**
The project lives in `user-card/`. Run it with `cd user-card && npm install && npm test`.

- `src/UserCard.tsx`: the component under test (don't change it). It shows `Loading…` (`role="status"`), the user's name in an `<h2>`, or an error in `role="alert"` with a **Retry** button.
- `src/mocks/handlers.ts`: the default happy-path handler.
- `src/mocks/server.ts`: `setupServer(...handlers)`.
- `src/test/setup.ts`: contains a `// TODO` where you wire the server lifecycle.

```ts
// src/mocks/handlers.ts
export const handlers = [
  http.get("/api/users/:id", ({ params }) =>
    HttpResponse.json({ id: params.id, name: "Ada Lovelace", email: "ada@example.com" }),
  ),
];
```

---

### **Detailed Requirements**
- In `src/test/setup.ts`, start the server before all tests, reset handlers after each test, and close it after all tests. Unhandled requests must **fail** the test.
- Create `src/UserCard.test.tsx` with these tests, each using the shared server and overriding only what it needs:
  1. **success:** renders `Ada Lovelace` and `ada@example.com`.
  2. **404:** the alert says `User not found`.
  3. **500:** the alert says `Request failed (500)`.
  4. **retry:** the first request returns 500 once, the Retry click succeeds, and the name appears.
- Use `findBy*` queries (not `waitFor` plus `getBy*` where avoidable) and `userEvent` for the click.

### **Acceptance Criteria**
- `npm test` passes with all four tests, in any order (try `--sequence.shuffle`).
- Removing `resetHandlers` makes at least one test fail, and you can say why.
- A request to a URL with no handler produces a clear failing test, not a silent real network call.

---

### **Edge Cases & Performance Considerations**
- A handler added with `server.use` that is never reset leaks into later tests, so isolation depends on `afterEach`.
- `{ once: true }` is consumed by the first request. React Strict Mode or a re-render that fetches twice changes which request fails, so be sure which request your test is targeting.
- Stretch: assert that changing `userId` from `"1"` to `"2"` aborts the first request (hint: look at what the handler can observe via `request.signal`).

---

### **Interactive Next Steps**
- **(A)** Ask for a reference test suite.
- **(B)** Paste your solution for a review of correctness, isolation and accessibility of the queries.
