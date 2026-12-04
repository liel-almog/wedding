export function getReturnTo(value: unknown) {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    /[\\\s]/.test(value)
  )
    return '/admin'
  try {
    const url = new URL(value, window.location.origin)
    if (
      url.origin === window.location.origin &&
      ['/', '/admin', '/admin/guests'].includes(url.pathname)
    )
      return url.pathname + url.search + url.hash
  } catch {
    /* Use the register when the return address is malformed. */
  }
  return '/admin'
}
