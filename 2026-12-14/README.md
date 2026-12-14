### **Daily Frontend Challenge: [Core Web APIs & Performance] Zero-Copy Pixels: Transferring an `ArrayBuffer` to a Web Worker**

> **Focus:** `postMessage` clones by default; transferring an `ArrayBuffer` moves it without a copy and *detaches* it on the sender · **Time box:** ~40 min
> **Format:** Debug / review · **Stack:** vanilla TypeScript 5.9 (strict) + Vite 8 (`vite@8.4.2`), module Web Worker, no framework

#### **Overview**
An image filter runs in a Web Worker so the UI stays responsive, but every click still hitches. The pixel buffer is 4 MiB and `postMessage` is structured-cloning it in *both* directions. Transferring the buffer fixes the copy cost, and introduces a new rule: after a transfer the sender no longer owns the memory.

---

### **What You'll Learn**

**Core concept:** structured clone copies; a transfer list (`postMessage(msg, [buffer])`) moves ownership of an `ArrayBuffer`, leaving a detached (length 0) buffer behind.

**By the end you should be able to:**
- Explain what structured clone costs for a large typed array, and measure it.
- Transfer a buffer to and from a worker using a transfer list, and reuse it afterwards.
- Predict what a detached buffer looks like (`byteLength === 0`) and why `ImageData` or a typed array over it breaks.
- Design the main-thread code so a buffer is never posted while it is in flight.

**Skills practised:** Web Workers · structured clone · Transferable objects · ownership/ping-pong buffers · `performance.now()`

**Prerequisites:** `new Worker(new URL(…, import.meta.url), { type: "module" })`, typed arrays, `postMessage`.

**Where this shows up in practice:** image/video filters, audio processing, WASM modules, parsing large files off the main thread; also `OffscreenCanvas` and `ReadableStream` transfer.

**Self-check (answer after solving):**
1. Why is `pixels.length` 0 on the main thread right after a transfer, and what throws if you pass that array to `new ImageData(...)`?
2. Why does transferring only *one* direction still leave a copy in the other?
3. In the "Click 5× fast" case, why must you not call `postMessage` five times with the same buffer? What are two valid policies (drop or queue)?

---

### **Starter**

Project: `pixel-worker/`. Run `cd pixel-worker && npm install && npm run dev`.

The page draws a 1024×1024 gradient on a canvas. **Invert** sends the pixels to a worker, which inverts the colours and sends them back; the page shows the round-trip time and the buffer's `byteLength`. **Click 5× fast** calls invert five times in a row.

```ts
// main.ts (excerpt)
function invert(): void {
  started = performance.now();
  // TODO
  worker.postMessage({ pixels });
}
worker.onmessage = (e) => { pixels = e.data.pixels; draw(pixels); /* stats */ };
```

```ts
// worker.ts (excerpt)
const out = new Uint8ClampedArray(pixels.length);
/* …invert into `out`… */
// TODO
self.postMessage({ pixels: out });
```

**Symptoms**
- Every click costs a noticeable round trip even though the filter itself is trivial; the Performance panel shows time in structured clone on both threads.
- Naively adding a transfer list on the main thread alone changes the symptom: the second click throws or draws a blank canvas, and `byteLength` reads `0`.

---

### **Detailed Requirements**
- Find the root cause of the slow round trip and explain it in a short comment.
- Transfer the buffer main → worker (`[pixels.buffer]`) and worker → main, so no 4 MiB copy happens in either direction.
- The worker should invert **in place** on the buffer it received (no `new Uint8ClampedArray` copy) and transfer the same buffer back.
- The main thread keeps exactly one `pixels` array. While a request is in flight it is detached, so `invert()` must not post again. Pick one policy for the burst (ignore extra clicks, or remember one pending request) and say which.
- Keep `strict` TypeScript with no `any`; `npm run build` must pass.

### **Acceptance Criteria**
- Clicking **Invert** repeatedly toggles the image between inverted and original, with no errors in the console.
- After each result, the page shows `buffer byteLength: 4194304`.
- The round-trip time drops clearly compared with the starter (note both numbers).
- **Click 5× fast** neither throws nor leaves the canvas blank, and the final state matches your chosen policy (5 inversions queued = inverted; ignore extras = inverted once).

---

### **Edge Cases & Performance Considerations**
- **Detached buffer:** after `postMessage(msg, [buf])`, any view over `buf` has length 0. Read what you need (e.g. dimensions) *before* posting.
- **Views vs buffers:** you transfer the `ArrayBuffer`, not the typed array; a view onto part of a buffer still detaches the whole buffer.
- **Error path:** if the worker throws, the buffer is lost. Decide how the main thread recovers (e.g. reallocate).

*Stretch goal:* use two buffers (ping-pong) so the canvas can keep showing the last frame while the next is being processed.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright spec that clicks Invert and asserts the `byteLength` and round-trip text.
- **(B)** Paste your solution for a review of correctness, edge cases and performance.
