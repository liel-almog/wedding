export function getErrorMessage(error: unknown): string | undefined {
  if (typeof error === 'string') return error === '' ? undefined : error
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const { message } = error
    if (typeof message === 'string' && message !== '') return message
  }
  return undefined
}

export function getErrorMessages(errors: readonly unknown[]): string[] {
  const messages = new Set<string>()
  for (const error of errors) {
    const message = getErrorMessage(error)
    if (message !== undefined) messages.add(message)
  }
  return [...messages]
}

export function getFirstErrorMessage(errors: readonly unknown[]): string {
  for (const error of errors) {
    const message = getErrorMessage(error)
    if (message !== undefined) return message
  }
  return ''
}
