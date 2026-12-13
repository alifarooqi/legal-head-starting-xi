/** Id for a player created at runtime, namespaced so it never collides with roster ids. */
export function createCustomPlayerId(): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2, 10)
  return `custom-${random}`
}
