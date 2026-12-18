export {};

const form = document.querySelector<HTMLFormElement>("#signup")!;
const password = form.querySelector<HTMLInputElement>("#password")!;
const confirmInput = form.querySelector<HTMLInputElement>("#confirm")!;
const confirmError = form.querySelector<HTMLElement>("#confirm-error")!;
const passwordError = form.querySelector<HTMLElement>("#password-error")!;

// Show the browser's own message for a field in its error paragraph.
function show(input: HTMLInputElement, target: HTMLElement): void {
  target.textContent = input.validationMessage;
}

// TODO: make the confirm field invalid (with a custom message) while it differs
// from the password, and valid again as soon as they match.
confirmInput.addEventListener("input", () => {
  if (confirmInput.value !== password.value) {
    confirmInput.setCustomValidity("Passwords do not match");
  }
  show(confirmInput, confirmError);
});

password.addEventListener("input", () => show(password, passwordError));

form.addEventListener("submit", (e) => {
  if (!form.checkValidity()) {
    e.preventDefault();
    form.reportValidity();
  }
});
