/** Decorative post tiles: colour, text colour and which media glyph each one shows. */
export type TileKind = 'photo' | 'video' | 'audio' | 'words'

export interface Tile { bg: string, fg: string, kind: TileKind }

const PALETTE: Array<[string, string]> = [
  ['#D6F23A', '#16210B'], ['#A9D3F2', '#16210B'], ['#E2A8DC', '#16210B'],
  ['#4E8A2E', '#F3F8DC'], ['#16210B', '#D6F23A'], ['#FFFFFF', '#16210B'],
]
const KINDS: TileKind[] = ['photo', 'video', 'audio', 'words']

export function makeTiles(count: number): Tile[] {
  return Array.from({ length: count }, (_, i) => {
    const [bg, fg] = PALETTE[(i * 7 + 3) % PALETTE.length]!
    return { bg, fg, kind: KINDS[(i * 5 + 1) % KINDS.length]! }
  })
}
