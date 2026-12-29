export function focusFirstInvalid(formId: string) {
  // Wait for the controls to be enabled and their errors to render.
  requestAnimationFrame(() => {
    document
      .getElementById(formId)
      ?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ?.focus()
  })
}
