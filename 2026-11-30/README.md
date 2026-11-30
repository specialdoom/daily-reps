### **Daily Frontend Challenge: [Real-time] One Socket per Browser, Not per Tab: Leader Election with the Web Locks API**

> **Focus:** electing one "leader" tab with `navigator.locks` that owns the WebSocket and fans ticks out over `BroadcastChannel`, with automatic failover · **Time box:** ~45 min
> **Format:** Real-time app · **Stack:** vanilla TypeScript 5.9 (strict) + Vite 8 (`vite@8.3.8`), Node 22 mock WebSocket server (`ws@8.23.1`)

#### **Overview**
Your trading dashboard is often open in 10+ tabs, and each tab holds its own WebSocket, so the backend sees 10x the connections for one user. The fix is to let one tab own the socket and relay messages to the rest. The hard part is deciding who the leader is, and replacing it the moment that tab is closed or crashes, with no heartbeat code.

---

### **What You'll Learn**

**Core concept:** `navigator.locks.request(name, cb)` is a mutual-exclusion primitive that the browser releases automatically when the holder's tab closes or crashes. Holding a lock for as long as the callback's promise is pending is a free leader election with failover.

**By the end you should be able to:**
- implement leader election with a never-resolving Web Locks callback
- explain why this beats a `localStorage` heartbeat for crash detection
- fan out messages from one tab to the others with `BroadcastChannel`
- explain why `BroadcastChannel` does not deliver a message back to the sender's own channel object

**Skills practised:** Web Locks API · BroadcastChannel · leader election · WebSocket lifecycle · cleanup

**Prerequisites:** WebSocket basics, promises, `AbortSignal`.

**Where this shows up in practice:** shared realtime connections in chat and trading UIs, Slack-style notification sockets, SharedWorker-less multi-tab sync (SharedWorker is the alternative, but has patchy mobile support).

**Self-check (answer after solving):**
1. What happens to the lock if the leader tab is killed with no `pagehide`/`unload` handler running?
2. Why must the leader call its own `onTick` callbacks directly rather than waiting for a `BroadcastChannel` message?
3. What would happen to a follower tab that was queued on the lock when you call `close()` on it, and how does `AbortSignal` help?

---

### **Starter**
Project: `one-socket/`. Run `cd one-socket && npm install`, then `npm run server` in one terminal and `npm run dev` in another. Open the dev URL in 3 tabs.

- `server.mjs` is a mock feed (one tick per second) that logs the number of open sockets. Don't edit it.
- `src/main.ts` renders role and price. Don't edit it.
- `src/shared-feed.ts` is where you work. Today every tab opens its own socket (the server log shows `open: 3`), and every tab claims to be `leader`.

```ts
export type Role = "leader" | "follower";
export interface SharedFeed {
  onTick(cb: (tick: Tick) => void): void;   // every tab, once per tick
  onRole(cb: (role: Role) => void): void;
  close(): void;
}
export function createSharedFeed(url: string): SharedFeed
```

---

### **Detailed Requirements**
- Keep the `createSharedFeed` signature. Strict TypeScript, no `any`.
- Elect the leader with `navigator.locks.request("feed-leader", …)`. Only the lock holder opens the WebSocket.
- The leader delivers each tick to its own `onTick` callbacks and posts it on a `BroadcastChannel`; followers deliver ticks received from the channel.
- Report the role via `onRole`: `follower` first, `leader` once the lock is granted.
- When the leader tab closes, a follower becomes the leader and opens the socket. `close()` must release everything (socket, channel, pending lock request).

### **Acceptance Criteria**
- With 3 tabs open, the server log shows exactly one open connection, and all tabs show the same price and sequence number.
- Exactly one tab shows `leader`. Closing it makes another tab show `leader` within a moment, and the server log shows one close and one new connection.
- Ticks keep flowing in the remaining tabs after failover.
- A tab opened later starts as `follower` and receives ticks without opening a socket.

---

### **Edge Cases & Performance Considerations**
- Closing a follower that is still waiting for the lock must not leave a queued request that later grabs leadership for a dead tab (use an `AbortSignal`).
- The leader's WebSocket may drop while the tab stays alive: reconnect from inside the lock callback instead of giving up the lock.
- Stretch goal: after failover, how would you avoid showing a tick gap to followers (e.g. caching the last tick and replying to a "hello" message)?

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright spec that opens multiple pages in one browser context and checks the server's connection count.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
