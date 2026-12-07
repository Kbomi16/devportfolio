import { setActiveSection } from './activeSection'
import { groundState } from './groundState'
import { gsap, ScrollTrigger, useGSAP } from './gsapSetup'
import { matchMediaPreset } from './media'
import { spacerOrSelf } from './pinSpacer'

const SECTION_SELECTOR = 'main > section[id], main > .pin-spacer > section[id]'

const isLightGround = (section: HTMLElement): boolean => {
  const light = getComputedStyle(document.documentElement).getPropertyValue('--light-ground').trim()
  return getComputedStyle(section).getPropertyValue('--ground').trim() === light
}

/**
 * Home에서 1회. 화면 가운데를 지나는 섹션의 지면으로 페이지 전체 지면·글자색을 한 번에 넘긴다(CSS 전환).
 * 섹션 인디케이터 값과 3D 조명용 groundState도 같이 갱신한다. 섹션 pin이 만들어진 뒤 재야 해서 페이지에서 호출한다
 */
export const useSectionGround = (): void => {
  useGSAP(() => {
    const mm = matchMediaPreset(({ motion }) => {
      const root = document.documentElement
      const sections = gsap.utils.toArray<HTMLElement>(SECTION_SELECTOR)
      const grounds = new Map(sections.map((section) => [section, isLightGround(section)]))
      let first = true

      const applyGround = (section: HTMLElement) => {
        setActiveSection(section.id)
        if (!motion) return
        const light = grounds.get(section) ?? false
        root.dataset.ground = light ? 'light' : 'dark'
        gsap.to(groundState, {
          light: light ? 1 : 0,
          duration: first ? 0 : 0.6,
          ease: 'power2.out',
          overwrite: true,
        })
        first = false
      }

      if (motion) root.dataset.backdrop = ''
      sections.forEach((section) => {
        ScrollTrigger.create({
          trigger: spacerOrSelf(section),
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => {
            if (self.isActive) applyGround(section)
          },
        })
      })

      return () => {
        gsap.killTweensOf(groundState)
        groundState.light = 0
        delete root.dataset.backdrop
        delete root.dataset.ground
        setActiveSection('')
      }
    })
    return () => mm.revert()
  })
}
