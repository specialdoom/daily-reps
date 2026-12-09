// Mock SSE server. Don't edit.
// - Emits one event per second: `id: <n>` + `data: {"id":n,"text":"..."}`.
// - Keeps the last 20 events. A client that reconnects with `Last-Event-ID`
//   gets the missed events replayed, if they are still in the buffer.
// - If the gap is too large, it sends `event: reset` with a full snapshot instead.
// - GET /chaos?mode=drop   -> closes every open stream (client should reconnect)
//   GET /chaos?mode=pause  -> stops emitting for 25s (events pile up past the buffer)
//   GET /chaos?mode=replay -> next reconnect replays one event the client already has
import http from "node:http";

const BUFFER = 20;
const events = [];
let nextId = 1;
const clients = new Set();
let paused = false;
let replayOverlap = false;

const send = (res, ev) =>
  res.write(`id: ${ev.id}\ndata: ${JSON.stringify(ev)}\n\n`);

setInterval(() => {
  if (paused) { nextId++; events.push({ id: nextId - 1, text: `order #${nextId - 1}` }); events.splice(0, events.length - BUFFER); return; }
  const ev = { id: nextId++, text: `order #${nextId - 1}` };
  events.push(ev);
  events.splice(0, events.length - BUFFER);
  for (const c of clients) send(c, ev);
}, 1000);

http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/chaos") {
    const mode = url.searchParams.get("mode");
    if (mode === "drop") for (const c of clients) c.end();
    if (mode === "pause") { paused = true; for (const c of clients) c.end(); setTimeout(() => (paused = false), 25000); }
    if (mode === "replay") replayOverlap = true;
    res.end(`ok ${mode}\n`);
    return;
  }
  if (url.pathname !== "/events") { res.statusCode = 404; res.end(); return; }
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
  res.write("retry: 1000\n\n");
  const last = Number(req.headers["last-event-id"] ?? "");
  if (Number.isFinite(last) && last > 0) {
    const oldest = events[0]?.id ?? nextId;
    if (last + 1 < oldest) {
      res.write(`event: reset\ndata: ${JSON.stringify({ events: events.slice(-5) })}\n\n`);
    } else {
      const from = replayOverlap ? last : last + 1;
      replayOverlap = false;
      for (const ev of events) if (ev.id >= from) send(res, ev);
    }
  } else {
    for (const ev of events.slice(-5)) send(res, ev);
  }
  clients.add(res);
  req.on("close", () => clients.delete(res));
}).listen(8787, () => console.log("SSE mock on http://localhost:8787/events"));
