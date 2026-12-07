import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsapSetup'

/** 페이지 전체 스크롤 진행 바. difference 블렌드라 어느 지면에서도 보인다 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const bar = barRef.current
    if (!bar) return
    const setScale = gsap.quickSetter(bar, 'scaleX')
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => setScale(self.progress),
    })
    setScale(trigger.progress)
  })

  return (
    <div
      ref={barRef}
      className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[2px] origin-left bg-white mix-blend-difference"
      style={{ transform: 'scaleX(0)' }}
      aria-hidden
    />
  )
}
