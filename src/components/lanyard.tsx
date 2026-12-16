"use client"

// La credencial colgada esta basada en el badge 3D de Vercel:
// https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber
// De ahi salen el rig del cordon (tres cuerpos encadenados + rotula) y el suavizado
// del latigazo. Lo que cambia: la cara no es un .glb sino una textura dibujada en
// un <canvas> 2D, asi el texto sale en el idioma de la pagina (ver badge-texture.ts).

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import {
  Canvas,
  extend,
  useFrame,
  useThree,
  type ThreeElement,
  type ThreeEvent,
} from "@react-three/fiber"
import { Environment, Lightformer, RoundedBox } from "@react-three/drei"
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from "@react-three/rapier"
import { MeshLineGeometry, MeshLineMaterial } from "meshline"
import { paintBadge, type BadgeCopy } from "./badge-texture"

extend({ MeshLineGeometry, MeshLineMaterial })

declare module "@react-three/fiber" {
  interface ThreeElements {
    meshLineGeometry: ThreeElement<typeof MeshLineGeometry>
    meshLineMaterial: ThreeElement<typeof MeshLineMaterial>
  }
}

/** Un plano con las esquinas redondeadas y las UV normalizadas a 0..1. */
function roundedPlane(w: number, h: number, r: number) {
  const shape = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  shape.moveTo(x + r, y)
  shape.lineTo(x + w - r, y)
  shape.quadraticCurveTo(x + w, y, x + w, y + r)
  shape.lineTo(x + w, y + h - r)
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  shape.lineTo(x + r, y + h)
  shape.quadraticCurveTo(x, y + h, x, y + h - r)
  shape.lineTo(x, y + r)
  shape.quadraticCurveTo(x, y, x + r, y)
  const geo = new THREE.ShapeGeometry(shape, 12)
  // ShapeGeometry deja las UV en coordenadas de la forma; hay que normalizarlas o
  // la textura sale corrida.
  const pos = geo.attributes.position
  const uv = geo.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h)
  }
  uv.needsUpdate = true
  return geo
}

const CARD_W = 1.6
const CARD_H = 2.25
const CARD_R = 0.085

const BAND_COLOR = "#E8742A"
const EDGE_COLOR = "#1C1917"

type Ref<T> = React.RefObject<T>

function Band({ copy }: { copy: BadgeCopy }) {
  const band = useRef<THREE.Mesh>(null)
  const fixed = useRef<RapierRigidBody>(null)
  const j1 = useRef<RapierRigidBody>(null)
  const j2 = useRef<RapierRigidBody>(null)
  const j3 = useRef<RapierRigidBody>(null)
  const card = useRef<RapierRigidBody>(null)

  const [vec] = useState(() => new THREE.Vector3())
  const [ang] = useState(() => new THREE.Vector3())
  const [rot] = useState(() => new THREE.Vector3())
  const [dir] = useState(() => new THREE.Vector3())
  const [curve] = useState(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ])
    c.curveType = "chordal"
    return c
  })
  const [dragged, drag] = useState<false | THREE.Vector3>(false)
  const [hovered, hover] = useState(false)
  const [faces, setFaces] = useState<{ front: THREE.Texture; back: THREE.Texture } | null>(null)

  const { width, height } = useThree((s) => s.size)
  const [faceGeo] = useState(() => roundedPlane(CARD_W - 0.055, CARD_H - 0.055, CARD_R - 0.02))
  // Los `args` del material, una sola vez por instancia. Ver el comentario del cordon.
  const [bandArgs] = useState<ConstructorParameters<typeof MeshLineMaterial>>(() => [
    { resolution: new THREE.Vector2(width, height) },
  ])

  // El cordon son tres cuerpos encadenados; la credencial cuelga del ultimo con
  // una rotula, que es lo que la deja girar sobre si misma al tirarla.
  const seg = { type: "dynamic" as const, canSleep: true, colliders: false as const, angularDamping: 2, linearDamping: 2 }
  useRopeJoint(fixed as Ref<RapierRigidBody>, j1 as Ref<RapierRigidBody>, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(j1 as Ref<RapierRigidBody>, j2 as Ref<RapierRigidBody>, [[0, 0, 0], [0, 0, 0], 1])
  useRopeJoint(j2 as Ref<RapierRigidBody>, j3 as Ref<RapierRigidBody>, [[0, 0, 0], [0, 0, 0], 1])
  // El ancla de la rotula es donde termina el cordon. Tiene que caer dentro del
  // clip (la credencial llega hasta 1.125), si no queda un hueco entre hilo y card.
  useSphericalJoint(j3 as Ref<RapierRigidBody>, card as Ref<RapierRigidBody>, [[0, 0, 0], [0, 1.25, 0]])

  useEffect(() => {
    let alive = true
    paintBadge(copy).then((t) => {
      if (alive) setFaces(t)
    })
    return () => {
      alive = false
    }
  }, [copy])

  useEffect(() => {
    if (hovered) document.body.style.cursor = dragged ? "grabbing" : "grab"
    return () => {
      document.body.style.cursor = "auto"
    }
  }, [hovered, dragged])

  useFrame((state, delta) => {
    if (dragged && card.current) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
      dir.copy(vec).sub(state.camera.position).normalize()
      vec.add(dir.multiplyScalar(state.camera.position.length()))
      for (const r of [card, j1, j2, j3, fixed]) r.current?.wakeUp()
      card.current.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      })
    }

    if (fixed.current && j1.current && j2.current && j3.current && card.current && band.current) {
      // Suaviza el latigazo cuando se tira fuerte de la credencial.
      for (const r of [j1, j2]) {
        const body = r.current as RapierRigidBody & { lerped?: THREE.Vector3 }
        if (!body.lerped) body.lerped = new THREE.Vector3().copy(body.translation())
        const clamped = Math.max(0.1, Math.min(1, body.lerped.distanceTo(body.translation())))
        body.lerped.lerp(body.translation(), delta * (10 + clamped * 40))
      }
      const l1 = j1.current as RapierRigidBody & { lerped: THREE.Vector3 }
      const l2 = j2.current as RapierRigidBody & { lerped: THREE.Vector3 }
      curve.points[0].copy(j3.current.translation())
      curve.points[1].copy(l2.lerped)
      curve.points[2].copy(l1.lerped)
      curve.points[3].copy(fixed.current.translation())
      ;(band.current.geometry as unknown as MeshLineGeometry).setPoints(curve.getPoints(32))

      ang.copy(card.current.angvel() as THREE.Vector3)
      rot.copy(card.current.rotation() as unknown as THREE.Vector3)
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, true)
    }
  })

  return (
    <>
      <group position={[0, 4.4, 0]}>
        <RigidBody ref={fixed} {...seg} type="fixed" />
        <RigidBody position={[0.5, 0, 0]} ref={j1} {...seg}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1, 0, 0]} ref={j2} {...seg}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[1.5, 0, 0]} ref={j3} {...seg}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[2, 0, 0]}
          ref={card}
          {...seg}
          type={dragged ? "kinematicPosition" : "dynamic"}
        >
          <CuboidCollider args={[0.8, 1.125, 0.01]} />
          <group
            position={[0, -1.2, -0.05]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e: ThreeEvent<PointerEvent>) => {
              ;(e.target as HTMLElement).releasePointerCapture?.(e.pointerId)
              drag(false)
            }}
            onPointerDown={(e: ThreeEvent<PointerEvent>) => {
              ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
              drag(
                new THREE.Vector3()
                  .copy(e.point)
                  .sub(vec.copy(card.current!.translation() as THREE.Vector3)),
              )
            }}
          >
            {/* La credencial: una caja fina. Frente y dorso llevan su textura;
                los cantos van en un material plano. */}
            {/* El cuerpo de la credencial: una caja con las esquinas redondeadas.
                Antes era un box recto y las esquinas redondas vivian solo en la
                textura, asi que se veia el escalon. */}
            <RoundedBox
              position={[0, 1.2, 0]}
              args={[CARD_W, CARD_H, 0.04]}
              radius={CARD_R}
              smoothness={4}
              castShadow
            >
              <meshStandardMaterial color={EDGE_COLOR} roughness={0.5} metalness={0.25} />
            </RoundedBox>
            {/* Frente y dorso van como laminas apenas despegadas del cuerpo, cada
                una con su textura y con la misma curva en las esquinas.

                Se montan recien cuando la textura existe: con el material puesto y
                el map todavia sin subir a la GPU, la credencial parpadea en blanco
                sobre el fondo negro. Hasta entonces se ve el cuerpo oscuro. */}
            {faces && (
            <>
            <mesh position={[0, 1.2, 0.022]} geometry={faceGeo}>
              <meshPhysicalMaterial
                map={faces.front}
                clearcoat={1}
                clearcoatRoughness={0.2}
                roughness={0.45}
                metalness={0.2}
              />
            </mesh>
            <mesh position={[0, 1.2, -0.022]} rotation={[0, Math.PI, 0]} geometry={faceGeo}>
              <meshPhysicalMaterial
                map={faces.back}
                clearcoat={1}
                clearcoatRoughness={0.2}
                roughness={0.45}
                metalness={0.2}
              />
            </mesh>
            </>
            )}
            {/* El clip. Pisa el borde de arriba de la credencial y llega hasta donde
                termina el cordon (1.25 en coordenadas del cuerpo), asi la union no
                tiene aire en el medio. */}
            <mesh position={[0, 2.39, 0]}>
              <boxGeometry args={[0.46, 0.22, 0.09]} />
              <meshStandardMaterial color="#D6D3D1" roughness={0.35} metalness={0.7} />
            </mesh>
          </group>
        </RigidBody>
      </group>

      {/* Dos motivos por los que el cordon parpadeaba, los dos aca:

          frustumCulled={false}: setPoints() de meshline no recalcula la bounding
          sphere (lo hace three una sola vez, perezosamente, con los puntos del primer
          frame). La geometria se reescribe en cada frame, la esfera queda donde
          estaba, y three terminaba dando el cordon por fuera de camara.

          Y los `args` del material se crean una sola vez. Antes eran un objeto literal
          escrito en el JSX, o sea una referencia nueva en cada render, y r3f reconstruye
          la instancia cuando un arg cambia de referencia: cada hover y cada click sobre
          la credencial tiraba el material a la basura y recompilaba el shader, asi que
          el cordon desaparecia justo al tocar la card. El tamano sigue entrando por la
          prop `resolution`, que r3f copia sobre el uniform cuando cambia la ventana. */}
      <mesh ref={band} frustumCulled={false}>
        <meshLineGeometry />
        <meshLineMaterial
          args={bandArgs}
          color={BAND_COLOR}
          resolution={new THREE.Vector2(width, height)}
          lineWidth={0.42}
        />
      </mesh>
    </>
  )
}

export default function Lanyard({ copy, active = true }: { copy: BadgeCopy; active?: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8.2], fov: 25 }}
      // Fuera de pantalla se congela el loop: no hay por que seguir simulando
      // fisica mientras se lee el resto de la pagina.
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
      // pan-y: la credencial se agarra y se tira, pero la pagina sigue scrolleando.
      style={{ touchAction: "pan-y" }}
    >
      <ambientLight intensity={Math.PI * 0.6} />
      <Physics gravity={[0, -40, 0]} timeStep={1 / 60}>
        <Band copy={copy} />
      </Physics>
      <Environment blur={0.75}>
        <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={8} color="#E8742A" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
      </Environment>
    </Canvas>
  )
}
