import { createSearch, type Fetcher } from "./search.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Slow network: shorter queries are slower (broad queries cost more server-side).
const fetcher: Fetcher = async (q) => {
  await sleep(300 - q.length * 80);
  return [`result for "${q}"`];
};

const search = createSearch(fetcher);
search.subscribe((s) => console.log(JSON.stringify(s)));

// The user types "r", "re", "rea" quickly.
search.setQuery("r");
await sleep(20);
search.setQuery("re");
await sleep(20);
search.setQuery("rea");

await sleep(500);
const s = search.getState();
console.log(`\nINPUT SHOWS: "${s.query}"  LIST SHOWS: ${s.results[0]}`);
