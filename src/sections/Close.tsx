import { useRef, useState } from 'react'
import Display from '../components/common/Display'
import Label from '../components/common/Label'
import Pill from '../components/common/Pill'
import Hairline from '../components/common/Hairline'
import Shape, { type ShapeKind, type ShapeTone } from '../components/common/Shape'
import { CONTACT_LINKS, EMAIL } from '../content/contact'
import { canRender3D } from '../lib/can3D'
import { cn } from '../lib/cn'
import { ground } from '../lib/ground'
import { gsap, useGSAP } from '../lib/gsapSetup'
import { matchMediaPreset } from '../lib/media'
import { outboundLinkProps } from '../lib/outboundLink'
import { revealOnce } from '../lib/reveal'
import { floatShapes, followPointer } from '../lib/shapeMotion'
import SceneSlot from '../scene/SceneSlot'

type CloseShapeSpec = {
  kind: ShapeKind
  tone: ShapeTone
  place: string
  depth: number
  from: { x: number; y: number; r: number }
}

/** 히어로에서 흩어진 도형이 마지막에 다시 모인다. max-md:hidden은 모바일에서 뺀다 */
const CLOSE_SHAPES: CloseShapeSpec[] = [
  {
    kind: 'ring',
    tone: 'neon',
    place: 'right-[10%] top-[14%] size-[clamp(56px,8vw,120px)] max-md:top-[5%] max-md:right-[8%]',
    depth: 30,
    from: { x: 260, y: -220, r: 160 },
  },
  {
    kind: 'star',
    tone: 'neon',
    place: 'right-[32%] top-[24%] size-[clamp(36px,4.5vw,68px)] max-md:top-[9%] max-md:right-[42%]',
    depth: 40,
    from: { x: -120, y: -260, r: -300 },
  },
  {
    kind: 'blob',
    tone: 'mid',
    place: 'right-[3%] top-[34%] size-[clamp(80px,10vw,150px)] max-md:hidden',
    depth: 16,
    from: { x: 300, y: 120, r: -80 },
  },
  {
    kind: 'square',
    tone: 'line',
    place: 'left-[46%] top-[12%] size-[clamp(48px,5vw,80px)] rotate-12 max-md:hidden',
    depth: 22,
    from: { x: -200, y: -200, r: -200 },
  },
  {
    kind: 'cross',
    tone: 'mid',
    place: 'right-[22%] top-[44%] size-[clamp(32px,3.5vw,56px)] max-md:top-[12%] max-md:right-[24%]',
    depth: 26,
    from: { x: 160, y: 240, r: 180 },
  },
]

/** CH6 — 다시 검정. 컨택트 + 다시 모이는 도형 + 크롭 워드마크(스크럽 패럴랙스) */
export default function Close() {
  const [actorOn] = useState(canRender3D)

  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = matchMediaPreset(({ motion, finePointer }) => {
        if (!motion) return
        revealOnce(gsap.utils.toArray<HTMLElement>('[data-rv]'))

        gsap.fromTo(
          '[data-close-mark]',
          { yPercent: 36 },
          {
            yPercent: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: true,
            },
          },
        )

        const shapes = gsap.utils.toArray<HTMLElement>('[data-close-shape]')
        if (shapes.length === 0) return

        gsap.from(shapes, {
          x: (_index: number, element: HTMLElement) => Number(element.dataset.fromX),
          y: (_index: number, element: HTMLElement) => Number(element.dataset.fromY),
          rotation: (_index: number, element: HTMLElement) => Number(element.dataset.fromR),
          scale: 0.3,
          autoAlpha: 0,
          ease: 'power2.out',
          stagger: 0.04,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'top 15%',
            scrub: 0.6,
          },
        })

        floatShapes(gsap.utils.toArray('[data-shape-float]'))
        return finePointer ? followPointer(gsap.utils.toArray<HTMLElement>('[data-shape-pointer]')) : undefined
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className={cn(
        ground.dark,
        'relative flex min-h-screen flex-col justify-center gap-[6vh] overflow-hidden px-[var(--pad)] pt-[20vh]',
      )}
      id="contact"
    >
      {actorOn ? null : (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {CLOSE_SHAPES.map((spec) => (
            <CloseShape key={spec.kind} spec={spec} />
          ))}
        </div>
      )}

      <div className="relative">
        <Display
          data-rv
          as="h2"
          className="text-[clamp(40px,6vw,96px)] leading-[0.95] font-extrabold tracking-[-0.02em]"
        >
          Contact
        </Display>
        <div data-rv className="mt-5 flex flex-wrap gap-4 py-2">
          {CONTACT_LINKS.map((link) => (
            <Pill
              key={link.href}
              strength={0.4}
              href={link.href}
              target={link.external ? '_blank' : undefined}
              {...outboundLinkProps(link.href)}
            >
              {link.label}
            </Pill>
          ))}
        </div>
      </div>

      <Hairline
        as="footer"
        className="relative mb-[clamp(90px,16vw,240px)] flex justify-between py-4 text-muted"
      >
        <Label>© 2026 KIM BOMI</Label>
        <Label>{EMAIL}</Label>
      </Hairline>

      <SceneSlot
        object={{ kind: 'contact' }}
        fallbackSrc="/images/3d/contact.webp"
        className="absolute bottom-[clamp(110px,18vw,280px)] left-1/2 h-[clamp(160px,22vw,320px)] w-[min(90vw,760px)] -translate-x-1/2"
      />

      <Display
        data-close-mark
        className="pointer-events-none absolute right-0 bottom-0 left-0 translate-y-[18%] text-center whitespace-nowrap text-[clamp(80px,24vw,380px)] max-md:text-[21vw] leading-[0.78]"
        aria-hidden
      >
        BOMI.
      </Display>
    </section>
  )
}

function CloseShape({ spec }: { spec: CloseShapeSpec }) {
  return (
    <div
      data-close-shape
      data-from-x={spec.from.x}
      data-from-y={spec.from.y}
      data-from-r={spec.from.r}
      className={cn('absolute', spec.place)}
    >
      <div data-shape-pointer data-depth={spec.depth} className="size-full">
        <div data-shape-float className="size-full">
          <Shape kind={spec.kind} tone={spec.tone} className="size-full" />
        </div>
      </div>
    </div>
  )
}
