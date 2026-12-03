import { http, HttpResponse } from "msw";

// Default ("happy path") handlers shared by every test.
export const handlers = [
  http.get("/api/users/:id", ({ params }) =>
    HttpResponse.json({
      id: params.id,
      name: "Ada Lovelace",
      email: "ada@example.com",
    }),
  ),
];
