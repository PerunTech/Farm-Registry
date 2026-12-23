export const PROMPT_TYPES = {
  current: { granularity: 'day', format: 'DD.MM.YYYY', fields: [{ name: 'date' }] },
  daily: { granularity: 'day', format: 'DD.MM.YYYY', fields: [{ name: 'date', label: 'date' }] },
  monthly: { granularity: 'month', format: 'MM-YYYY', fields: [{ name: 'month', label: 'month' }] },
  yearly: { granularity: 'year', format: 'YYYY', fields: [{ name: 'year', label: 'year' }] },
  'from-to': {
    granularity: 'day',
    format: 'DD.MM.YYYY',
    fields: [{ name: 'dateFrom', label: 'date_from' }, { name: 'dateTo', label: 'date_to' }],
  },
}

// A placeholder the menu configuration left unset, e.g. %PROMPT_KEY%
export const isSet = (value) => typeof value === 'string' && value !== '' && !/^%\w+%$/.test(value)

export const pad = (value) => String(value).padStart(2, '0')

export const formatDateParts = (parts, format) => format
  .replace('YYYY', parts.YYYY)
  .replace('MM', parts.MM)
  .replace('DD', parts.DD)

export const isComplete = (parts, granularity) => {
  if (!parts || !/^\d{4}$/.test(parts.YYYY || '')) return false
  if (granularity !== 'year' && !parts.MM) return false
  if (granularity === 'day' && !parts.DD) return false
  return true
}

export const sortKey = (parts) => `${parts.YYYY}${parts.MM}${parts.DD}`

/** The prompt type of a button with the names its values are sent under, or nothing. */
export const getPrompt = (el) => {
  const prompt = isSet(el.promptType) && PROMPT_TYPES[el.promptType]
  if (!prompt) return undefined
  if (!isSet(el.promptKey) || prompt.fields.length > 1) return prompt
  return { ...prompt, fields: [{ ...prompt.fields[0], name: el.promptKey }] }
}

/** The params of the picked values, or the label code of what is wrong with them. */
export const collectParams = (prompt, values) => {
  const { fields, granularity, format } = prompt
  if (fields.some(field => !isComplete(values[field.name], granularity))) return { error: 'print_prompt_required' }
  if (fields.length === 2 && sortKey(values[fields[0].name]) > sortKey(values[fields[1].name])) {
    return { error: 'print_prompt_invalid_range' }
  }
  const params = {}
  fields.forEach(field => {
    params[field.name] = formatDateParts(values[field.name], format)
  })
  return { params }
}
