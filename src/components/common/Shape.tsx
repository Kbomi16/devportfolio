import type { SVGProps } from 'react'
import { cn } from '../../lib/cn'

export type ShapeKind = 'circle' | 'ring' | 'square' | 'star' | 'blob' | 'pill' | 'cross'
export type ShapeTone = 'neon' | 'ink' | 'mid' | 'line'

type ShapeProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  kind: ShapeKind
  tone: ShapeTone
}

const TONE_CLASS: Record<ShapeTone, string> = {
  neon: 'fill-neon',
  ink: 'fill-ink',
  mid: 'fill-ink-2',
  line: 'fill-none stroke-ink',
}

const PATH: Record<ShapeKind, string> = {
  circle: 'M50 4a46 46 0 1 1 0 92a46 46 0 1 1 0-92Z',
  ring: 'M50 4a46 46 0 1 1 0 92a46 46 0 1 1 0-92ZM50 28a22 22 0 1 0 0 44a22 22 0 1 0 0-44Z',
  square:
    'M28 6h44a22 22 0 0 1 22 22v44a22 22 0 0 1-22 22H28A22 22 0 0 1 6 72V28A22 22 0 0 1 28 6Z',
  star: 'M50 2C54 34 66 46 98 50C66 54 54 66 50 98C46 66 34 54 2 50C34 46 46 34 50 2Z',
  blob: 'M71.5 9.6C86 16 96.6 31 95.7 47.4C94.8 63.8 82.4 81.6 65.4 89.6C48.4 97.6 26.8 95.8 14.2 83.2C1.6 70.6-2 47.2 5.8 31C13.6 14.8 32.6 5.8 47.6 3.8C62.6 1.8 57 3.2 71.5 9.6Z',
  pill: 'M22 32h56a18 18 0 0 1 0 36H22a18 18 0 0 1 0-36Z',
  cross: 'M40 6h20a4 4 0 0 1 4 4v26h26a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H64v26a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V64H10a4 4 0 0 1-4-4V40a4 4 0 0 1 4-4h26V10a4 4 0 0 1 4-4Z',
}

/** 장식용 기하 도형. 크기는 className으로, 색은 tone으로 정한다 */
export default function Shape({ kind, tone, className, ...props }: ShapeProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      focusable="false"
      className={cn('block overflow-visible', TONE_CLASS[tone], className)}
      {...props}
    >
      <path
        d={PATH[kind]}
        fillRule="evenodd"
        strokeWidth={tone === 'line' ? 1.5 : 0}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
