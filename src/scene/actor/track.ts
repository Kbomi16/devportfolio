import { gsap, ScrollTrigger } from '../../lib/gsapSetup'
import { HERO_PIN } from '../../lib/hero'
import { spacerOrSelf } from '../../lib/pinSpacer'
import { blendPose, POSES, type ActorPose, type PoseKey } from './poses'

type TrackStep = { trigger: string; start: string; end: string; to: PoseKey }

type LiveStep = { trigger: ScrollTrigger; from: ActorPose; to: ActorPose }

const START_POSE: PoseKey = 'hero'

/** 스크롤 순서대로 이어지는 구간. 각 구간은 앞 구간의 도착 포즈에서 출발한다 */
const TRACK: TrackStep[] = [
  { trigger: '#about', start: 'top top', end: HERO_PIN.desktop, to: 'heroOut' },
  { trigger: '#intro', start: 'top bottom', end: 'top top', to: 'about' },
  { trigger: '#work', start: 'top bottom', end: 'top 20%', to: 'work' },
  { trigger: '#roster', start: 'top bottom', end: 'top 20%', to: 'roster' },
  { trigger: '#pilot', start: 'top bottom', end: 'top top', to: 'pilot' },
  { trigger: '#skills', start: 'top bottom', end: 'top 20%', to: 'skills' },
  { trigger: '#journal', start: 'top bottom', end: 'top 20%', to: 'journal' },
  { trigger: '#contact', start: 'top bottom', end: 'top top', to: 'contact' },
]

const ease = gsap.parseEase('power2.inOut')

let steps: LiveStep[] = []

/** 섹션 pin이 모두 만들어진 뒤 호출한다. 진행도만 읽는 ScrollTrigger라 refresh 흐름을 그대로 따른다 */
export const createActorTrack = (): (() => void) => {
  steps = TRACK.flatMap((step, index) => {
    const element = document.querySelector<HTMLElement>(step.trigger)
    if (!element) return []
    return {
      trigger: ScrollTrigger.create({ trigger: spacerOrSelf(element), start: step.start, end: step.end }),
      from: POSES[index === 0 ? START_POSE : TRACK[index - 1].to],
      to: POSES[step.to],
    }
  })
  return () => {
    steps.forEach((step) => step.trigger.kill())
    steps = []
  }
}

/** 현재 스크롤 위치의 목표 포즈를 out에 쓴다. 마지막으로 시작된 구간만 보므로 점프해도 결과가 같다 */
export const sampleActor = (out: ActorPose): void => {
  const first = steps[0]
  if (!first) {
    blendPose(POSES[START_POSE], POSES[START_POSE], 0, out)
    return
  }
  const scroll = first.trigger.scroll()
  let current = first
  steps.forEach((step) => {
    if (step.trigger.start <= scroll) current = step
  })
  blendPose(current.from, current.to, ease(current.trigger.progress), out)
}
