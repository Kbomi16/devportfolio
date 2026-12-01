import { useRef } from 'react'
import Display from '../components/common/Display'
import Hairline from '../components/common/Hairline'
import Label from '../components/common/Label'
import { POSTS } from '../content/posts'
import { cn } from '../lib/cn'
import { ground } from '../lib/ground'
import { gsap, useGSAP } from '../lib/gsapSetup'
import { matchMediaPreset } from '../lib/media'
import { outboundLinkProps } from '../lib/outboundLink'
import { revealOnce } from '../lib/reveal'

/** CH5 — 기록. 100까지 숫자가 오르고, 헤드라인이 줄 단위 clip 마스크로 열리고, 포스트가 한 줄씩 등장한다 (pin 없음). */
export default function Journal() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = matchMediaPreset(({ motion }) => {
        if (!motion) return
        gsap.utils.toArray<HTMLElement>('[data-head-line]').forEach((line) => {
          gsap.fromTo(
            line,
            { clipPath: 'inset(0 0 100% 0)', yPercent: 30 },
            {
              clipPath: 'inset(0 0 0% 0)',
              yPercent: 0,
              ease: 'none',
              scrollTrigger: { trigger: line, start: 'top 92%', end: 'top 62%', scrub: 0.6 },
            },
          )
        })
        revealOnce(gsap.utils.toArray<HTMLElement>('[data-head]'))

        const count = sectionRef.current?.querySelector<HTMLElement>('[data-count]')
        const total = count?.textContent ?? ''
        if (count) {
          const state = { value: 0 }
          count.textContent = '0'
          gsap.to(state, {
            value: Number(total),
            duration: 1.6,
            ease: 'power3.out',
            onUpdate: () => {
              count.textContent = String(Math.round(state.value))
            },
            scrollTrigger: { trigger: count, start: 'top 88%', once: true },
          })
        }

        gsap.from('[data-row]', {
          y: 30,
          autoAlpha: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-rows]', start: 'top 85%', once: true },
        })

        return () => {
          if (count) count.textContent = total
        }
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      className={cn(ground.light, 'relative flex flex-col justify-center px-[var(--pad)] py-[18vh]')}
      id="journal"
    >
      <div className="mx-auto grid w-full max-w-[1200px] items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:pt-6">
        <div>
          <Label data-head className="text-muted">
            JOURNAL · 100+
          </Label>
          <Display
            data-head
            className="mt-4 block text-[clamp(72px,14vw,180px)] leading-[0.82] text-light-ink"
            aria-hidden
          >
            <span data-count>100</span>+
          </Display>
          <h2 className="mt-5 font-kr text-[clamp(26px,3.2vw,48px)] leading-[1.15] font-extrabold tracking-[-0.02em]">
            <span data-head-line className="block">
              적어두면,
            </span>
            <span data-head-line className="block">
              다음이 짧아집니다.
            </span>
          </h2>
          <p data-head className="mt-3 max-w-[46ch] text-[15px] leading-[1.7] text-ink-2">
            나중에 헤매지 않으려고 적어 둔 메모가 블로그 100편이 됐습니다.
            <br />
            거창한 나눔보다, 다음에 제가 다시 읽는 메모에 가깝습니다.
          </p>
        </div>
        <ul data-rows className="list-none">
          {POSTS.map((post) => (
            <li key={post.title} data-row>
              <Hairline
                as="a"
                data-cursor="read"
                className="group flex items-center justify-between gap-4 py-[18px] font-semibold"
                href={post.url}
                target="_blank"
                {...outboundLinkProps(post.url)}
              >
                <span className="group-hover:underline group-hover:decoration-neon group-hover:underline-offset-[5px]">
                  {post.title}
                </span>
                <Label className="rounded-full px-2 py-1 text-muted transition-[background-color,color] duration-200 group-hover:bg-neon group-hover:text-dark-ground">
                  READ →
                </Label>
              </Hairline>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
