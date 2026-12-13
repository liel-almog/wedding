export function focusFirstInvalidField(root: ParentNode): boolean {
  const invalid = root.querySelector<HTMLElement>('[aria-invalid="true"]')
  if (!invalid) return false
  invalid.focus()
  return true
}
