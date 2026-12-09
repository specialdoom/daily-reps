import { useEffect, useState } from "react";

export interface FeedEvent {
  id: number;
  text: string;
}

export interface FeedState {
  events: FeedEvent[]; // oldest first, newest last
  status: "connecting" | "open" | "reconnecting";
  /** Number of events we know we missed and could not recover. */
  missed: number;
}

// TODO: today every message is appended as-is. Make the feed correct across
// reconnects (see README).
export function useFeed(url: string): FeedState {
  const [state, setState] = useState<FeedState>({ events: [], status: "connecting", missed: 0 });

  useEffect(() => {
    const es = new EventSource(url);
    es.onopen = () => setState((s) => ({ ...s, status: "open" }));
    es.onerror = () => setState((s) => ({ ...s, status: "reconnecting" }));
    es.onmessage = (m) => {
      const ev = JSON.parse(m.data) as FeedEvent;
      setState((s) => ({ ...s, events: [...s.events, ev] }));
    };
    return () => es.close();
  }, [url]);

  return state;
}
