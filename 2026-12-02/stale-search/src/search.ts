export type Fetcher = (query: string) => Promise<string[]>;

export interface SearchState {
  query: string;
  loading: boolean;
  results: string[];
  error: string | null;
}

export interface Search {
  /** Called on every keystroke. */
  setQuery(query: string): void;
  getState(): SearchState;
  subscribe(listener: (state: SearchState) => void): () => void;
}

export function createSearch(fetcher: Fetcher): Search {
  let state: SearchState = { query: "", loading: false, results: [], error: null };
  const listeners = new Set<(s: SearchState) => void>();

  const set = (patch: Partial<SearchState>) => {
    state = { ...state, ...patch };
    listeners.forEach((l) => l(state));
  };

  return {
    setQuery(query) {
      set({ query, loading: true, error: null });
      fetcher(query)
        .then((results) => set({ results, loading: false }))
        .catch((e: Error) => set({ error: e.message, loading: false }));
    },
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
