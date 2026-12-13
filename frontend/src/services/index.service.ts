import axios from 'axios'
import { ZodError, z } from 'zod'
import { ApiError } from './api-error'

const apiOrigin = (
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? 'http://127.0.0.1:8080' : '')
).replace(/\/+$/, '')
const baseURL = (
  import.meta.env.VITE_API_BASE_URL ?? `${apiOrigin}/api`
).replace(/\/+$/, '')

export const apiInstance = axios.create({ baseURL, timeout: 15_000 })

const apiErrorSchema = z.object({
  message: z.string().optional(),
  error: z.string().optional(),
})

export function errorHelper(error: unknown, fallbackMessage?: string): Error {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      const { status, data } = error.response
      const parsed = status < 500 ? apiErrorSchema.safeParse(data) : undefined
      const message = parsed?.success
        ? (parsed.data.message ?? parsed.data.error)
        : undefined

      return new ApiError(
        message ||
          fallbackMessage ||
          'The server could not process the request.',
        status,
      )
    } else if (!axios.isCancel(error)) {
      error.message =
        error.code === axios.AxiosError.ECONNABORTED ||
        error.code === axios.AxiosError.ETIMEDOUT
          ? 'The request timed out. Please try again.'
          : 'Could not reach the server. Check your connection and try again.'
    }

    return new ApiError(error.message)
  }

  if (error instanceof ZodError) return error

  return new Error(
    fallbackMessage ||
      (error instanceof Error && error.message) ||
      'An unexpected error occurred. Please try again.',
    { cause: error },
  )
}

export function parseResponse<TSchema extends z.ZodType>(
  schema: TSchema,
  data: unknown,
): z.output<TSchema> {
  const parsed = schema.safeParse(data)
  if (!parsed.success) {
    throw new Error(
      'The server returned an invalid response. Please try again.',
    )
  }

  return parsed.data
}
