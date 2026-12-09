import { useFeed } from "./useFeed";

export function App() {
  const { events, status, missed } = useFeed("/events");
  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 420, margin: "2rem auto" }}>
      <h1>Live orders</h1>
      <p data-testid="status">Status: {status}</p>
      <p data-testid="missed">Missed: {missed}</p>
      <ul>
        {events.slice(-15).map((e, i) => (
          <li key={i}>
            #{e.id} {e.text}
          </li>
        ))}
      </ul>
      <p>
        Chaos: <a href="/chaos?mode=drop" target="_blank">drop</a> ·{" "}
        <a href="/chaos?mode=replay" target="_blank">replay</a> ·{" "}
        <a href="/chaos?mode=pause" target="_blank">pause 25s</a>
      </p>
    </main>
  );
}
