import { useRender } from '@base-ui/react/use-render'
import type { ChangeEvent } from 'react'
import { useEffect, useState } from 'react'
import { useDebounceCallback, useEventCallback } from 'usehooks-ts'
import { Input } from './input'

type DebounceInputValue = string

interface DebouncedInputProps extends Omit<
  useRender.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange'
> {
  value: DebounceInputValue
  delay?: number
  onValueChange: (value: DebounceInputValue) => void
}

export function DebouncedInput({
  render = <Input />,
  ref,
  value,
  delay = 300,
  onValueChange,
  ...props
}: DebouncedInputProps) {
  const [draft, setDraft] = useState(value)
  const handleChange = useEventCallback(onValueChange)
  const debouncedChange = useDebounceCallback(handleChange, delay)

  useEffect(() => {
    setDraft(value)
    return () => debouncedChange.cancel()
  }, [value, debouncedChange])

  return useRender({
    render,
    ref,
    props: {
      ...props,
      value: draft,
      onChange(event: ChangeEvent<HTMLInputElement>) {
        const nextValue = event.target.value
        setDraft(nextValue)
        debouncedChange(nextValue)
        if (!nextValue) debouncedChange.flush()
      },
    },
  })
}
