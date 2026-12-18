import { z } from 'zod'

export const apiValidationErrorSchema = z.object({
  message: z.string(),
  errors: z.array(
    z.object({
      path: z.string(),
      code: z.string(),
      params: z.record(z.string(), z.string()).optional(),
      message: z.string(),
    }),
  ),
})

type ApiValidationIssue = z.infer<
  typeof apiValidationErrorSchema
>['errors'][number]

export class ApiValidationError extends Error {
  constructor(
    message: string,
    public readonly issues: ApiValidationIssue[],
  ) {
    super(message)
    this.name = 'ApiValidationError'
  }
}
