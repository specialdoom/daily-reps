import { getProduct, getReviews } from "../db.server";
import type { Route } from "./+types/product";

export async function loader({ params }: Route.LoaderArgs) {
  const product = await getProduct(params.id);
  if (!product) throw new Response("Not found", { status: 404 });

  // TODO: the page currently waits ~2 s for reviews before sending ANY HTML.
  const reviews = await getReviews(params.id);

  return { product, reviews };
}

export default function Product({ loaderData }: Route.ComponentProps) {
  const { product, reviews } = loaderData;
  return (
    <main>
      <h1>{product.name}</h1>
      <p>${product.price}</p>
      <h2>Reviews</h2>
      {reviews.map((r) => (
        <div className="review" key={r.id}>
          <strong>{r.author}</strong>: {r.text}
        </div>
      ))}
    </main>
  );
}
