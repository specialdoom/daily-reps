### **Daily Frontend Challenge: [Real-time] No Gaps, No Duplicates: Resuming an SSE Stream with `Last-Event-ID`**

> **Focus:** making a reconnecting `EventSource` feed exactly-once and gap-aware (dedupe by id, detect gaps, handle a server `reset`) · **Time box:** ~45 min
> **Format:** Real-time app · **Stack:** React 19 (`react@19.3.1`) + TypeScript 5.9 + Vite 8 (`vite@8.4.2`), Node 22 mock SSE server

#### **Overview**
Your live orders panel runs on Server-Sent Events. Networks drop, laptops sleep, and `EventSource` quietly reconnects, but "reconnected" is not "correct": the server may replay an event you already rendered, or the outage may be longer than the server's replay buffer so events are lost for good. A trustworthy live UI shows each event once, in order, and says so honestly when it could not recover.

---

### **What You'll Learn**

**Core concept:** the stream's event `id` is the contract. The browser echoes the last id in `Last-Event-ID` on reconnect, but the client still has to enforce exactly-once and in-order delivery itself, using ids to drop duplicates, spot gaps and accept a server-driven resync.

**By the end you should be able to:**
- explain what `id:`, `retry:` and `Last-Event-ID` do in the SSE protocol
- implement idempotent event application keyed by a monotonic id
- detect a gap in a sequence and report it instead of hiding it
- handle a custom named SSE event (`reset`) that replaces client state

**Skills practised:** Server-Sent Events · reconnection · idempotency · sequence numbers · React effects and state

**Prerequisites:** `EventSource` basics, `useEffect`, functional `setState`.

**Where this shows up in practice:** live dashboards, notification feeds and order trackers; the same ideas appear in WebSocket resume tokens, Kafka offsets and CRDT sync.

**Self-check (answer after solving):**
1. Who sends `Last-Event-ID`, and what happens if the server never sets `id:`?
2. Why is dedupe by id safer than "skip if equal to the last item"?
3. After a `reset`, why must the client replace its list instead of appending?

---

### **Starter**
Project: `live-feed/`. Run `cd live-feed && npm install`, then `npm run server` in one terminal and `npm run dev` in another. Open the dev URL.

- `server.mjs` is a mock SSE server (one event per second, ids ascending, last 20 events buffered). Don't edit it. The page has links to trigger chaos: `drop` (close the stream), `replay` (next reconnect re-sends an event you already have), `pause` (25 s outage, longer than the buffer).
- `src/App.tsx` renders the feed. Don't edit it.
- `src/useFeed.ts` is where you work. Today it appends every message blindly.

```ts
export interface FeedEvent { id: number; text: string }
export interface FeedState {
  events: FeedEvent[];                 // oldest first
  status: "connecting" | "open" | "reconnecting";
  missed: number;                      // events known lost and unrecoverable
}
export function useFeed(url: string): FeedState
```

Server protocol: normal events are `id: n` + JSON `data`. If your gap is bigger than its buffer, it sends `event: reset` with `data: {"events": FeedEvent[]}` (a fresh snapshot) instead of replaying.

---

### **Detailed Requirements**
- Keep the `useFeed` signature. Strict TypeScript, no `any`.
- Apply each event at most once: ignore any event whose id is `<=` the highest id already applied.
- If an incoming id is greater than `lastId + 1`, count the difference in `missed` (a gap the server did not fill), then still append the event.
- On a `reset` event, replace `events` with the snapshot, and add to `missed` the number of ids skipped between the old last id and the snapshot's first id.
- Close the `EventSource` on unmount; `status` is `reconnecting` after an error and `open` again after `onopen`.

### **Acceptance Criteria**
- Click `drop`: status flips to `reconnecting`, then `open`; no id appears twice and none is skipped.
- Click `replay` then `drop`: the replayed event does not show up a second time.
- Click `pause 25s`: after recovery the list is the server's snapshot and `Missed` is roughly the number of seconds you were away minus the snapshot size, never `0`.
- Ids in the list are strictly increasing at all times.

---

### **Edge Cases & Performance Considerations**
- React 19 StrictMode / effect re-runs in dev must not leave a stale `EventSource` open or double-apply events.
- The first connection has no `Last-Event-ID`: the server sends the last 5 events, which must not count as `missed` (the first applied event defines the baseline).
- Keep the rendered list bounded (stretch goal: cap `events` at 100 without breaking the dedupe watermark).

---

### **Interactive Next Steps**
- **(A)** Ask for a Vitest suite or a Playwright spec for this challenge.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
