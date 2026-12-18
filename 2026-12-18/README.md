### **Daily Frontend Challenge: [HTML & Semantics] The Field That Stays Invalid Forever: Cross-Field Validation with `setCustomValidity`**

> **Focus:** native constraint validation for a rule HTML can't express (confirm-password): `setCustomValidity` must be set *and cleared* · **Time box:** ~35 min
> **Format:** Inside an existing app · **Stack:** Hono 5 (`hono@5.0.3`, JSX SSR + `@hono/node-server@2.1.13`) + esbuild 0.28 + TypeScript 5.9, Node 22

#### **Overview**
A signup form uses native validation for `required` and `minlength`, but "confirm password must equal password" has no attribute. The team added `setCustomValidity` on the confirm field, and QA reports that once the passwords mismatch, the form can never be submitted again, even after fixing it.

---

### **What You'll Learn**

**Core concept:** a non-empty custom validity message makes the control invalid until you reset it to `""`; it is not recomputed by the browser, so you must re-evaluate it whenever *either* field it depends on changes.

**By the end you should be able to:**
- Explain why `validity.customError` stays `true` until `setCustomValidity("")` is called.
- Implement a cross-field rule that re-validates when the *other* field changes.
- Wire `validationMessage` into an `aria-describedby` / `aria-live` error region without duplicating the rule.
- Style invalid state with `:user-invalid` so untouched fields don't show errors.

**Skills practised:** Constraint Validation API · `:user-invalid` · accessible error messages · Hono JSX SSR

**Prerequisites:** basic DOM events and HTML form attributes.

**Where this shows up in practice:** every signup, change-password and email-confirmation form; in frameworks it is the same call, usually hidden inside a form library's `setError`.

**Self-check (answer after solving):**
1. Why is it not enough to call `setCustomValidity` only in the confirm field's `input` handler?
2. What does `form.checkValidity()` return while a custom message is set, and what blocks submission?
3. Why must the server still check that the two values match?

---

### **Why Hono?**
Hono is a tiny, Web-Standards-based server framework (runs on Node, Bun, Deno, edge runtimes) with built-in JSX rendering, so a form page and its endpoint fit in one file. See the [Hono docs](https://hono.dev/docs/guides/jsx).

---

### **Starter**
Project: `confirm-password/`. Run `cd confirm-password && npm install && npm run dev`, then open http://localhost:3000.

The server (`src/server.tsx`) renders the form and bundles `src/client.ts` for you; you only edit `src/client.ts`. Current client logic:

```ts
confirmInput.addEventListener("input", () => {
  if (confirmInput.value !== password.value) {
    confirmInput.setCustomValidity("Passwords do not match");
  }
  show(confirmInput, confirmError);
});
password.addEventListener("input", () => show(password, passwordError));
```

Symptom: type `abc12345` / `abc1234`, then fix the confirm field to match: the error stays and submit is blocked.

---

### **Detailed Requirements**
- Confirm field is invalid with the message "Passwords do not match" iff it is non-empty and differs from password; otherwise its custom validity is `""`.
- Re-evaluate when **either** field changes (editing password after confirm is filled must update confirm's state).
- `show()` writes `validationMessage` into the matching error paragraph for both fields; messages clear when valid.
- The form submits (browser posts to `/signup`) only when all fields are valid; keep the native `required`/`minlength` rules, don't reimplement them in JS.
- Extract the rule into one function; no duplicated comparison.

### **Acceptance Criteria**
- Type matching passwords: no error, submit shows "Account created".
- Mismatch: error text appears under confirm and is announced (aria-live); submit is blocked with the native bubble.
- Fix the mismatch by editing either field: error disappears immediately and submit works.
- An untouched confirm field shows no red outline (`:user-invalid`).

---

### **Edge Cases & Performance Considerations**
- Confirm empty while password filled: should show the native "required" message, not the custom one.
- Autofill / paste fills both fields without an `input` event on one of them: consider `change` too.
- Stretch: also call the check on `form` `reset`.

---

### **Interactive Next Steps**
- **(A)** Ask for a Playwright suite for this starter.
- **(B)** Paste your solution for a review of correctness, edge cases, accessibility and performance.
