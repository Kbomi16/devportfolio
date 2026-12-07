import { lazy, Suspense, useEffect, useState } from 'react'
import { canRender3D } from '../lib/can3D'
import { useGSAP } from '../lib/gsapSetup'
import { registerSceneSlot } from '../lib/sceneBus'
import { createActorTrack } from './actor/track'

const ActorView = lazy(() => import('./actor/ActorView'))

/** 홈 전체를 지나가는 3D 주인공. main 뒤에 두어 섹션 pin이 만들어진 다음 트랙을 잰다. 3D가 안 되면 아무것도 그리지 않는다 */
export default function ActorSlot() {
  const [enabled] = useState(canRender3D)

  useGSAP(
    () => {
      if (enabled) return createActorTrack()
    },
    { dependencies: [enabled] },
  )

  useEffect(() => {
    if (!enabled) return
    return registerSceneSlot()
  }, [enabled])

  if (!enabled) return null
  return (
    <Suspense fallback={null}>
      <ActorView />
    </Suspense>
  )
}
