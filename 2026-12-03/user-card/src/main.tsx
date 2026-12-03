import { createRoot } from "react-dom/client";
import { UserCard } from "./UserCard";

// In the browser there is no backend: `npm run dev` will show the error state.
// The component is meant to be exercised through its tests.
createRoot(document.getElementById("root")!).render(<UserCard userId="42" />);
