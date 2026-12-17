import { describe, expect, it } from 'vitest'
import { linkedMapButton } from '../../../frontend/components/DynamicRegistry/linkedMapButton'

describe('linkedMapButton', () => {
  it('finds a top-level map button among several, where it is neither the first button nor the first map', () => {
    const buttons = [
      { ID: 'EDIT', type: 'form' },
      { ID: 'ANIMALS_MAP', type: 'map' },
      { ID: 'HOLDING_MAP', type: 'map' },
    ]
    const result = linkedMapButton(buttons, 'map=HOLDING_MAP')
    expect(result).toBe(buttons[2])
  })

  it('finds a map button inside a submenu', () => {
    const buttons = [
      { ID: 'TOP', type: 'button' },
      {
        ID: 'SUBMENU',
        type: 'button',
        data: [
          { ID: 'SUB_MAP', type: 'map' },
        ],
      },
    ]
    const result = linkedMapButton(buttons, 'map=SUB_MAP')
    expect(result).toBe(buttons[1].data[0])
  })

  it.each([
    ['a leading ?', '?map=HOLDING_MAP'],
    ['no leading ?', 'map=HOLDING_MAP'],
    ['other parameters before map', 'other=1&map=HOLDING_MAP'],
    ['other parameters after map', 'map=HOLDING_MAP&other=1'],
  ])('reads the query with %s', (_name, query) => {
    const buttons = [{ ID: 'HOLDING_MAP', type: 'map' }]
    const result = linkedMapButton(buttons, query)
    expect(result).toBe(buttons[0])
  })

  it('finds a button whose ID has a space, percent encoded in the query', () => {
    const buttons = [{ ID: 'MY MAP', type: 'map' }]
    const result = linkedMapButton(buttons, 'map=MY%20MAP')
    expect(result).toBe(buttons[0])
  })

  it('returns undefined when the named button exists but its type is not map, at the top level', () => {
    const buttons = [{ ID: 'MY_BUTTON', type: 'button' }]
    const result = linkedMapButton(buttons, 'map=MY_BUTTON')
    expect(result).toBeUndefined()
  })

  it('returns undefined when the named button exists but its type is not map, in a submenu', () => {
    const buttons = [{
      ID: 'SUBMENU',
      type: 'button',
      data: [{ ID: 'MY_BUTTON', type: 'button' }],
    }]
    const result = linkedMapButton(buttons, 'map=MY_BUTTON')
    expect(result).toBeUndefined()
  })

  it.each([
    ['names no button there is', 'map=NONEXISTENT'],
    ['has no map parameter', 'other=1'],
    ['has an empty map parameter', 'map='],
    ['is an empty string', ''],
    ['is undefined', undefined],
  ])('returns undefined when the query %s', (_name, query) => {
    expect(linkedMapButton([{ ID: 'ANY', type: 'map' }], query)).toBeUndefined()
  })

  it.each([
    ['an empty ID', '', 'map='],
    ['a null ID', null, 'other=1'],
  ])('never takes a map button with %s for the one a link names', (_name, ID, query) => {
    expect(linkedMapButton([{ ID, type: 'map' }], query)).toBeUndefined()
  })

  it.each([
    ['missing', undefined],
    ['null', null],
    ['a plain object', { key: 'value' }],
  ])('passes over a button whose data is %s', (_name, data) => {
    const buttons = [{ ID: 'OTHER', data }, { ID: 'FOUND', type: 'map' }]
    expect(linkedMapButton(buttons, 'map=FOUND')).toBe(buttons[1])
  })
})
