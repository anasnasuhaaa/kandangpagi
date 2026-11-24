export function focusFormError(form: HTMLFormElement) {
  requestAnimationFrame(() => {
    const error = form.querySelector<HTMLElement>(
      "input[aria-invalid=true]:not([type=hidden]), textarea[aria-invalid=true], button[aria-invalid=true], select[aria-invalid=true]",
    ) ?? form.querySelector<HTMLElement>("[role=alert][tabindex]");
    error?.focus({ preventScroll: true });
    error?.scrollIntoView({ block: "nearest" });
  });
}
