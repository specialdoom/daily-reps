### **Daily Frontend Challenge: [Architecture & SSR] Don't Block the Page on the Slow Part: Streaming a Loader Promise with `<Await>`**

> **Focus:** returning an *un-awaited* promise from a route loader and streaming it into server-rendered HTML with `<Suspense>` + `<Await>` · **Time box:** ~40 min
> **Format:** Small app · **Stack:** React Router 8 framework mode (`react-router@8.5.4`, SSR) + React 19.3.1 + TypeScript 5.9 + Vite 8 (`vite@8.4.2`), Node 22.22+

#### **Overview**
A product page needs two things: the product itself (fast, ~50 ms) and its reviews (slow, ~2 s, sometimes down). Today the loader awaits both, so the user stares at a blank tab for two seconds before any HTML arrives. The fix is architectural: decide what is *critical* (awaited) and what can *stream* (a promise), and make a failing slow part degrade locally instead of taking the page down.

---

### **What You'll Learn**

**Core concept:** a loader may return a promise un-awaited; the server flushes the shell immediately and streams the resolved value later, and `<Await>` + `<Suspense>` decide what shows meanwhile and on failure.

**By the end you should be able to:**
- explain why `await`-ing every loader call delays time-to-first-byte, and measure it with `curl`
- split loader data into "critical" (awaited) and "deferred" (promise) and justify the split
- render streamed data with `<Suspense fallback>` + `<Await errorElement>`
- show that a rejected deferred promise is contained, while a missing critical resource still produces a 404

**Skills practised:** streaming SSR · Suspense boundaries · loader design · error containment · React Router framework mode

**Prerequisites:** React 19 (Suspense), basic SSR idea (server renders HTML, then hydrates), `fetch`/promises.

**Where this shows up in practice:** product/dashboard pages with one slow widget. Same idea as `defer` in older Remix, RSC + `<Suspense>` in Next.js App Router, `@defer` in Angular, and `await` blocks in SvelteKit.

**Self-check (answer after solving):**
1. Why must the 404 check stay awaited while reviews must not be?
2. What does the browser receive at t=100 ms vs t=2 s, and over which connection?
3. What happens to a deferred promise that rejects before anything is listening to it?

---

### **Why React Router 8?**
Since the Remix merge, React Router's framework mode gives file-based-style routes, typed loaders (`Route.LoaderArgs`, generated `+types`) and streaming through plain promises in loader return values (single fetch), with no special `defer()` helper. Docs: https://reactrouter.com/

---

### **Starter**
Project: [`streamed-reviews/`](./streamed-reviews). Run it with:

```bash
cd streamed-reviews && npm install && npm run dev      # http://localhost:5173
# production-like check (streaming is easiest to see here):
npm run build && npm start                              # http://localhost:3000
```

The fake data layer is `app/db.server.ts` (do not edit): `getProduct(id)` takes ~50 ms and resolves `undefined` for an unknown id; `getReviews(id)` takes ~2 s and rejects for product `3`. Your work is in `app/routes/product.tsx`:

```tsx
export async function loader({ params }: Route.LoaderArgs) {
  const product = await getProduct(params.id);
  if (!product) throw new Response("Not found", { status: 404 });

  // TODO: the page currently waits ~2 s for reviews before sending ANY HTML.
  const reviews = await getReviews(params.id);

  return { product, reviews };
}
```

Check the problem first: `curl -s -o /dev/null -w "%{time_starttransfer}\n" localhost:3000/products/1` prints ≈ 2.0.

---

### **Detailed Requirements**
- The loader returns `{ product: Product; reviews: Promise<Review[]> }`. `product` stays awaited; `reviews` is **not** awaited.
- An unknown product id still responds with a real **404** (check the status with `curl -i`).
- In the component, wrap the reviews list in `<Suspense fallback={…}>` and read it with `<Await resolve={reviews}>`. The fallback shows the text `Loading reviews…`.
- Give `<Await>` an `errorElement` that renders `Reviews are unavailable right now.` for product `3`, while the heading and price remain visible.
- Keep strict types: no `any`, no manual casts on `loaderData`.

### **Acceptance Criteria**
1. `curl` time-to-first-byte for `/products/1` is < 300 ms (was ≈ 2 s), and the first chunk already contains `<h1>Mechanical keyboard</h1>`.
2. Opening `/products/1` shows the name and price immediately, `Loading reviews…` for ~2 s, then the two reviews, without a full page reload.
3. `/products/3` ends with `Reviews are unavailable right now.` and the product name still on screen; the response status is 200.
4. `/products/99` returns status 404.
5. Navigating from `/` to a product by clicking a link behaves the same (client-side navigation, no blank screen).

---

### **Edge Cases & Performance Considerations**
- A deferred promise that rejects must not crash the document or leak an unhandled rejection into the server log.
- Disable JavaScript in the browser: with SSR streaming, the reviews should still appear in the page (the server streams the resolved HTML), which proves it is server streaming and not a client fetch.
- **Stretch:** add a second deferred value (`relatedProducts`, 1 s) and observe that two `<Await>` boundaries resolve independently, in whatever order they finish.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright suite that asserts TTFB, the fallback, the error state and the 404.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
