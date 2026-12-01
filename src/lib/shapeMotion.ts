import { gsap } from './gsapSetup'

/** 제자리 부유. 같은 박자로 움직이지 않게 순서마다 폭과 길이를 바꾼다 */
export const floatShapes = (items: Element[]): void => {
  items.forEach((item, index) => {
    const side = index % 2 === 0 ? 1 : -1
    gsap.to(item, {
      y: side * (8 + (index % 3) * 4),
      rotation: side * (4 + (index % 4) * 2),
      duration: 2.8 + (index % 4) * 0.45,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
    })
  })
}

/** 마우스 반대쪽으로 밀린다. data-depth(px)가 클수록 멀리 간다. 반환값으로 리스너를 뗀다 */
export const followPointer = (items: HTMLElement[]): (() => void) => {
  const movers = items.map((item) => ({
    depth: Number(item.dataset.depth ?? 16),
    x: gsap.quickTo(item, 'x', { duration: 0.9, ease: 'power3.out' }),
    y: gsap.quickTo(item, 'y', { duration: 0.9, ease: 'power3.out' }),
  }))

  const handlePointerMove = (event: PointerEvent) => {
    const nx = (event.clientX / (window.innerWidth || 1)) * 2 - 1
    const ny = (event.clientY / (window.innerHeight || 1)) * 2 - 1
    movers.forEach((mover) => {
      mover.x(-nx * mover.depth)
      mover.y(-ny * mover.depth)
    })
  }

  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  return () => window.removeEventListener('pointermove', handlePointerMove)
}
