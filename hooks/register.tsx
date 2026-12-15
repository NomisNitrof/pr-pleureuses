import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Etat, Pr } from '../types'

const PANE = 'pr-pleureuses'
const TITRE = 'Mes PR ouvertes'
const DIX_MIN = 10 * 60 * 1000
const JOUR = 24 * 60 * 60 * 1000

const etat = atom(
  { plugin: 'pr-pleureuses', key: 'etat' } as const,
  { prs: [], luA: 0 } as Etat,
  { shape: 'etat-1' },
)

// Du sourire à l'hystérie : chaque palier dit l'âge à partir duquel il s'applique.
const PALIERS: { jours: number; visage: string; mot: string }[] = [
  { jours: 0, visage: '😄', mot: 'toute neuve' },
  { jours: 1, visage: '🙂', mot: 'encore fraîche' },
  { jours: 3, visage: '😕', mot: 'ça commence…' },
  { jours: 6, visage: '🥺', mot: 'regarde-moi' },
  { jours: 10, visage: '😢', mot: 'une larme' },
  { jours: 15, visage: '😭', mot: 'sanglots' },
  { jours: 22, visage: '😫', mot: 'à bout' },
  { jours: 30, visage: '😱😭🤯', mot: 'AAAAAAH HYSTÉRIQUE' },
]

export function palier(ageJours: number) {
  let choisi = PALIERS[0]!
  for (const p of PALIERS) if (ageJours >= p.jours) choisi = p
  return choisi
}

function age(ms: number): string {
  const j = Math.floor(ms / JOUR)
  if (j >= 1) return `${j} j`
  const h = Math.floor(ms / 3600000)
  return h >= 1 ? `${h} h` : `${Math.max(1, Math.floor(ms / 60000))} min`
}

async function rafraichir($: EngineInterface) {
  try {
    const r = await $.process.run(
      [
        'gh', 'search', 'prs', '--author', '@me', '--state', 'open',
        '--json', 'number,title,repository,createdAt,url,isDraft', '--limit', '100',
      ],
      { timeoutMs: 30000 },
    )
    if (r.exitCode !== 0) {
      await update($, etat, (v: Etat) => ({ ...v, erreur: (r.stderr || 'gh a échoué').trim().slice(0, 200) }))
      return
    }
    const brut = JSON.parse(r.stdout) as {
      number: number; title: string; url: string; createdAt: string; isDraft: boolean
      repository: { name: string }
    }[]
    const prs: Pr[] = brut
      .map(p => ({
        url: p.url, number: p.number, title: p.title, createdAt: p.createdAt,
        isDraft: p.isDraft, repo: p.repository.name,
      }))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)) // les plus vieilles en haut
    const luA = await $.clock.now()
    await update($, etat, () => ({ prs, luA }))
  } catch (err) {
    await update($, etat, (v: Etat) => ({ ...v, erreur: String(err).slice(0, 200) }))
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'pr-pleureuses', description: 'Ouvre le panneau de mes PR ouvertes' })
    void rafraichir($)
    $.clock.every(DIX_MIN, () => void rafraichir($))
    void $.ui.open({ id: PANE, title: TITRE })
    return next(e)
  })

  on('command.run', { command: 'pr-pleureuses' }, async $ => {
    void rafraichir($)
    await $.ui.open({ id: PANE, title: TITRE })
    return { text: 'Panneau des PR ouvert.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Link, Button } = $.ui.resolve(e)
    const v = await read($, etat)
    const maintenant = await $.clock.now()
    const larg = Math.max(20, (e.props.bodyColumns ?? 40) - 6)

    return (
      <Box flexDirection="column">
        <Box flexDirection="row">
          <Text dimColor>
            {v.luA ? `${v.prs.length} PR · lu à ${new Date(v.luA).toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' })} ` : 'Lecture… '}
          </Text>
          <Button key="rafraichir" plain onPress={() => rafraichir($)}>↻</Button>
        </Box>
        {v.erreur && <Text color="red">{v.erreur}</Text>}
        {v.luA > 0 && v.prs.length === 0 && <Text>😎 Aucune PR ouverte. Bravo.</Text>}
        {v.prs.map(pr => {
          const ms = maintenant - Date.parse(pr.createdAt)
          const p = palier(ms / JOUR)
          const titre = pr.title.length > larg ? pr.title.slice(0, larg - 1) + '…' : pr.title
          return (
            <Box key={pr.url} flexDirection="column" marginTop={1}>
              <Text>
                {p.visage} <Text bold={p.jours >= 30} color={p.jours >= 30 ? 'red' : undefined}>{p.mot}</Text>
                <Text dimColor> · {age(ms)}</Text>
              </Text>
              <Link href={pr.url}>{`${pr.repo} #${pr.number}${pr.isDraft ? ' (brouillon)' : ''}`}</Link>
              <Text dimColor>{titre}</Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
