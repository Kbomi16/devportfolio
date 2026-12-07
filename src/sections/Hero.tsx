import { useRef, useState } from 'react'
import Display from '../components/common/Display'
import Label from '../components/common/Label'
import Shape, { type ShapeKind, type ShapeTone } from '../components/common/Shape'
import { HEADLINE } from '../content/about'
import { canRender3D } from '../lib/can3D'
import { cn } from '../lib/cn'
import { ground } from '../lib/ground'
import { gsap, SplitText, useGSAP } from '../lib/gsapSetup'
import { HERO_PIN } from '../lib/hero'
import { onIntro } from '../lib/introGate'
import { matchMediaPreset } from '../lib/media'
import { floatShapes, followPointer } from '../lib/shapeMotion'

type HeroShapeSpec = {
  kind: ShapeKind
  tone: ShapeTone
  place: string
  depth: number
  spin: number
  squash?: [number, number]
}

/** 처음엔 이름 주변에 떠 있다가, 핀 동안 각자 돌며 바깥으로 흩어진다. max-md:hidden은 모바일에서 뺀다 */
const HERO_SHAPES: HeroShapeSpec[] = [
  {
    kind: 'ring',
    tone: 'neon',
    place: 'left-[7%] top-[15%] size-[clamp(72px,9vw,136px)] max-md:left-[6%] max-md:top-[13%]',
    depth: 34,
    spin: -140,
  },
  {
    kind: 'square',
    tone: 'line',
    place: 'left-[19%] bottom-[14%] size-[clamp(64px,7vw,108px)] rotate-12 max-md:hidden',
    depth: 22,
    spin: 200,
  },
  {
    kind: 'star',
    tone: 'neon',
    place: 'right-[11%] top-[13%] size-[clamp(56px,6.5vw,100px)] max-md:right-[8%] max-md:top-[19%]',
    depth: 40,
    spin: 300,
  },
  {
    kind: 'blob',
    tone: 'mid',
    place: 'right-[6%] bottom-[11%] size-[clamp(120px,13vw,200px)] max-md:-right-[8%] max-md:bottom-[13%]',
    depth: 18,
    spin: 70,
    squash: [1.45, 0.62],
  },
  {
    kind: 'circle',
    tone: 'ink',
    place: 'left-[33%] top-[11%] size-[clamp(18px,1.8vw,28px)] max-md:hidden',
    depth: 50,
    spin: 0,
  },
  {
    kind: 'pill',
    tone: 'line',
    place: 'right-[27%] bottom-[20%] size-[clamp(90px,9vw,140px)] -rotate-[20deg] max-md:hidden',
    depth: 28,
    spin: -160,
  },
  {
    kind: 'cross',
    tone: 'mid',
    place: 'left-[5%] bottom-[25%] size-[clamp(44px,4vw,64px)] max-md:left-[9%] max-md:bottom-[17%]',
    depth: 26,
    spin: 180,
  },
]

/** Hero — 기하 도형이 이름 주변에 떠 있다가 스크롤하면 회전·변형하며 흩어진다 */
export default function Hero() {
  const [actorOn] = useState(canRender3D)

  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = matchMediaPreset(({ motion, desktop, finePointer }, context) => {
        const section = sectionRef.current
        if (!motion || !section) return

        const shapes = gsap.utils.toArray<HTMLElement>('[data-hero-shape]')
        const nameSplit = SplitText.create('[data-hero-name]', { type: 'chars', mask: 'chars' })
        const copySplit = SplitText.create('[data-hero-copy]', { type: 'words', mask: 'words' })

        floatShapes(gsap.utils.toArray('[data-shape-float]'))
        const offPointer = finePointer
          ? followPointer(gsap.utils.toArray<HTMLElement>('[data-shape-pointer]'))
          : () => undefined

        const playIntro = context.add('heroIntro', () => {
          if (shapes.length > 0) {
            gsap.from('[data-shape-body]', {
              scale: 0,
              rotation: -120,
              autoAlpha: 0,
              duration: 1.1,
              stagger: 0.07,
              ease: 'back.out(1.6)',
            })
          }
          gsap.from(nameSplit.chars, { yPercent: 110, duration: 0.9, stagger: 0.03, ease: 'expo.out', delay: 0.1 })
          gsap.from(copySplit.words, {
            yPercent: 100,
            autoAlpha: 0,
            duration: 0.7,
            stagger: 0.025,
            ease: 'power3.out',
            delay: 0.45,
          })
          gsap.from('[data-hero-hint]', { autoAlpha: 0, duration: 0.6, delay: 1 })
        })
        const offIntro = onIntro(() => playIntro())

        const outward = (element: HTMLElement) => ({
          x: element.offsetLeft + element.offsetWidth / 2 - section.offsetWidth / 2,
          y: element.offsetTop + element.offsetHeight / 2 - section.offsetHeight / 2,
        })

        const tl = gsap.timeline({
          defaults: { ease: 'power1.in' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: desktop ? HERO_PIN.desktop : HERO_PIN.mobile,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        if (shapes.length > 0) {
          tl.to(
            shapes,
            {
              x: (_index: number, element: HTMLElement) => outward(element).x * 1.35,
              y: (_index: number, element: HTMLElement) =>
                outward(element).y * 1.35 - section.offsetHeight * 0.12,
              rotation: (_index: number, element: HTMLElement) => Number(element.dataset.spin),
              scaleX: (_index: number, element: HTMLElement) => Number(element.dataset.sx ?? 1.2),
              scaleY: (_index: number, element: HTMLElement) => Number(element.dataset.sy ?? 1.2),
              duration: 1,
            },
            0,
          )
        }
        tl.to('[data-hero-center]', { scale: 1.18, autoAlpha: 0, duration: 0.75 }, 0.2)
          .to('[data-hero-edge]', { autoAlpha: 0, duration: 0.2 }, 0)
          .to({}, { duration: 1 }, 0)

        return () => {
          offIntro()
          offPointer()
        }
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className={cn(ground.dark, 'relative h-screen overflow-hidden bg-black')}
      id="about"
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_50%,transparent_18%,rgba(0,0,0,0.72)_100%)]"
        aria-hidden
      />
      {actorOn ? null : (
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          {HERO_SHAPES.map((spec) => (
            <HeroShape key={spec.kind} spec={spec} />
          ))}
        </div>
      )}

      <div
        data-hero-center
        className="absolute inset-0 flex origin-center flex-col items-center justify-center px-[var(--pad)] text-center text-dark-ink"
      >
        <Display
          as="h1"
          data-hero-name
          data-hero-parallax="name"
          className="max-w-[92vw] whitespace-nowrap text-[clamp(36px,10vw,156px)] leading-[0.88] [text-shadow:0_10px_70px_rgba(0,0,0,0.45)]"
        >
          KIM BOMI
        </Display>
        <p
          data-hero-copy
          data-hero-parallax="ko"
          className="mt-6 max-w-[34em] text-[clamp(15px,1.5vw,20px)] leading-[1.6] font-medium tracking-[-0.01em] text-dark-ink/85"
        >
          {HEADLINE}
        </p>
      </div>

      <div data-hero-edge className="absolute bottom-[var(--pad)] left-1/2 -translate-x-1/2">
        <Label data-hero-hint className="block animate-hint-bob text-ink-2 motion-reduce:animate-none">
          Scroll
        </Label>
      </div>
    </section>
  )
}

function HeroShape({ spec }: { spec: HeroShapeSpec }) {
  return (
    <div
      data-hero-shape
      data-spin={spec.spin}
      data-sx={spec.squash?.[0]}
      data-sy={spec.squash?.[1]}
      className={cn('absolute', spec.place)}
    >
      <div data-shape-pointer data-depth={spec.depth} className="size-full">
        <div data-shape-float className="size-full">
          <Shape data-shape-body kind={spec.kind} tone={spec.tone} className="size-full" />
        </div>
      </div>
    </div>
  )
}
