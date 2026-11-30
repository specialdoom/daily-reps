import { createSharedFeed } from "./shared-feed";

const feed = createSharedFeed("ws://localhost:8787");
const role = document.querySelector<HTMLElement>("#role")!;
const price = document.querySelector<HTMLElement>("#price")!;
const log = document.querySelector<HTMLUListElement>("#log")!;

feed.onRole((r) => (role.textContent = r));
feed.onTick((t) => {
  price.textContent = t.price.toFixed(2);
  const li = document.createElement("li");
  li.textContent = `#${t.seq} → ${t.price.toFixed(2)}`;
  log.prepend(li);
  while (log.children.length > 10) log.lastElementChild!.remove();
});

addEventListener("pagehide", () => feed.close());
