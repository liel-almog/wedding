import { parsePhoneNumberFromString } from 'libphonenumber-js/max'
import { z } from 'zod'

const customErrorMessages = {
  alphabet: 'Use English or Hebrew letters only.',
  english: 'Use English letters only.',
  phone: 'Enter a valid phone number, such as +972 52-731-9494.',
  date: 'Enter a valid date.',
  alphanumericHebEn: 'Use English or Hebrew letters and numbers only.',
  enumOption: 'Select a value from the list.',
  invalidCharacters: 'Remove invalid characters from the text.',
} as const

const trimmedString = z.string().trim()
const stringSchema = trimmedString.max(255)
const dateLike = z.union([z.number(), z.string(), z.date()], {
  error: customErrorMessages.date,
})

const longTextRegex = /^[^\0]*$/u
const validRegex = /^[a-zA-Z0-9\u0590-\u05FF.,?!:';"(){}[\]/+\\ \n\t-]*$/u
const hebrewOrEnglishWord = /^(?:[\u05D0-\u05EA0-9]+|[a-z0-9]+)$/i

export const customValidation = {
  alphabet: stringSchema.regex(
    /^[a-zA-Z\u0590-\u05FF() ,.'-]*$/i,
    customErrorMessages.alphabet,
  ),

  english: stringSchema.regex(/^[a-zA-Z]*$/i, customErrorMessages.english),

  url: z.url().trim().max(1000),
  phone: trimmedString.transform((value, ctx) => {
    const phone = parsePhoneNumberFromString(value, {
      extract: false,
    })

    if (!phone || !phone.isValid()) {
      ctx.addIssue({ code: 'custom', message: customErrorMessages.phone })
      return z.NEVER
    }

    return phone.format('E.164')
  }),
  email: z.email(),
  dateLikeToDate: dateLike.pipe(
    z.coerce.date({ error: customErrorMessages.date }),
  ),

  alphanumericHebEn: stringSchema.refine(
    (value) => hebrewOrEnglishWord.test(value.replace(/[-, ]/g, '')),
    customErrorMessages.alphanumericHebEn,
  ),

  enumOption: stringSchema.refine(
    (value) => hebrewOrEnglishWord.test(value.replace(/['\\ /]/g, '')),
    customErrorMessages.enumOption,
  ),

  text: trimmedString.regex(validRegex, customErrorMessages.invalidCharacters),

  longText: trimmedString
    .max(1000)
    .regex(longTextRegex, customErrorMessages.invalidCharacters),
}
