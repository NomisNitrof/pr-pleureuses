export type Pr = {
  url: string
  repo: string
  number: number
  title: string
  createdAt: string
  isDraft: boolean
}

export type Etat = {
  prs: Pr[]
  luA: number
  erreur?: string
}

declare module 'claude-code' {
  interface PluginState {
    'pr-pleureuses': { etat: Shaped<Etat> }
  }
}
