type Listener = () => void

let released = false
const listeners = new Set<Listener>()

/** 프리로더 커튼이 걷히기 시작할 때 1회 */
export const releaseIntro = (): void => {
  if (released) return
  released = true
  listeners.forEach((listener) => listener())
  listeners.clear()
}

/** 이미 걷혔으면 바로 실행한다. 반환값으로 구독을 끊는다 */
export const onIntro = (listener: Listener): (() => void) => {
  if (released) {
    listener()
    return () => undefined
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
