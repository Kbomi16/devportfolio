import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer, PerspectiveCamera, RoundedBox, View } from '@react-three/drei'
import { Color, MeshPhysicalMaterial, Vector3, type AmbientLight, type BufferGeometry, type Group } from 'three'
import { groundState } from '../../lib/groundState'
import { gsap } from '../../lib/gsapSetup'
import { onIntro } from '../../lib/introGate'
import { invalidateScene } from '../../lib/sceneBus'
import { getPointer } from '../../lib/usePointer'
import { tokenColor, toneColor } from '../palette'
import { createBlobGeometry, createRingGeometry, createStarGeometry } from './geometry'
import { ACTOR_PIECES, type PieceKind } from './pieces'
import { createPose } from './poses'
import { sampleActor } from './track'

type CurvedKind = Extract<PieceKind, 'ring' | 'star' | 'blob'>

type PieceBodyProps = {
  kind: PieceKind
  material: MeshPhysicalMaterial
  geometries: Record<CurvedKind, BufferGeometry>
}

const ORIGIN = new Vector3()

/** 스크롤 내내 화면에 남는 주인공 오브젝트. 화면 전체 View 하나에 그린다 */
export default function ActorView() {
  return (
    <View className="pointer-events-none fixed inset-0">
      <Suspense fallback={null}>
        <ActorStage />
      </Suspense>
    </View>
  )
}

function ActorStage() {
  const pieceRefs = useRef<(Group | null)[]>([])
  const ambientRef = useRef<AmbientLight>(null)

  const materials = useMemo(
    () =>
      ACTOR_PIECES.map(
        ({ tone }) =>
          new MeshPhysicalMaterial({
            color: toneColor(tone),
            roughness: 0.28,
            metalness: 0.08,
            clearcoat: 1,
            clearcoatRoughness: 0.12,
          }),
      ),
    [],
  )
  const geometries = useMemo(
    () => ({ ring: createRingGeometry(), star: createStarGeometry(), blob: createBlobGeometry() }),
    [],
  )
  const inks = useMemo(
    () => ({ dark: new Color(tokenColor('--dark-ink')), light: new Color(tokenColor('--light-ink')) }),
    [],
  )
  const motion = useMemo(
    () => ({
      target: createPose(),
      live: createPose(),
      intro: ACTOR_PIECES.map(() => ({ v: 0 })),
      spin: ACTOR_PIECES.map(() => 0),
      nudge: ACTOR_PIECES.map(() => ({ x: 0, y: 0 })),
    }),
    [],
  )

  useFrame((state, delta) => {
    const { target, live, intro, spin, nudge } = motion
    const viewport = state.viewport.getCurrentViewport(state.camera, ORIGIN, state.size)
    const halfW = viewport.width / 2
    const halfH = viewport.height / 2
    const aspect = viewport.width / viewport.height
    const step = 1 - Math.exp(-Math.min(delta, 0.1) * 5)
    const time = state.clock.elapsedTime
    const pointer = getPointer()
    let anyVisible = false

    sampleActor(target)
    live.float += (target.float - live.float) * step
    live.push += (target.push - live.push) * step

    ACTOR_PIECES.forEach((spec, index) => {
      const group = pieceRefs.current[index]
      if (!group) return
      const goal = target.pieces[index]
      const pose = live.pieces[index]
      pose.x += (goal.x - pose.x) * step
      pose.y += (goal.y - pose.y) * step
      pose.z += (goal.z - pose.z) * step
      pose.rx += (goal.rx - pose.rx) * step
      pose.ry += (goal.ry - pose.ry) * step
      pose.rz += (goal.rz - pose.rz) * step
      pose.s += (goal.s - pose.s) * step
      spin[index] += delta * (0.22 + index * 0.05) * live.float

      // 마우스 가까이 있는 도형만 반대쪽으로 밀린다
      const dx = (pose.x - pointer.x) * aspect
      const dy = pose.y + pointer.y
      const dist = Math.hypot(dx, dy) || 1
      const reach = Math.max(0, 1 - dist / 0.6) * live.push * 0.25
      const offset = nudge[index]
      offset.x += ((dx / dist) * (reach / aspect) - offset.x) * step
      offset.y += ((dy / dist) * reach - offset.y) * step

      const bob = Math.sin(time * 0.9 + index * 1.7) * 0.03 * live.float
      const grow = intro[index].v
      const size = pose.s * viewport.height * grow
      group.position.set((pose.x + offset.x) * halfW, (pose.y + offset.y + bob) * halfH, pose.z)
      group.rotation.set(
        pose.rx + Math.sin(time * 0.6 + index) * 0.18 * live.float,
        pose.ry + spin[index],
        pose.rz - (1 - grow) * 2,
      )
      group.scale.setScalar(Math.max(size, 0.0001))
      group.visible = size > 0.001
      if (group.visible) anyVisible = true
      if (spec.tone === 'ink') materials[index].color.lerpColors(inks.dark, inks.light, groundState.light)
    })

    if (ambientRef.current) ambientRef.current.intensity = 0.35 + groundState.light * 0.35
    if (anyVisible) invalidateScene()
  })

  useEffect(() => {
    let tween: gsap.core.Tween | null = null
    const offIntro = onIntro(() => {
      tween = gsap.to(motion.intro, { v: 1, duration: 1.3, stagger: 0.09, delay: 0.15, ease: 'back.out(1.5)' })
    })
    return () => {
      offIntro()
      tween?.kill()
    }
  }, [motion])

  useEffect(
    () => () => {
      materials.forEach((material) => material.dispose())
      Object.values(geometries).forEach((geometry) => geometry.dispose())
    },
    [materials, geometries],
  )

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={30} />
      <ambientLight ref={ambientRef} intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2} position={[0, 3, 2]} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={1.2} position={[-3, 0, 2]} scale={2} />
        <Lightformer form="rect" intensity={0.8} position={[3, -1, 1]} scale={[2, 4, 1]} />
      </Environment>
      {ACTOR_PIECES.map((spec, index) => (
        <group
          key={spec.kind}
          ref={(node) => {
            pieceRefs.current[index] = node
          }}
          visible={false}
        >
          <PieceBody kind={spec.kind} material={materials[index]} geometries={geometries} />
        </group>
      ))}
    </>
  )
}

function PieceBody({ kind, material, geometries }: PieceBodyProps) {
  if (kind === 'square') {
    return <RoundedBox args={[0.78, 0.78, 0.78]} radius={0.16} smoothness={5} material={material} />
  }
  if (kind === 'cross') {
    return (
      <>
        <RoundedBox args={[0.3, 0.94, 0.3]} radius={0.1} smoothness={4} material={material} />
        <RoundedBox args={[0.94, 0.3, 0.3]} radius={0.1} smoothness={4} material={material} />
      </>
    )
  }
  return <mesh geometry={geometries[kind]} material={material} />
}
