import { useQuery } from "@tanstack/react-query";
import type { Api } from "./api";
import { articlesKey, useToggleStar } from "./useToggleStar";

export function App({ api }: { api: Api }) {
  const articles = useQuery({ queryKey: articlesKey, queryFn: () => api.fetchArticles() });
  const { toggle, errorMessage } = useToggleStar(api);

  return (
    <main>
      <h1>Reading list</h1>
      <p>
        <button type="button" onClick={() => void articles.refetch()}>
          Refresh
        </button>{" "}
        <button type="button" onClick={() => api.failNextSave()}>
          Fail the next save
        </button>
      </p>
      {errorMessage && <p role="alert">{errorMessage}</p>}
      {articles.isPending ? (
        <p>Loading…</p>
      ) : (
        <ul>
          {articles.data?.map(({ id, title, starred }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={starred}
                aria-label={`Star ${title}`}
                onClick={() => toggle({ id, starred: !starred })}
              >
                {starred ? "★" : "☆"}
              </button>{" "}
              {title}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
