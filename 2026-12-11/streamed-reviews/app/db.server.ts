// Fake data layer. Do not edit: this is "the database".
export type Product = { id: string; name: string; price: number };
export type Review = { id: number; author: string; text: string };

const PRODUCTS: Record<string, Product> = {
  "1": { id: "1", name: "Mechanical keyboard", price: 129 },
  "2": { id: "2", name: "Ergonomic mouse", price: 79 },
  "3": { id: "3", name: "Flaky-reviews gadget", price: 19 },
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Fast: ~50 ms. Resolves to undefined for an unknown id. */
export async function getProduct(id: string): Promise<Product | undefined> {
  await sleep(50);
  return PRODUCTS[id];
}

/** Slow: ~2000 ms. Rejects for product "3". */
export async function getReviews(id: string): Promise<Review[]> {
  await sleep(2000);
  if (id === "3") throw new Error("reviews service unavailable");
  return [
    { id: 1, author: "Ana", text: "Great build quality." },
    { id: 2, author: "Bo", text: "Worth the price." },
  ];
}
