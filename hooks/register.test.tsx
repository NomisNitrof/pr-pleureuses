import { expect, test } from 'claude-code/testing'

import { palier } from './register'

const PANE = {
  plugin: 'pr-pleureuses',
  component: 'Pane',
  requestId: 'pr-pleureuses',
  props: {
    title: 'Mes PR ouvertes', isFocused: false, bodyColumns: 40, placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 }, view: {},
  },
} as const

const JOUR = 86400000
const NOW = Date.parse('2026-12-15T12:00:00Z')

test('le visage passe du sourire à l\'hystérie', () => {
  expect(palier(0).visage)!.toBe('😄')
  expect(palier(12).visage)!.toBe('😢')
  expect(palier(29.9).visage)!.toBe('😫')
  expect(palier(31).mot)!.toBe('AAAAAAH HYSTÉRIQUE')
})

test('une PR fraîche sourit, une PR d\'un mois hurle, partout', async ($, on) => {
  on('state.get', () => ({
    value: {
      value: { shape: 'etat-1', value: {
        luA: NOW,
        prs: [
          { url: 'https://github.com/o/r/pull/1', repo: 'r', number: 1, title: 'Vieille', createdAt: new Date(NOW - 40 * JOUR).toISOString(), isDraft: false },
          { url: 'https://github.com/o/r/pull/2', repo: 'r', number: 2, title: 'Neuve', createdAt: new Date(NOW - 2 * 3600000).toISOString(), isDraft: true },
        ],
      } },
      version: 1,
    },
  }))
  on('clock.now', () => ({ value: NOW }))

  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /HYSTÉRIQUE/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /😄/ })).toBeDefined()
    await ui.unmount()
  }
})
