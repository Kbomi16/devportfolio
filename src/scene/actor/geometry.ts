import { ExtrudeGeometry, Shape, TorusGeometry, type BufferGeometry } from 'three'

type Cubic = [number, number, number, number, number, number]

/** Shape.tsx의 SVG 좌표(0~100, y 아래)를 크기 1·원점 중심·y 위로 바꾼다 */
const ux = (x: number): number => (x - 50) / 100
const uy = (y: number): number => (50 - y) / 100

const cubicShape = (start: [number, number], curves: Cubic[]): Shape => {
  const shape = new Shape()
  shape.moveTo(ux(start[0]), uy(start[1]))
  curves.forEach(([x1, y1, x2, y2, x, y]) => {
    shape.bezierCurveTo(ux(x1), uy(y1), ux(x2), uy(y2), ux(x), uy(y))
  })
  return shape
}

const STAR = cubicShape(
  [50, 2],
  [
    [54, 34, 66, 46, 98, 50],
    [66, 54, 54, 66, 50, 98],
    [46, 66, 34, 54, 2, 50],
    [34, 46, 46, 34, 50, 2],
  ],
)

const BLOB = cubicShape(
  [78, 14],
  [
    [92, 26, 98, 46, 92, 64],
    [86, 82, 68, 96, 48, 95],
    [28, 94, 10, 80, 5, 61],
    [0, 42, 8, 21, 25, 11],
    [42, 1, 64, 2, 78, 14],
  ],
)

const centered = (geometry: BufferGeometry): BufferGeometry => geometry.center()

export const createRingGeometry = (): BufferGeometry => new TorusGeometry(0.36, 0.14, 40, 120)

export const createStarGeometry = (): BufferGeometry =>
  centered(
    new ExtrudeGeometry(STAR, {
      depth: 0.08,
      curveSegments: 28,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.03,
      bevelSegments: 6,
    }),
  )

export const createBlobGeometry = (): BufferGeometry =>
  centered(
    new ExtrudeGeometry(BLOB, {
      depth: 0.04,
      curveSegments: 40,
      bevelEnabled: true,
      bevelThickness: 0.2,
      bevelSize: 0.1,
      bevelSegments: 12,
    }),
  )
