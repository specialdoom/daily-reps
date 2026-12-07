import Alpine from "alpinejs";

// Starter: each button is its own tab stop and arrow keys do nothing.
Alpine.data("toolbar", () => ({
  toggle(button: HTMLButtonElement) {
    const on = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!on));
  },
  // TODO: roving tabindex + arrow-key navigation goes here
}));

Alpine.start();
