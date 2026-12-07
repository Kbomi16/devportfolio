import type { Tone } from '../palette'

export type PieceKind = 'ring' | 'star' | 'blob' | 'square' | 'cross'

/** 주인공 오브젝트를 이루는 도형. 순서가 포즈 배열의 인덱스다 */
export const ACTOR_PIECES: { kind: PieceKind; tone: Tone }[] = [
  { kind: 'ring', tone: 'neon' },
  { kind: 'star', tone: 'neon' },
  { kind: 'blob', tone: 'mid' },
  { kind: 'square', tone: 'ink' },
  { kind: 'cross', tone: 'mid' },
]
