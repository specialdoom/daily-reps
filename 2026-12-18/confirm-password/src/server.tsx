import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { build } from "esbuild";

const app = new Hono();

// Bundle the client script once at startup and serve it from memory.
const result = await build({
  entryPoints: ["src/client.ts"],
  bundle: true,
  format: "esm",
  write: false,
  sourcemap: "inline",
});
const clientJs = result.outputFiles[0]!.text;

app.get("/client.js", (c) => c.body(clientJs, 200, { "Content-Type": "text/javascript" }));

app.get("/", (c) =>
  c.html(
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Sign up</title>
        <style>{`
          body { font: 16px system-ui; max-width: 24rem; margin: 3rem auto; padding: 0 1rem; }
          label { display: block; margin-top: 1rem; font-weight: 600; }
          input { display: block; width: 100%; padding: .5rem; box-sizing: border-box; }
          input:user-invalid { outline: 2px solid #c0392b; }
          .error { color: #c0392b; font-size: .875rem; min-height: 1.25rem; margin: .25rem 0 0; }
          button { margin-top: 1.5rem; padding: .6rem 1.2rem; }
        `}</style>
      </head>
      <body>
        <h1>Create account</h1>
        <form id="signup" method="post" action="/signup">
          <label for="password">Password</label>
          <input id="password" name="password" type="password" required minlength={8} autocomplete="new-password" aria-describedby="password-error" />
          <p id="password-error" class="error"></p>

          <label for="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" required autocomplete="new-password" aria-describedby="confirm-error" />
          <p id="confirm-error" class="error" aria-live="polite"></p>

          <button type="submit">Sign up</button>
        </form>
        <p id="status" role="status"></p>
        <script type="module" src="/client.js"></script>
      </body>
    </html>,
  ),
);

app.post("/signup", async (c) => {
  const body = await c.req.parseBody();
  if (body.password !== body.confirm) return c.text("Passwords do not match", 400);
  return c.text("Account created");
});

serve({ fetch: app.fetch, port: 3000 }, (i) => console.log(`http://localhost:${i.port}`));
