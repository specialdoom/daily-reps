import { useEffect, useState } from "react";

export type User = { id: string; name: string; email: string };

type State =
  | { status: "loading" }
  | { status: "success"; user: User }
  | { status: "error"; message: string };

async function fetchUser(id: string, signal: AbortSignal): Promise<User> {
  const res = await fetch(`/api/users/${id}`, { signal });
  if (res.status === 404) throw new Error("User not found");
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as User;
}

export function UserCard({ userId }: { userId: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: "loading" });
    fetchUser(userId, controller.signal)
      .then((user) => setState({ status: "success", user }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          status: "error",
          message: err instanceof Error ? err.message : "Unknown error",
        });
      });
    return () => controller.abort();
  }, [userId, attempt]);

  if (state.status === "loading") return <p role="status">Loading…</p>;
  if (state.status === "error") {
    return (
      <div role="alert">
        <p>{state.message}</p>
        <button onClick={() => setAttempt((a) => a + 1)}>Retry</button>
      </div>
    );
  }
  return (
    <article>
      <h2>{state.user.name}</h2>
      <p>{state.user.email}</p>
    </article>
  );
}
