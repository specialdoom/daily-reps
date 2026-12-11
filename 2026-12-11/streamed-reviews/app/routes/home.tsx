import { Link } from "react-router";

export default function Home() {
  return (
    <main>
      <h1>Shop</h1>
      <ul>
        <li><Link to="/products/1">Mechanical keyboard</Link></li>
        <li><Link to="/products/2">Ergonomic mouse</Link></li>
        <li><Link to="/products/3">Reviews always fail (product 3)</Link></li>
      </ul>
    </main>
  );
}
