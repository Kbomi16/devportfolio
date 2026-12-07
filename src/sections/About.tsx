import { Fragment, useRef, useState } from 'react'
import Label from '../components/common/Label'
import Shape, { type ShapeKind, type ShapeTone } from '../components/common/Shape'
import { ABOUT_PARAGRAPHS, HEADLINE, WORK_STYLE } from '../content/about'
import { canRender3D } from '../lib/can3D'
import { cn } from '../lib/cn'
import { ground } from '../lib/ground'
import { gsap, SplitText, useGSAP } from '../lib/gsapSetup'
import { matchMediaPreset } from '../lib/media'
import { revealOnce } from '../lib/reveal'
import { floatShapes, followPointer } from '../lib/shapeMotion'

type AboutShapeSpec = {
  kind: ShapeKind
  tone: ShapeTone
  place: string
  depth: number
  from: { x: number; y: number; r: number }
}

/** 헤드라인을 읽는 동안 바깥에서 돌며 모여든다. max-md:hidden은 모바일에서 뺀다 */
const ABOUT_SHAPES: AboutShapeSpec[] = [
  {
    kind: 'ring',
    tone: 'ink',
    place:
      'left-[2%] top-[16%] size-[clamp(44px,5.5vw,84px)] max-md:top-auto max-md:bottom-[5%] max-md:left-auto max-md:right-[10%]',
    depth: 20,
    from: { x: -180, y: 90, r: -140 },
  },
  {
    kind: 'blob',
    tone: 'neon',
    place: 'right-[2%] top-[12%] size-[clamp(72px,10vw,150px)]',
    depth: 14,
    from: { x: 220, y: -70, r: 100 },
  },
  {
    kind: 'star',
    tone: 'line',
    place: 'right-[12%] bottom-[14%] size-[clamp(48px,5vw,76px)] max-md:hidden',
    depth: 30,
    from: { x: 140, y: 180, r: 260 },
  },
  {
    kind: 'pill',
    tone: 'mid',
    place: 'left-[10%] bottom-[12%] size-[clamp(80px,8vw,120px)] rotate-[18deg] max-md:hidden',
    depth: 24,
    from: { x: -160, y: 160, r: -180 },
  },
]

/** About — 헤드라인을 단어 단위 스크럽으로 읽히게 하고, 이어서 본문과 「이렇게 일해요.」 */
export default function About() {
  const [actorOn] = useState(canRender3D)

  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = matchMediaPreset(({ motion, desktop, finePointer }) => {
        const stage = sectionRef.current?.querySelector<HTMLElement>('[data-about-stage]')
        if (!motion || !stage) return

        const words = SplitText.create('[data-about-headline]', { type: 'words' }).words
        const shapes = gsap.utils.toArray<HTMLElement>('[data-about-shape]')

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: desktop
            ? { trigger: stage, start: 'top top', end: '+=120%', pin: true, scrub: 0.5, anticipatePin: 1 }
            : { trigger: stage, start: 'top 75%', end: 'bottom 55%', scrub: 0.5 },
        })
        tl.fromTo(words, { opacity: 0.14 }, { opacity: 1, duration: 0.3, stagger: 0.08 }, 0)
        if (shapes.length > 0) {
          tl.from(
            shapes,
            {
              x: (_index: number, element: HTMLElement) => Number(element.dataset.fromX),
              y: (_index: number, element: HTMLElement) => Number(element.dataset.fromY),
              rotation: (_index: number, element: HTMLElement) => Number(element.dataset.fromR),
              scale: 0.4,
              autoAlpha: 0,
              duration: tl.duration(),
              ease: 'power2.out',
            },
            0,
          )
        }
        if (desktop) tl.to({}, { duration: 0.3 })

        floatShapes(gsap.utils.toArray('[data-shape-float]'))
        const offPointer = finePointer
          ? followPointer(gsap.utils.toArray<HTMLElement>('[data-shape-pointer]'))
          : () => undefined

        revealOnce(gsap.utils.toArray<HTMLElement>('[data-rv]'))
        gsap.utils.toArray<HTMLElement>('[data-mark]').forEach((mark) => {
          gsap.from(mark, {
            scaleX: 0,
            duration: 0.9,
            ease: 'power3.inOut',
            scrollTrigger: { trigger: mark, start: 'top 82%', once: true },
          })
        })
        gsap.from('[data-style-card]', {
          y: 56,
          rotation: (index: number) => (index % 2 === 0 ? -3 : 3),
          autoAlpha: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: 'back.out(1.4)',
          scrollTrigger: { trigger: '[data-style-list]', start: 'top 85%', once: true },
        })

        return offPointer
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className={cn(ground.light, 'relative px-[var(--pad)] pb-[14vh]')}
      id="intro"
    >
      <div
        data-about-stage
        className="relative mx-auto flex w-full max-w-[1200px] flex-col justify-center py-[14vh] md:h-screen md:py-0"
      >
        {actorOn ? null : (
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            {ABOUT_SHAPES.map((spec) => (
              <AboutShape key={spec.kind} spec={spec} />
            ))}
          </div>
        )}
        <Label className="relative text-muted">About Me</Label>
        <h2
          data-about-headline
          className="relative mt-4 max-w-[18em] font-kr text-[clamp(26px,4.2vw,60px)] leading-[1.22] font-extrabold tracking-[-0.025em]"
        >
          {HEADLINE}
        </h2>
      </div>

      <div className="mx-auto w-full max-w-[1200px]">
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-10">
          {ABOUT_PARAGRAPHS.map((paragraph) => {
            const [before, after] = paragraph.text.split('{strong}')
            return (
              <p key={paragraph.text} data-rv className="text-[15px] leading-[1.8] text-ink/70 md:text-[16px]">
                {before}
                {paragraph.strong ? (
                  <Fragment>
                    <strong className="relative isolate font-bold text-ink">
                      <span
                        data-mark
                        className="absolute inset-x-[-2px] bottom-[0.12em] -z-10 h-[0.45em] origin-left bg-neon"
                        aria-hidden
                      />
                      {paragraph.strong}
                    </strong>
                    {after}
                  </Fragment>
                ) : null}
              </p>
            )
          })}
        </div>

        <div className="mt-[10vh]">
          <h3
            data-rv
            className="font-kr text-[clamp(22px,2.6vw,36px)] leading-[1.2] font-extrabold tracking-[-0.02em]"
          >
            이렇게 일해요.
          </h3>
          <ol data-style-list className="mt-6 grid list-none gap-4 lg:grid-cols-3">
            {WORK_STYLE.map((point, index) => (
              <li
                key={point.title}
                data-style-card
                className="flex flex-col gap-3 rounded-xl border border-hairline bg-light-ground p-5"
              >
                <Label className="text-muted">{`0${index + 1}`}</Label>
                <p className="font-kr text-[clamp(17px,1.5vw,20px)] leading-[1.35] font-bold tracking-[-0.01em]">
                  {point.title}
                </p>
                <p className="text-[14px] leading-[1.75] text-ink/70">{point.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function AboutShape({ spec }: { spec: AboutShapeSpec }) {
  return (
    <div
      data-about-shape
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
