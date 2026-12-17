import { describe, expect, it } from 'vitest'
import {
  collectParams,
  formatDateParts,
  getPrompt,
  isComplete,
  isSet,
  pad,
  sortKey,
} from '../../../frontend/components/DynamicRegistry/printPrompt'

const date = (DD, MM, YYYY) => ({ YYYY, MM, DD })

describe('isSet', () => {
  it.each(['date', '50%', '%A% B'])('takes %j as a configured value', (value) => {
    expect(isSet(value)).toBe(true)
  })

  it.each(['%PROMPT_KEY%', '', undefined, null, 5])('takes %j as unset', (value) => {
    expect(isSet(value)).toBe(false)
  })
})

describe('pad', () => {
  it.each([
    [3, '03'],
    ['3', '03'],
    [12, '12'],
    ['12', '12'],
  ])('turns %j into %j', (value, expected) => {
    expect(pad(value)).toBe(expected)
  })
})

describe('formatDateParts', () => {
  it.each([
    ['DD.MM.YYYY', '07.03.2024'],
    ['MM-YYYY', '03-2024'],
    ['YYYY', '2024'],
  ])('writes %s', (format, expected) => {
    expect(formatDateParts(date('07', '03', '2024'), format)).toBe(expected)
  })
})

describe('isComplete', () => {
  it.each([
    ['day', 'a whole date', date('07', '03', '2024'), true],
    ['day', 'no day', { YYYY: '2024', MM: '03' }, false],
    ['day', 'no month', { YYYY: '2024', DD: '07' }, false],
    ['month', 'no day', { YYYY: '2024', MM: '03' }, true],
    ['month', 'no month', { YYYY: '2024' }, false],
    ['year', 'the year alone', { YYYY: '2024' }, true],
  ])('for a %s, with %s', (granularity, _name, parts, expected) => {
    expect(isComplete(parts, granularity)).toBe(expected)
  })

  it.each([
    ['nothing picked', null],
    ['no value', undefined],
    ['no year', { MM: '03', DD: '07' }],
    ['an empty year', date('07', '03', '')],
    ['a three digit year', date('07', '03', '202')],
    ['a five digit year', date('07', '03', '20241')],
  ])('refuses %s', (_name, parts) => {
    expect(isComplete(parts, 'day')).toBe(false)
  })
})

describe('sortKey', () => {
  it.each([
    ['within a month', date('07', '03', '2024'), date('15', '03', '2024')],
    ['across a month end', date('31', '01', '2024'), date('01', '02', '2024')],
    ['across a year end', date('31', '12', '2023'), date('01', '01', '2024')],
  ])('puts the earlier date first %s', (_name, earlier, later) => {
    expect(sortKey(earlier) < sortKey(later)).toBe(true)
  })
})

describe('getPrompt', () => {
  it.each([undefined, 'weekly', '%PROMPT_TYPE%'])('has no prompt for the type %j', (promptType) => {
    expect(getPrompt({ promptType })).toBeUndefined()
  })

  it.each([
    ['current', { granularity: 'day', format: 'DD.MM.YYYY', fields: [{ name: 'DATUM' }] }],
    ['daily', { granularity: 'day', format: 'DD.MM.YYYY', fields: [{ name: 'DATUM', label: 'date' }] }],
    ['monthly', { granularity: 'month', format: 'MM-YYYY', fields: [{ name: 'DATUM', label: 'month' }] }],
    ['yearly', { granularity: 'year', format: 'YYYY', fields: [{ name: 'DATUM', label: 'year' }] }],
  ])('renames only the field of %s to its promptKey', (promptType, expected) => {
    expect(getPrompt({ promptType, promptKey: 'DATUM' })).toEqual(expected)
  })

  it('does not rename the two dates of from-to', () => {
    expect(getPrompt({ promptType: 'from-to', promptKey: 'DATUM' }).fields).toEqual([
      { name: 'dateFrom', label: 'date_from' },
      { name: 'dateTo', label: 'date_to' },
    ])
  })

  it('keeps the name when promptKey is a placeholder left unset', () => {
    expect(getPrompt({ promptType: 'daily', promptKey: '%PROMPT_KEY%' }).fields[0].name).toBe('date')
  })

  it('renames for that button alone', () => {
    getPrompt({ promptType: 'monthly', promptKey: 'DATUM' })
    expect(getPrompt({ promptType: 'monthly' }).fields[0].name).toBe('month')
  })
})

describe('collectParams', () => {
  it.each([
    ['current', { date: date('07', '03', '2024') }, { date: '07.03.2024' }],
    ['daily', { date: date('07', '03', '2024') }, { date: '07.03.2024' }],
    ['monthly', { month: { YYYY: '2024', MM: '03' } }, { month: '03-2024' }],
    ['yearly', { year: { YYYY: '2024' } }, { year: '2024' }],
    [
      'from-to',
      { dateFrom: date('28', '02', '2024'), dateTo: date('07', '03', '2024') },
      { dateFrom: '28.02.2024', dateTo: '07.03.2024' },
    ],
  ])('sends what is picked for %s', (promptType, values, params) => {
    expect(collectParams(getPrompt({ promptType }), values)).toEqual({ params })
  })

  it('reads and sends a renamed field under its promptKey', () => {
    const prompt = getPrompt({ promptType: 'daily', promptKey: 'DATUM' })
    expect(collectParams(prompt, { DATUM: date('07', '03', '2024') })).toEqual({ params: { DATUM: '07.03.2024' } })
  })

  it.each([
    ['a cleared date', 'daily', { date: null }],
    ['nothing picked', 'daily', {}],
    ['only the first of two dates', 'from-to', { dateFrom: date('07', '03', '2024') }],
    ['only the second of two dates', 'from-to', { dateTo: date('07', '03', '2024') }],
  ])('asks for the date with %s', (_name, promptType, values) => {
    expect(collectParams(getPrompt({ promptType }), values)).toEqual({ error: 'print_prompt_required' })
  })

  it.each([
    ['later in the month', date('15', '03', '2024'), date('07', '03', '2024')],
    ['in a later month, on a smaller day', date('01', '04', '2024'), date('20', '03', '2024')],
    ['in a later year, in an earlier month', date('01', '01', '2025'), date('31', '12', '2024')],
  ])('refuses a first date that is %s', (_name, dateFrom, dateTo) => {
    expect(collectParams(getPrompt({ promptType: 'from-to' }), { dateFrom, dateTo })).toEqual({ error: 'print_prompt_invalid_range' })
  })

  it('accepts the same day twice', () => {
    const values = { dateFrom: date('07', '03', '2024'), dateTo: date('07', '03', '2024') }
    expect(collectParams(getPrompt({ promptType: 'from-to' }), values)).toEqual({ params: { dateFrom: '07.03.2024', dateTo: '07.03.2024' } })
  })
})
