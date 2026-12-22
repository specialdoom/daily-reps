export interface Article {
  id: string;
  title: string;
  starred: boolean;
}

export interface Api {
  fetchArticles(): Promise<Article[]>;
  setStarred(id: string, starred: boolean): Promise<void>;
  /** Makes the next `setStarred` call reject, without changing anything. */
  failNextSave(): void;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** An in-memory "server". Given: you don't need to change it. */
export function createApi({ readMs = 800, writeMs = 1500 } = {}): Api {
  let rows: Article[] = [
    { id: "a1", title: "Rendering on the web", starred: false },
    { id: "a2", title: "The cost of JavaScript", starred: true },
    { id: "a3", title: "Designing for slow networks", starred: false },
  ];
  let failNext = false;

  return {
    async fetchArticles() {
      // The response reflects the data at the moment the request was made.
      const snapshot = rows.map((row) => ({ ...row }));
      await wait(readMs);
      return snapshot;
    },
    async setStarred(id, starred) {
      const fail = failNext;
      failNext = false;
      await wait(writeMs);
      if (fail) throw new Error("Save failed");
      rows = rows.map((row) => (row.id === id ? { ...row, starred } : row));
    },
    failNextSave() {
      failNext = true;
    },
  };
}
