### **Daily Frontend Challenge: [Modern JS/TS] One Event Map, Zero Wrong Payloads: A Typed Event Emitter**

> **Focus:** deriving listener and `emit` signatures from one event-map type using tuple args and indexed generics · **Time box:** ~40 min
> **Format:** Library · **Stack:** vanilla TypeScript 5.9 (strict) + Vitest 5 (`vitest@5.1.2`), Node 22

#### **Overview**
Every app has an event bus, and most are typed as `(event: string, ...args: any[])`. Then someone emits `"resize"` with one number instead of two and nothing complains until production. Build a tiny emitter where a single type describes all events, and the compiler rejects any wrong event name, argument count or argument type, with no casts at the call site.

---

### **What You'll Learn**

**Core concept:** one `E` type parameter drives three method signatures: `K extends keyof E` picks the event, and `E[K]` is a tuple that is spread into both the listener parameters and `emit`'s rest parameters.

**By the end you should be able to:**
- Implement a generic class whose methods are typed from a single event map.
- Explain why a tuple (`[w: number, h: number]`) models payloads better than one object or a union.
- Write type-level tests with `// @ts-expect-error` and `expectTypeOf`.
- Keep the runtime correct when listeners unsubscribe during an `emit`.

**Skills practised:** generics · indexed access types · tuple rest parameters · mapped-type constraints · type-level testing

**Prerequisites:** generics with `extends` constraints, `keyof`, the idea of rest parameters.

**Where this shows up in practice:** `mitt`, `nanoevents` and Node's `EventEmitter` typings; typed `postMessage` wrappers and app-wide analytics buses.

**Self-check (answer after solving):**
1. Why is `E extends EventMap<E>` needed, and what breaks if you write `E extends Record<string, unknown[]>` and pass an `interface`?
2. Why does `emit("tick")` compile when `tick: []`, but `emit("login")` fail when `login: [user: string]`?
3. Where could an unsound `any` sneak in if you stored listeners in a `Map<keyof E, Function[]>`, and how do you contain it to one place?

---

### **Starter**
The project lives in `typed-emitter/`:

```bash
cd typed-emitter && npm install && npm run typecheck
```

`src/emitter.ts` has the given types and three stubbed methods (`throw new Error("TODO")`). Tests are not included; ask for them via Next Step (A).

```ts
export type EventMap<E> = { [K in keyof E]: unknown[] };
export type Listener<A extends unknown[]> = (...args: A) => void;
export type Unsubscribe = () => void;

export class TypedEmitter<E extends EventMap<E>> {
  on<K extends keyof E>(event: K, listener: Listener<E[K]>): Unsubscribe;
  once<K extends keyof E>(event: K, listener: Listener<E[K]>): Unsubscribe;
  emit<K extends keyof E>(event: K, ...args: E[K]): boolean;
}
```

The intended usage:

```ts
interface AppEvents {
  login: [user: string];
  resize: [width: number, height: number];
  tick: [];
}
const bus = new TypedEmitter<AppEvents>();
bus.on("resize", (w, h) => console.log(w * h)); // w and h inferred as number
bus.emit("tick");                               // no args needed
bus.emit("resize", 800, 600);
```

---

### **Detailed Requirements**
- `on(event, listener)` registers the listener and returns an `Unsubscribe`. Listener parameter types are inferred from `E[K]`.
- `once(event, listener)` runs the listener at most once, then removes itself. Its `Unsubscribe` also works before it fires.
- `emit(event, ...args)` calls listeners in registration order with `args` and returns `true` if at least one listener ran. Arguments are type-checked against `E[K]`.
- Registering the same function twice calls it twice, and each `Unsubscribe` removes only its own registration. Calling an `Unsubscribe` twice is harmless.
- **Types must reject (verify with `// @ts-expect-error`):** an unknown event name, a missing or extra argument, a wrong argument type, and a listener whose parameters don't match the payload. Only one `any`/`as` cast is acceptable, and only inside the class where listeners are stored.

---

### **Edge Cases & Performance Considerations**
- A listener that unsubscribes itself (or another listener) during `emit` must not cause a listener to be skipped. Iterate over a snapshot.
- A listener added during `emit` is not called by that same `emit`.
- `emit` for an event with no listeners must not allocate a bucket, and empty buckets should be deleted when the last listener leaves, so a long-lived bus doesn't leak keys.

**Stretch:** add `off(event, listener)` that removes the most recently added registration of that function, still fully typed.

---

### **Interactive Next Steps**
- **(A)** Ask for a Vitest suite (runtime tests plus type tests).
- **(B)** Paste your solution for a review of correctness, edge cases and type soundness.
