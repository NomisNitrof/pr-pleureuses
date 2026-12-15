// L’indice correspond au nombre de périodes de 24 h révolues.
const jours = [
  ['😄', 'toute neuve'],
  ['😃', 'encore fraîche'],
  ['😀', 'optimiste'],
  ['😊', 'confiante'],
  ['🙂', 'patiente'],
  ['😌', 'je respire'],
  ['😐', 'j’attends'],
  ['😶', 'silence radio'],
  ['🤨', 'quelqu’un ?'],
  ['😕', 'ça commence…'],
  ['🙁', 'un petit avis ?'],
  ['😟', 'inquiète'],
  ['😢', 'une larme'],
  ['🥺', 'regarde-moi'],
  ['😥', 'les yeux humides'],
  ['😓', 'je craque'],
  ['😰', 'sueur froide'],
  ['😨', 'ça déborde'],
  ['😧', 'au secours'],
  ['😦', 'sans voix'],
  ['😞', 'délaissée'],
  ['😔', 'résignée'],
  ['😣', 'je serre les dents'],
  ['😖', 'ça fait mal'],
  ['😩', 'épuisée'],
  ['😫', 'à bout'],
  ['😭', 'sanglots'],
  ['😱', 'je hurle'],
  ['😵', 'le vertige'],
  ['🫠', 'je fonds'],
  ['🤯', 'AAAAAAH HYSTÉRIQUE'],
] as const

export function palier(age: number) {
  const j = Math.min(jours.length - 1, Math.max(0, Math.floor(age) || 0))
  const [visage, mot] = jours[j]!
  return { jours: j, visage, mot }
}

// Coordonnées sur 64 unités. Les sourcils se relèvent au centre,
// le sourire se renverse, puis la bouche s’ouvre et les larmes s’allongent.
export function portrait(j: number) {
  const t = j / 30
  const encre = '#402036'
  const front = 18 - 10 * t
  const coin = 34 + 15 * t
  const haut = 48 - 25 * t
  const bas = haut + 17 * Math.max(0, 1 - j / 6) + 42 * Math.max(0, (j - 14) / 16)
  const r = 4 + 2 * t
  const oeil = (debut: number) => {
    const h = Math.min(25, 6 + (j - debut) * 1.5)
    return `<path d="M12 ${25-front/2} Q18 10 26 ${front}" stroke="${encre}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    <ellipse cx="21" cy="26" rx="${r+2}" ry="${r+3}" fill="white"/>
    <circle cx="22" cy="26" r="${r}" fill="${encre}"/>
    <circle cx="20.5" cy="24" r="2" fill="white"/>
    ${j < debut ? '' : `<path d="M14 31 Q19 33 23 31 L21 ${29+h} Q17 ${36+h} 14 ${29+h}Z" fill="#50d9ff" stroke="#1375bb" stroke-width="1.2"/>
    <path d="M16 34 v${h-5}" stroke="white" stroke-width="1.8" stroke-linecap="round"/>`}`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <defs><radialGradient id="peau" cx="42%" cy="30%" r="72%">
  <stop stop-color="#fff7ad"/><stop offset=".64" stop-color="rgb(255,${221-j*4},61)"/><stop offset="1" stop-color="#ed6338"/>
  </radialGradient></defs>
  <circle cx="32" cy="32" r="30" fill="url(#peau)" stroke="#ab442b" stroke-width="2"/>
  <path d="M19 8 Q28 3 37 6" stroke="#fff9d2" stroke-width="2" stroke-linecap="round" fill="none"/>
  <path d="M21 ${coin} Q32 ${haut} 43 ${coin} Q32 ${bas} 21 ${coin}Z" stroke="${encre}" stroke-width="3.5" stroke-linejoin="round" fill="${encre}"/>
  ${j >= 25 ? '<ellipse cx="32" cy="49" rx="6" ry="2.5" fill="#ff7081"/>' : ''}
  ${oeil(12)}<g transform="translate(64 0) scale(-1 1)">${oeil(16)}</g>
  </svg>`
}
