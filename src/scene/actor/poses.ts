import { ACTOR_PIECES } from './pieces'

/** x·y는 화면 기준 -1~1(y는 위가 +), s는 화면 높이 대비 크기, 회전은 라디안 */
export type PiecePose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number }

/** float: 제자리 부유·자전 세기, push: 마우스가 밀어내는 세기 (둘 다 0~1) */
export type ActorPose = { pieces: PiecePose[]; float: number; push: number }

export type PoseKey = 'hero' | 'heroOut' | 'about' | 'work' | 'roster' | 'pilot' | 'skills' | 'journal' | 'contact'

const DEG = Math.PI / 180

const piece = (
  x: number,
  y: number,
  s: number,
  [rx, ry, rz]: [number, number, number] = [0, 0, 0],
  z = 0,
): PiecePose => ({ x, y, z, rx: rx * DEG, ry: ry * DEG, rz: rz * DEG, s })

/** 피스 순서: ring, star, blob, square, cross */
export const POSES: Record<PoseKey, ActorPose> = {
  hero: {
    pieces: [
      piece(-0.74, 0.5, 0.17, [20, -30, 0]),
      piece(0.7, 0.58, 0.13, [0, 20, 15]),
      piece(0.72, -0.6, 0.22, [-20, 30, 10]),
      piece(-0.52, -0.6, 0.12, [25, 35, 12]),
      piece(-0.86, -0.36, 0.08, [10, 20, 20]),
    ],
    float: 1,
    push: 1,
  },
  heroOut: {
    pieces: [
      piece(-1.25, 0.9, 0.3, [120, -90, 40], 1.2),
      piece(1.2, 1.05, 0.22, [0, 160, 200], 1.6),
      piece(1.15, -1.1, 0.34, [-90, 140, 60], 0.8),
      piece(-0.95, -1.15, 0.2, [160, 200, 90], 1.4),
      piece(-1.3, -0.5, 0.14, [90, 120, 180], 1.8),
    ],
    float: 0.4,
    push: 0,
  },
  about: {
    pieces: [
      piece(0.66, 0.28, 0.12, [60, 20, 0]),
      piece(0.8, 0.02, 0.09, [0, 0, 30]),
      piece(0.6, -0.14, 0.14, [-10, 20, 0]),
      piece(0.74, -0.34, 0.09, [30, 45, 0]),
      piece(0.86, 0.34, 0.06, [0, 30, 45]),
    ],
    float: 0.6,
    push: 0.5,
  },
  work: {
    pieces: [
      piece(0.56, 0.04, 0.3, [72, 0, 0], -1),
      piece(0.56, 0.06, 0.14, [0, 0, 0], -0.6),
      piece(0.62, -0.14, 0.16, [0, 20, 0], -1.2),
      piece(0.48, 0.16, 0.1, [30, 45, 0], -0.8),
      piece(0.66, 0.2, 0.07, [0, 30, 45], -0.6),
    ],
    float: 0.4,
    push: 0,
  },
  roster: {
    pieces: [
      piece(0.82, 0.55, 0.1, [60, 20, 0]),
      piece(0.84, 0.25, 0.08, [0, 0, 15]),
      piece(0.8, -0.05, 0.11, [0, 30, 0]),
      piece(0.84, -0.35, 0.08, [30, 45, 0]),
      piece(0.82, -0.62, 0.06, [0, 30, 45]),
    ],
    float: 0.5,
    push: 0.3,
  },
  pilot: {
    pieces: [
      piece(-0.72, 0.3, 0.12, [60, -20, 0]),
      piece(-0.78, -0.1, 0.09, [0, 0, -15]),
      piece(0.74, 0.32, 0.14, [0, -30, 0]),
      piece(0.8, -0.04, 0.09, [30, -45, 0]),
      piece(0.7, -0.34, 0.07, [0, 30, 45]),
    ],
    float: 0.6,
    push: 0.4,
  },
  skills: {
    pieces: [
      piece(-0.82, 0.6, 0.09, [80, 40, 0]),
      piece(0.86, 0.62, 0.07, [0, 40, 60]),
      piece(0.84, -0.66, 0.11, [40, -30, 0]),
      piece(-0.86, -0.6, 0.07, [60, 80, 30]),
      piece(0.1, 0.8, 0.05, [30, 30, 75]),
    ],
    float: 0.8,
    push: 0.8,
  },
  journal: {
    pieces: [
      piece(-0.8, 0.42, 0.08, [60, 20, 0]),
      piece(-0.86, 0.14, 0.06, [0, 0, 30]),
      piece(-0.82, -0.14, 0.08, [-10, 20, 0]),
      piece(-0.86, -0.4, 0.06, [30, 45, 0]),
      piece(-0.8, -0.64, 0.05, [0, 30, 45]),
    ],
    float: 0.5,
    push: 0.4,
  },
  contact: {
    pieces: [
      piece(0.62, 0.42, 0.18, [20, -30, 0]),
      piece(0.3, 0.3, 0.1, [0, 20, 15]),
      piece(0.86, 0.06, 0.2, [-20, 30, 10]),
      piece(0.06, 0.56, 0.09, [25, 35, 12]),
      piece(0.5, -0.02, 0.07, [10, 20, 20]),
    ],
    float: 1,
    push: 1,
  },
}

export const createPose = (): ActorPose => ({
  pieces: ACTOR_PIECES.map(() => piece(0, 0, 0)),
  float: 0,
  push: 0,
})

const mix = (a: number, b: number, t: number): number => a + (b - a) * t

/** a→b를 t(0~1)로 섞어 out에 쓴다. 매 프레임 호출되므로 새 객체를 만들지 않는다 */
export const blendPose = (a: ActorPose, b: ActorPose, t: number, out: ActorPose): void => {
  out.float = mix(a.float, b.float, t)
  out.push = mix(a.push, b.push, t)
  out.pieces.forEach((target, index) => {
    const from = a.pieces[index]
    const to = b.pieces[index]
    target.x = mix(from.x, to.x, t)
    target.y = mix(from.y, to.y, t)
    target.z = mix(from.z, to.z, t)
    target.rx = mix(from.rx, to.rx, t)
    target.ry = mix(from.ry, to.ry, t)
    target.rz = mix(from.rz, to.rz, t)
    target.s = mix(from.s, to.s, t)
  })
}
