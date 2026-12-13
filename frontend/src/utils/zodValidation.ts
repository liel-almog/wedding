import { isValidPhoneNumber } from 'libphonenumber-js/max'
import { z } from 'zod'

export const errorMessages = {
  url: 'כתובת ה-URL מכילה נתיב לא חוקי',
  mongoId: 'צריך להיות מזהה יחודי תקין',
  date: 'פורמט תאריך לא תקין',
  minNumber: 'חייב להיות מעל או שווה ל',
  maxNumber: 'חייב להיות עד',
  numberString: 'חייב להיות מספר חיובי/שלילי/שלם/עשרוני',
  fixedNumber: 'חייב להיות מספר שלם',
  phone: 'מספר טלפון לא תקין',
  positive: 'חייב להיות מספר חיובי',
  idNumber: 'תעודת זהות לא תקינה',
  required: 'חובה להזין ערך בשדה זה',
  enumOption: 'יש לבחור ערך מהרשימה',
  alphabet: 'צריך להיות אותיות באנגלית או בעברית בלבד',
  english: 'צריך להיות אותיות באנגלית בלבד',
  israeliID: 'מספר תעודת זהות אינו תקין',
  localPhone: 'מספר טלפון אינו תקין',
  email: 'האימייל אינו תקין',
  alphanumericHebEn: 'חייב להיות טקסט בעברית או אנגלית, יכול להכיל גם מספרים',
  longText: 'יש להסיר תווים מיוחדים מהטקסט',
  text: "חייב להיות טקסט תקין, ללא סימנים מיוחדים (@,#,%,&,$,*,^,+,=,<,>,~,`,|,',/,_)",
}

export class ValidationError extends Error {
  public name = 'ValidationError'

  public inner: Array<{ path: string; message: string }> = []

  public constructor(message: string) {
    super(message)
  }
}

const stringSchema = z.string().trim().max(255)
const dateLike = z.union([z.number(), z.string(), z.date()])

const longTextRegex = /^[^\0]*$/u
const validRegex = /^[a-zA-Z0-9\u0590-\u05FF.,?!:';"(){}[\]/+\\ \n\t-]*$/u
const hebrewOrEnglishWord = /^(?:[\u05D0-\u05EA0-9]+|[a-z0-9]+)$/i

export const customValidation = {
  alphabet: stringSchema.regex(
    /^[a-zA-Z\u0590-\u05FF() ,.'-]*$/i,
    errorMessages.alphabet,
  ),

  english: stringSchema.regex(/^[a-zA-Z]*$/i, errorMessages.english),

  url: z.url().trim().max(1000),
  phone: z
    .e164({ error: errorMessages.phone, abort: true })
    .refine((number) => isValidPhoneNumber(number), {
      error: errorMessages.phone,
    }),

  email: z.email({ error: errorMessages.email }),
  dateLikeToDate: dateLike.pipe(z.coerce.date({ error: errorMessages.date })),

  alphanumericHebEn: stringSchema.refine(
    (value) => hebrewOrEnglishWord.test(value.replace(/[-, ]/g, '')),
    errorMessages.alphanumericHebEn,
  ),

  enumOption: stringSchema.refine(
    (value) => hebrewOrEnglishWord.test(value.replace(/['\\ /]/g, '')),
    errorMessages.enumOption,
  ),

  text: stringSchema.regex(validRegex, errorMessages.text),

  longText: z
    .string()
    .trim()
    .max(1000)
    .regex(longTextRegex, errorMessages.longText),
}

export const customErrorMap: z.core.$ZodErrorMap = (issue) => {
  switch (issue.code) {
    case 'invalid_type':
      if (issue.input === undefined) return errorMessages.required
      if (issue.expected === 'date') return errorMessages.date
      return `סוג הערך שגוי, הסוג הרצוי הוא ${issue.expected}`
    case 'invalid_value':
      return errorMessages.enumOption
    case 'too_big':
      return errorMessages.maxNumber
    case 'too_small':
      return errorMessages.minNumber
  }
}
