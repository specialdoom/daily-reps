import type { Tick } from "./tick";

export type Role = "leader" | "follower";

export interface SharedFeed {
  /** Called for every tick, in every tab, exactly once per tick. */
  onTick(cb: (tick: Tick) => void): void;
  /** Called whenever this tab becomes leader or follower. */
  onRole(cb: (role: Role) => void): void;
  close(): void;
}

// TODO: today every tab opens its own WebSocket. Make only ONE tab (the leader)
// hold the socket and share ticks with the others; if the leader goes away,
// another tab must take over.
export function createSharedFeed(url: string): SharedFeed {
  const tickCbs: Array<(t: Tick) => void> = [];
  const roleCbs: Array<(r: Role) => void> = [];
  const ws = new WebSocket(url);
  ws.onmessage = (e) => {
    const tick = JSON.parse(String(e.data)) as Tick;
    tickCbs.forEach((cb) => cb(tick));
  };
  queueMicrotask(() => roleCbs.forEach((cb) => cb("leader")));
  return {
    onTick: (cb) => void tickCbs.push(cb),
    onRole: (cb) => void roleCbs.push(cb),
    close: () => ws.close(),
  };
}
