import { useRef } from 'react'
import Display from '../components/common/Display'
import Label from '../components/common/Label'
import { WORKS, type WorkItem } from '../content/works'
import { cn } from '../lib/cn'
import { ground } from '../lib/ground'
import { gsap, SplitText, useGSAP } from '../lib/gsapSetup'
import { matchMediaPreset } from '../lib/media'
import GalleryHeader from './gallery/GalleryHeader'

type GalleryProps = {
  onOpenWork: (slug: string) => void
}

const coverOf = (work: WorkItem) => work.entries?.[0]?.image ?? work.thumb

/** 미리보기가 행 가운데에서 커서까지 따라가고, 가로 속도만큼 기운다 */
const followPreview = (row: HTMLElement): (() => void) => {
  const preview = row.querySelector<HTMLElement>('[data-preview]')
  if (!preview) return () => undefined

  const toX = gsap.quickTo(preview, 'x', { duration: 0.55, ease: 'power3.out' })
  const toY = gsap.quickTo(preview, 'y', { duration: 0.55, ease: 'power3.out' })
  const toTilt = gsap.quickTo(preview, 'rotation', { duration: 0.6, ease: 'power3.out' })
  const settle = gsap.delayedCall(0.12, () => toTilt(0)).pause()

  const handlePointerMove = (event: PointerEvent) => {
    const rect = row.getBoundingClientRect()
    toX(event.clientX - (rect.left + rect.width / 2))
    toY((event.clientY - (rect.top + rect.height / 2)) * 0.6)
    toTilt(gsap.utils.clamp(-8, 8, event.movementX * 0.5))
    settle.restart(true)
  }

  const handlePointerLeave = () => toTilt(0)

  row.addEventListener('pointermove', handlePointerMove)
  row.addEventListener('pointerleave', handlePointerLeave)
  return () => {
    row.removeEventListener('pointermove', handlePointerMove)
    row.removeEventListener('pointerleave', handlePointerLeave)
  }
}

/** PROJECTS — 01부터 같은 행. 선이 그어지며 행이 들어오고, 호버 이미지는 커서를 따라온다. */
export default function Gallery({ onOpenWork }: GalleryProps) {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = matchMediaPreset(({ motion, desktop, finePointer }) => {
        if (!motion) return

        gsap.from('[data-gallery-eyebrow]', {
          autoAlpha: 0,
          y: 16,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-gallery-title]', start: 'top 88%', once: true },
        })
        SplitText.create('[data-gallery-title]', {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 0.9,
              stagger: 0.1,
              ease: 'expo.out',
              scrollTrigger: { trigger: self.elements[0], start: 'top 88%', once: true },
            }),
        })

        const list = { trigger: '[data-work-list]', start: 'top 82%', once: true }
        gsap.from('[data-row-line]', {
          scaleX: 0,
          duration: 1,
          stagger: 0.1,
          ease: 'power3.inOut',
          scrollTrigger: list,
        })
        gsap.from('[data-row-body]', {
          y: 28,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          delay: 0.25,
          ease: 'power3.out',
          scrollTrigger: list,
        })

        if (!desktop || !finePointer) return
        const offRows = gsap.utils.toArray<HTMLElement>('[data-work-row]').map(followPreview)
        return () => offRows.forEach((off) => off())
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className={cn(ground.light, 'relative px-[var(--pad)] pt-[calc(var(--nav-h)+22px)] pb-[12vh]')}
      id="work"
    >
      <div className="mx-auto w-full max-w-[1200px]">
        <GalleryHeader />
        <ul data-work-list className="mt-8 list-none border-b border-hairline" aria-label="프로젝트">
          {WORKS.map((work, index) => (
            <WorkRow key={work.slug} work={work} index={index} onOpen={onOpenWork} />
          ))}
        </ul>
      </div>
    </section>
  )
}

function WorkRow({
  work,
  index,
  onOpen,
}: {
  work: WorkItem
  index: number
  onOpen: (slug: string) => void
}) {
  const cover = coverOf(work)

  const handleClick = () => onOpen(work.slug)

  return (
    <li data-work-row className="relative hover:z-20 focus-within:z-20">
      <span data-row-line className="absolute inset-x-0 top-0 h-px origin-left bg-hairline" aria-hidden />
      <button
        type="button"
        data-cursor="open"
        aria-label={`${work.title} 케이스 스터디 열기`}
        className="group grid w-full grid-cols-[auto_1fr] items-center gap-4 py-5 text-left"
        onClick={handleClick}
      >
        <Label data-row-body className="text-muted">{`0${index + 1}`}</Label>
        <span data-row-body className="min-w-0">
          <span className="flex flex-wrap items-center gap-2">
            <Display className="font-kr text-[clamp(18px,2vw,28px)] leading-[1.25] font-extrabold tracking-[-0.02em] transition-transform duration-300 ease-out group-hover:translate-x-2 motion-reduce:transition-none">
              {work.title}
            </Display>
            {work.status ? (
              <Label className="rounded-full bg-neon px-2 py-0.5 text-dark-ground">{work.status}</Label>
            ) : null}
          </span>
          <Label className="mt-1 block text-muted">
            {[work.period, work.labelEyebrow, work.homeLine].filter(Boolean).join(' · ')}
          </Label>
        </span>
        <span
          data-preview
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 hidden w-[min(46vw,380px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-lg opacity-0 shadow-[0_22px_50px_rgba(0,0,0,0.22)] transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:block motion-reduce:transition-none"
        >
          <img
            src={cover.src}
            alt=""
            className="aspect-[4/3] w-full bg-card-ground object-cover object-top"
            loading="lazy"
            decoding="async"
            draggable={false}
          />
        </span>
      </button>
    </li>
  )
}
