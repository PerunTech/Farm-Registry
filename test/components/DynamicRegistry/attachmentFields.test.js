import { describe, expect, it } from 'vitest'
import { pick, fileSize, fileDate, formatSize, formatDate } from '../../../frontend/components/DynamicRegistry/attachmentFields'

describe('pick', () => {
  it('returns the value of the first key in the list that is present', () => {
    const item = { z_key: 'z_value', a_key: 'a_value', m_key: 'm_value' }
    const keys = ['a_key', 'm_key', 'z_key']
    expect(pick(item, keys)).toBe('a_value')
  })

  it.each([
    ['undefined', undefined],
    ['null', null],
    ['an empty string', ''],
  ])('skips a key that is %s', (_name, value) => {
    expect(pick({ first: value, second: 'next' }, ['first', 'second'])).toBe('next')
  })

  it.each([0, false])('keeps %s', (value) => {
    expect(pick({ first: value, second: 'next' }, ['first', 'second'])).toBe(value)
  })

  it('returns undefined when no key is present', () => {
    const item = { a: 1, b: 2 }
    const keys = ['x', 'y', 'z']
    expect(pick(item, keys)).toBeUndefined()
  })

  it('returns undefined when item is undefined', () => {
    const keys = ['a', 'b']
    expect(pick(undefined, keys)).toBeUndefined()
  })

  it('returns undefined when item is null', () => {
    const keys = ['a', 'b']
    expect(pick(null, keys)).toBeUndefined()
  })
})

describe('fileSize', () => {
  it.each([
    ['FILE_SIZE', { size: 1000, SIZE: 2000, file_size: 3000, FILE_SIZE: 4000 }, 4000],
    ['file_size', { size: 1000, SIZE: 2000, file_size: 3000 }, 3000],
    ['SIZE', { size: 1000, SIZE: 2000 }, 2000],
    ['size', { size: 1000 }, 1000],
  ])('reads %s before the names after it', (_name, item, expected) => {
    expect(fileSize(item)).toBe(expected)
  })

  it.each(['FILE_SIZE', 'file_size', 'SIZE', 'size'])('reads %s on its own', (name) => {
    expect(fileSize({ [name]: 1500 })).toBe(1500)
  })
})

describe('fileDate', () => {
  it.each([
    ['dt_insert', { UPLOAD_DATE: 'd4', FILE_DATE: 'd3', DT_INSERT: 'd2', dt_insert: 'd1' }, 'd1'],
    ['DT_INSERT', { UPLOAD_DATE: 'd4', FILE_DATE: 'd3', DT_INSERT: 'd2' }, 'd2'],
    ['FILE_DATE', { UPLOAD_DATE: 'd4', FILE_DATE: 'd3' }, 'd3'],
    ['UPLOAD_DATE', { UPLOAD_DATE: 'd4' }, 'd4'],
  ])('reads %s before the names after it', (_name, item, expected) => {
    expect(fileDate(item)).toBe(expected)
  })

  it.each(['dt_insert', 'DT_INSERT', 'FILE_DATE', 'UPLOAD_DATE'])('reads %s on its own', (name) => {
    expect(fileDate({ [name]: 'd5' })).toBe('d5')
  })
})

describe('formatSize', () => {
  it.each([
    ['nothing', 0, '0 B'],
    ['the last size in B', 1023, '1023 B'],
    ['the first size in KB', 1024, '1 KB'],
    ['a size that rounds up', 1536, '2 KB'],
    ['a size that rounds down', 1535, '1 KB'],
    ['the last size in KB', 1048063, '1023 KB'],
    ['a size that rounds up to 1 MB', 1048064, '1.0 MB'],
    ['exactly 1 MB', 1048576, '1.0 MB'],
    ['a size in MB with a decimal', 1500000, '1.4 MB'],
    ['a size given as text', '5120', '5 KB'],
  ])('formats %s', (_name, bytes, expected) => {
    expect(formatSize(bytes)).toBe(expected)
  })

  it('returns dash for undefined', () => {
    expect(formatSize(undefined)).toBe('—')
  })

  it('returns dash for text that is not a number', () => {
    expect(formatSize('abc')).toBe('—')
  })
})

describe('formatDate', () => {
  it('formats a date with time as text without timezone', () => {
    const value = '2026-03-05T08:07:00'
    expect(formatDate(value)).toBe('05 Mar 2026, 08:07')
  })

  it('formats the same date given as a number', () => {
    const value = new Date(2026, 2, 5, 8, 7).getTime()
    expect(formatDate(value)).toBe('05 Mar 2026, 08:07')
  })

  it('formats an afternoon time', () => {
    const value = '2026-03-05T15:07:00'
    expect(formatDate(value)).toBe('05 Mar 2026, 15:07')
  })

  it('returns dash for undefined', () => {
    expect(formatDate(undefined)).toBe('—')
  })

  it('returns dash for null', () => {
    expect(formatDate(null)).toBe('—')
  })

  it('returns dash for empty string', () => {
    expect(formatDate('')).toBe('—')
  })

  it('returns text that is not a date as is', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date')
  })
})
