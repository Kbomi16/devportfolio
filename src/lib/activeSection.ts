import { useSyncExternalStore } from 'react'

type Listener = () => void

let active = ''
const listeners = new Set<Listener>()

export const setActiveSection = (id: string): void => {
  if (id === active) return
  active = id
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: Listener): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getActive = (): string => active

/** 화면 가운데를 지나는 섹션 id. 바뀔 때만 리렌더한다 */
export const useActiveSection = (): string => useSyncExternalStore(subscribe, getActive, () => '')
