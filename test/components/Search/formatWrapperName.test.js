import { describe, expect, it } from 'vitest'
import { formatWrapperName } from '../../../frontend/components/Search/formatWrapperName'

describe('formatWrapperName', () => {
  it.each([
    ['HOLDING', 'Holding'],
    ['GMP_AUDIT_PRODUCT', 'Gmpauditproduct'],
    ['CONTROL_DOCUMENTS', 'Controldocuments'],
    ['VMP_PRESCRIPTION', 'Vmpprescription'],
    ['PRESCRIPTION_VET', 'Prescriptionvet'],
  ])('spells %s as wrapperMap does', (businessObjectName, expected) => {
    expect(formatWrapperName(businessObjectName)).toBe(expected)
  })

  it.each([
    ['digits at the end after _', 'FARM_2', 'Farm'],
    ['digits at the end without _', 'FARM2', 'Farm'],
    ['digits in the middle', 'FARM2_TEST', 'Farmtest'],
  ])('drops %s', (_name, input, expected) => {
    expect(formatWrapperName(input)).toBe(expected)
  })

  it('capitalises a name already in lower case', () => {
    expect(formatWrapperName('holding')).toBe('Holding')
  })

  it('drops spaces around the name', () => {
    expect(formatWrapperName('  HOLDING  ')).toBe('Holding')
  })

  it('returns an empty string for undefined', () => {
    expect(formatWrapperName(undefined)).toBe('')
  })
})
