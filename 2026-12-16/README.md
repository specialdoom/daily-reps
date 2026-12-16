### **Daily Frontend Challenge: [Real-time] Two Tabs, One Cart: Cross-Tab Sync Without an Echo Loop**

> **Focus:** syncing a reactive ref across tabs with `BroadcastChannel` without re-broadcasting what you just received · **Time box:** ~45 min
> **Format:** Real-time app · **Stack:** Vue 3.5 (`vue@3.5.47`, Composition API) + TypeScript 5.9 + Vite 8 (`vite@8.4.4`), `BroadcastChannel` between tabs (no server)

#### **Overview**
Users keep your shop open in several tabs, and the cart must match everywhere. `BroadcastChannel` makes the transport trivial, but the naive "watch the state, post on change, assign on receive" design makes every received update look like a local edit, so tabs bounce the same state back and forth forever. The hard part is not the messaging, it is telling "I changed this" apart from "someone told me this changed".

---

### **What You'll Learn**

**Core concept:** echo suppression. A change that arrived from the channel must update local state without being broadcast again.

**By the end you should be able to:**
- explain why `BroadcastChannel` never echoes to the sender yet a watch-and-post design still loops between two tabs;
- implement a flag-free or flag-based guard so remote writes are not re-posted;
- sync a new tab with a hello/state handshake;
- release the channel when the owning scope is disposed.

**Skills practised:** Vue watchers (`deep`, `flush`) · BroadcastChannel · cross-tab state · `onScopeDispose`

**Prerequisites:** Vue 3 reactivity basics, structured clone semantics.

**Where this shows up in practice:** shared carts, logout-in-all-tabs, theme/locale sync. Equivalents: a Zustand/Redux middleware, a Pinia plugin, a Solid `createEffect` with a channel.

**Self-check (answer after solving):**
1. Primitives would not loop (Vue skips identical values), but arrays do. Why?
2. Why is a boolean `isRemote` flag set around the assignment fragile with `flush: 'pre'` watchers, and what do you do instead?
3. A tab opens late. Who answers its hello, and what if two tabs answer?

---

### **Starter**

Project: `tab-cart/`. Run `cd tab-cart && npm install && npm run dev`, then open the printed URL in **two** browser tabs.

`src/App.vue` is a cart using `useTabSync<CartItem[]>("tab-cart", [])`. `src/useTabSync.ts` is currently a plain `ref`, so the tabs do not sync. A first attempt (watch → `postMessage`, `onmessage` → assign) syncs, then spins both tabs at 100% CPU. Your job is the correct version.

```ts
export function useTabSync<T>(channelName: string, initial: T): Ref<T>
```

---

### **Detailed Requirements**
- Local mutations, including deep ones like `cart.value.push(...)` and `line.qty++`, are posted on `channelName`.
- A message received from another tab updates the ref but is **not** posted again. Two tabs must settle after one edit, with exactly one message sent.
- On creation, the tab posts a `hello`; an already-open tab replies with its current state. A tab with nothing to answer stays quiet. Ignore the reply if the user has already edited locally.
- On scope disposal (`onScopeDispose`), stop watching and `close()` the channel.
- Messages are structured-cloneable plain data. Do not post Vue proxies directly (use `toRaw` / `structuredClone`).

### **Acceptance Criteria**
- Add "apple" in tab A: tab B shows it immediately; the Network/console shows no ping-pong (log message count: 1).
- Click Clear in tab B: tab A empties.
- Open tab C after items exist: it shows the current cart without any edit.
- Unmounting the component (e.g. HMR, or a `v-if` toggle you add) leaves no open channel.

---

### **Edge Cases & Performance Considerations**
- Several mutations in the same tick should produce one message, not one per mutation.
- A remote write that happens while a local flush is pending must not be lost or echoed.
- Two tabs answering one `hello` must not corrupt state (applying the same state twice must be harmless).

**Stretch:** add a monotonically increasing revision plus tab id so concurrent edits resolve deterministically (last-writer-wins with a tie-break).

---

### **Interactive Next Steps**
- **(A)** Ask for a Vitest suite (with a fake `BroadcastChannel`) or a Playwright two-page spec.
- **(B)** Paste your solution for a review of correctness, edge cases and performance.
