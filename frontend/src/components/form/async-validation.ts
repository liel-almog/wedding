export const defaultAsyncDebounceMs = 400

export interface AsyncFieldCheckArgs<TValue> {
  value: TValue
  signal: AbortSignal
}

export type AsyncFieldCheck<TValue> = (
  args: AsyncFieldCheckArgs<TValue>,
) => Promise<string | undefined>

export interface AsyncFieldValidators<TValue> {
  onChangeAsync: (args: {
    value: TValue
    signal: AbortSignal
  }) => Promise<string | undefined>
  onChangeAsyncDebounceMs: number
}

export function asyncFieldValidators<TValue>(
  check: AsyncFieldCheck<TValue>,
  debounceMs: number = defaultAsyncDebounceMs,
): AsyncFieldValidators<TValue> {
  return {
    onChangeAsync: async ({ value, signal }) => {
      const message = await check({ value, signal })
      return signal.aborted ? undefined : message
    },
    onChangeAsyncDebounceMs: debounceMs,
  }
}
