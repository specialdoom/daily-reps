/** Maps an event name to the tuple of arguments its listeners receive. */
export type EventMap<E> = { [K in keyof E]: unknown[] };

export type Listener<A extends unknown[]> = (...args: A) => void;
export type Unsubscribe = () => void;

export class TypedEmitter<E extends EventMap<E>> {
  // TODO: choose your internal storage

  on<K extends keyof E>(event: K, listener: Listener<E[K]>): Unsubscribe {
    throw new Error("TODO");
  }

  once<K extends keyof E>(event: K, listener: Listener<E[K]>): Unsubscribe {
    throw new Error("TODO");
  }

  /** Returns true if at least one listener was called. */
  emit<K extends keyof E>(event: K, ...args: E[K]): boolean {
    throw new Error("TODO");
  }
}
