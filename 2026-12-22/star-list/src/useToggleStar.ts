import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { Api, Article } from "./api";

export const articlesKey = ["articles"] as const;

export interface StarChange {
  id: Article["id"];
  starred: boolean;
}

export function useToggleStar(api: Api) {
  const queryClient = useQueryClient();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // TODO: the star should not wait for the server.
  const mutation = useMutation({
    mutationFn: ({ id, starred }: StarChange) => api.setStarred(id, starred),
    onError: (_error, { id }) => {
      const title = queryClient
        .getQueryData<Article[]>(articlesKey)
        ?.find((article) => article.id === id)?.title;
      setErrorMessage(`Couldn't save "${title ?? id}". Please try again.`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: articlesKey }),
  });

  return {
    toggle(change: StarChange) {
      setErrorMessage(null);
      mutation.mutate(change);
    },
    errorMessage,
  };
}
