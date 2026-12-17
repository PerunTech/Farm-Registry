import { describe, expect, it } from 'vitest'
import { sectionWidth } from '../../../frontend/components/DynamicRegistry/sectionWidth'

describe('sectionWidth', () => {
  it.each([
    ['a number', 25, 0.25],
    ['a string of digits', '50', 0.5],
    ['a string with a percent sign', '75%', 0.75],
    ['the widest', 100, 1],
    ['a narrow one', 1, 0.01],
  ])('gives the fraction of %s', (_name, input, expected) => {
    expect(sectionWidth(input)).toBe(expected)
  })

  it.each([
    ['0', 0],
    ['a negative number', -10],
    ['101', 101],
    ['undefined', undefined],
    ['null', null],
    ['an empty string', ''],
    ['text that is not a number', 'abc'],
  ])('gives the full row for %s', (_name, input) => {
    expect(sectionWidth(input)).toBe(1)
  })
})
