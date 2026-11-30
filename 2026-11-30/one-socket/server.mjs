// Mock server: one price tick per second. Logs how many sockets are open.
import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 8787 });
let seq = 0;
let price = 100;

wss.on("connection", (ws) => {
  console.log(`+ connection (open: ${wss.clients.size})`);
  ws.on("close", () => console.log(`- closed (open: ${wss.clients.size})`));
});

setInterval(() => {
  price = Math.round((price + (Math.random() - 0.5) * 2) * 100) / 100;
  const msg = JSON.stringify({ seq: ++seq, price });
  for (const c of wss.clients) c.send(msg);
}, 1000);

console.log("mock feed on ws://localhost:8787");
