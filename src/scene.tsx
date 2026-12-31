import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as T from 'three'
import { Icon, prefersReduced } from './ui'

type SceneKind = 'hero' | 'shoe' | 'room'
type Render = (yaw: number, pitch: number) => void

const ivory = 0xf5ebdd
const navy = 0x102a43
const gold = 0xb99a58

function material(color: number, roughness = .7) {
  return new T.MeshStandardMaterial({ color, roughness })
}

function box(group: T.Group, size: number[], position: number[], surface: T.Material) {
  const mesh = new T.Mesh(new T.BoxGeometry(size[0], size[1], size[2]), surface)
  mesh.position.set(position[0], position[1], position[2])
  group.add(mesh)
  return mesh
}

function loft(sections: number[][], surface: T.Material, collar = false) {
  const vertices: number[] = []
  const faces: number[] = []
  const uvs: number[] = []
  const sides = 41
  const ringCount = 54
  const shape = new T.CatmullRomCurve3(sections.map(([x, center, width]) => new T.Vector3(x, center, width)))
  const heightProfile = new T.SplineCurve(sections.map(([, , , height], index) => new T.Vector2(index, height)))
  for (let index = 0; index <= ringCount; index++) {
    const progress = index / ringCount
    const { x, y: center, z: width } = shape.getPoint(progress)
    const { y: height } = heightProfile.getPoint(progress)
    for (let j = 0; j < sides; j++) {
      const angle = j / (sides - 1) * Math.PI * 2
      const vertical = Math.sin(angle)
      const dip = collar ? .36 * Math.max(0, 1 - ((x - 1.10) / .67) ** 2) * Math.max(0, (vertical - .61) / .39) : 0
      vertices.push(x, center + vertical * height - dip, Math.cos(angle) * width)
      uvs.push(progress, j / (sides - 1))
      if (!index || j === sides - 1) continue
      const a = (index - 1) * sides + j
      const b = a + 1
      faces.push(a, b, a + sides, b, b + sides, a + sides)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return new T.Mesh(geometry, surface)
}

function knitTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const ink = canvas.getContext('2d')!
  ink.fillStyle = '#dfd9ca'
  ink.fillRect(0, 0, 32, 32)
  for (let row = 0; row < 4; row++) {
    for (let column = -1; column < 4; column++) {
      const x = column * 8 + 4 + (row % 2) * 4
      const y = row * 8 + 4
      ink.fillStyle = '#766c61'
      ink.beginPath()
      ink.ellipse(x, y, 2.6, 1.2, -.55, 0, Math.PI * 2)
      ink.fill()
      ink.strokeStyle = '#f5ebdd'
      ink.stroke()
    }
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(28, 13)
  texture.anisotropy = 4
  return texture
}

function shoe(group: T.Group, color: string) {
  const dark = material(0x171e22)
  const foam = material(color === 'Carbon' ? 0x77736a : ivory)
  const upper = material(color === 'Carbon' ? 0x35392f : color === 'Dune' ? 0xb59c79 : 0xdad2c0)
  upper.map = knitTexture()
  upper.bumpMap = upper.map
  upper.bumpScale = .018
  for (const item of [dark, foam, upper]) item.side = T.DoubleSide
  const outline = [[-2.15,.36,.03,.06],[-2.05,.28,.40,.13],[-1.6,.19,.62,.18],[-.95,.13,.69,.21],[-.2,.14,.65,.23],[.55,.18,.6,.25],[1.25,.22,.56,.28],[1.8,.29,.49,.28],[1.96,.36,.29,.2],[2,.39,.01,.01]]
  group.add(loft(outline, foam))
  group.add(loft(outline.map(([x,y,z,h]) => [x,y-.21,z*.98,h*.45]), dark))
  group.add(loft([[-2.04,.39,.02,.02],[-1.94,.42,.36,.08],[-1.56,.51,.54,.21],[-.95,.62,.58,.27],[-.38,.76,.53,.40],[.16,.92,.51,.49],[.67,.91,.49,.47],[1.10,.91,.50,.43],[1.60,.90,.46,.45],[1.8,.82,.38,.35],[1.95,.55,.22,.14],[1.96,.44,.01,.01]], upper, true))
  const lace = material(color === 'Carbon' ? 0xaaa494 : 0xffead3)
  for (let i = 0; i < 7; i++) {
    const x = -1.19 + i * .205
    const y = .84 + i * .092
    const line = new T.CatmullRomCurve3([new T.Vector3(x - .06,y-.09,-.38),new T.Vector3(x,y+.065,0),new T.Vector3(x+.12,y-.09,.38)])
    group.add(new T.Mesh(new T.TubeGeometry(line, 12, .032, 8, false), lace))
  }
  const collar = new T.Mesh(new T.SphereGeometry(1, 32, 16), dark)
  collar.position.set(1.12, 1.14, 0)
  collar.scale.set(.47, .034, .29)
  group.add(collar)
  const loop = new T.CatmullRomCurve3([[1.64,1.06,0],[1.87,1.52,0],[2.02,1.50,0],[1.93,1.15,0]].map(([x,y,z]) => new T.Vector3(x,y,z)))
  group.add(new T.Mesh(new T.TubeGeometry(loop, 20, .045, 8, false), dark))
  for (const side of [-1, 1]) {
    const trim = new T.CatmullRomCurve3([[-1.75,.46,.34],[-1.27,.58,.55],[-.95,.55,.60],[-.55,.63,.58],[-.12,.82,.49],[.55,1.01,.46],[1.17,.96,.47],[1.67,1.03,.38]].map(([x,y,z]) => new T.Vector3(x,y,z*side)))
    group.add(new T.Mesh(new T.TubeGeometry(trim, 34, .047, 8, false), dark))
    for (let index = -8; index <= 8; index++) {
      const x = index * .21
      box(group, [.1,.055,.13], [x,-.10 + .045 * Math.abs(index / 3), side * (.63 - .028 * Math.max(0, Math.abs(index) - 2))], dark)
    }
  }
  group.position.y = -.5
}

function room(group: T.Group) {
  const stone = material(0xc4a77d)
  const plaster = material(0xe9dac1)
  const textile = material(ivory)
  const oak = material(0x826548)
  const taupe = material(0xaa8e66)
  const sea = material(0x496676, .4)
  box(group, [4.6,.16,3.65], [0,-.08,0], stone)
  box(group, [.14,2.25,3.6], [-2.23,1.07,0], plaster)
  const wall = new T.Shape()
  wall.moveTo(-2.2,0)
  wall.lineTo(-2.2,2.25)
  wall.lineTo(2.24,2.25)
  wall.lineTo(2.24,0)
  wall.closePath()
  const opening = new T.Path()
  opening.moveTo(.17,.18)
  opening.lineTo(1.87,.18)
  opening.lineTo(1.87,1.22)
  opening.absarc(1.02,1.22,.85,0,Math.PI,false)
  opening.closePath()
  wall.holes.push(opening)
  const arch = new T.Mesh(new T.ExtrudeGeometry(wall, { depth: .15, bevelEnabled: false, curveSegments: 38 }), plaster)
  arch.position.z = -1.80
  group.add(arch)
  box(group, [1.74,.09,.27], [1.02,.18,-1.71], oak)
  box(group, [1.73,.91,.045], [1.02,.63,-1.84], sea)
  box(group, [1.73,1.16,.045], [1.02,1.67,-1.85], material(0x9cb2ba))
  box(group, [.039,1.88,.12], [1.02,1.12,-1.72], oak)
  box(group, [2.1,.035,2.2], [-.71,.025,.35], taupe)
  box(group, [1.65,.35,1.9], [-.78,.25,-.18], oak)
  box(group, [1.62,.23,1.86], [-.78,.49,-.18], textile)
  box(group, [1.71,.8,.12], [-.78,.51,-1.18], oak)
  for (const x of [-1.16,-.39]) {
    const pillow = box(group, [.60,.11,.34], [x,.65,-.81], textile)
    pillow.rotation.x = -.18
  }
  box(group, [1.63,.04,.63], [-.78,.625,.26], taupe)
  box(group, [.41,.46,.41], [.37,.24,-.75], oak)
  box(group, [.045,.26,.045], [.37,.59,-.75], oak)
  const lamp = new T.Mesh(new T.CylinderGeometry(.12,.19,.20,24), textile)
  lamp.position.set(.37,.78,-.75)
  group.add(lamp)
  box(group, [.76,.11,.67], [1.3,.39,.54], oak)
  box(group, [.70,.18,.59], [1.3,.54,.54], textile)
  box(group, [.70,.52,.14], [1.3,.77,.28], textile)
  for (const [x, z] of [[1,.29],[1.58,.29],[1,.8],[1.58,.8]]) box(group, [.075,.39,.075], [x,.19,z], oak)
  group.position.y = -.78
}

function orbits(group: T.Group) {
  const line = new T.LineBasicMaterial({ color: gold, transparent: true, opacity: .55 })
  for (const [radius, tilt, spin] of [[2.31,.98,-.38],[2.47,1.02,-.38],[2.62,1.16,-.29]]) {
    const ring = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({ length: 100 }, (_, i) => {
      const angle = i / 100 * Math.PI * 2
      return new T.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), 0)
    })), line)
    ring.rotation.set(tilt, 0, spin)
    group.add(ring)
  }
}

export default function Scene({ type, color = 'Chalk', fallback }: { type: SceneKind; color?: string; fallback?: ReactNode }) {
  const node = useRef<HTMLDivElement>(null)
  const render = useRef<Render | null>(null)
  const pose = useRef({ yaw: type === 'room' ? -.54 : -.31, pitch: type === 'room' ? .49 : .30 })
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const target = node.current
    if (!target || failed) return
    let renderer: T.WebGLRenderer
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    } catch {
      setFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
    renderer.setClearColor(type === 'room' ? 0xe8dac6 : navy, type === 'hero' ? 0 : 1)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    target.appendChild(renderer.domElement)
    const scene = new T.Scene()
    const camera = new T.PerspectiveCamera(type === 'hero' ? 39 : 36, 1, .1, 60)
    camera.position.set(0,.25,type === 'hero' ? 8.5 : type === 'room' ? 10.7 : 8.8)
    const group = new T.Group()
    scene.add(group)
    if (type === 'hero') orbits(group)
    if (type === 'room') room(group)
    if (type === 'shoe') shoe(group, color)
    const ambient = new T.HemisphereLight(0xffefe2, 0x777c88, 2.1)
    const key = new T.DirectionalLight(0xffece0, 2.6)
    key.position.set(-3,6,3)
    const rim = new T.DirectionalLight(0xb5c5dc, 1.9)
    rim.position.set(3,1,-4)
    scene.add(ambient, key, rim)
    let frame = 0
    const draw = (yaw: number, pitch: number) => {
      group.rotation.set(pitch, yaw, type === 'shoe' ? -.13 : 0)
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; renderer.render(scene, camera) })
    }
    render.current = draw
    const observer = new ResizeObserver(() => {
      const { clientWidth, clientHeight } = target
      if (!clientWidth || !clientHeight) return
      camera.aspect = clientWidth / clientHeight
      camera.zoom = type === 'hero' ? Math.min(1, camera.aspect / 1.10) : Math.min(1, camera.aspect / 1.35)
      camera.updateProjectionMatrix()
      renderer.setSize(clientWidth, clientHeight)
      draw(pose.current.yaw, pose.current.pitch)
    })
    observer.observe(target)
    const lost = (event: Event) => { event.preventDefault(); setFailed(true) }
    renderer.domElement.addEventListener('webglcontextlost', lost)
    const aim = (event: PointerEvent) => {
      if (type !== 'hero' || prefersReduced()) return
      const bounds = target.getBoundingClientRect()
      draw((event.clientX - bounds.left - bounds.width / 2) / bounds.width * .36, (event.clientY - bounds.top - bounds.height / 2) / bounds.height * .22)
    }
    if (type === 'hero') target.parentElement?.addEventListener('pointermove', aim)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      target.parentElement?.removeEventListener('pointermove', aim)
      renderer.domElement.removeEventListener('webglcontextlost', lost)
      group.traverse((object) => {
        if (object instanceof T.Mesh || object instanceof T.Line) {
          object.geometry.dispose()
          if (object.material instanceof T.MeshStandardMaterial) object.material.map?.dispose()
          object.material.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
      render.current = null
    }
  }, [color, type, failed])

  const rotate = (yaw: number, pitch = 0) => {
    pose.current.yaw += yaw
    pose.current.pitch = T.MathUtils.clamp(pose.current.pitch + pitch, -.35, .95)
    render.current?.(pose.current.yaw, pose.current.pitch)
  }

  if (failed) return type === 'hero' ? null : <><p className="scene-fallback" role="status">3D is unavailable on this device. Showing the concept photograph.</p>{fallback}</>
  if (type === 'hero') return <div className="hero-webgl" ref={node} aria-hidden="true" />

  return <div className="scene">
    <div ref={node} className="scene-canvas" onPointerDown={(event) => {
      drag.current = { x: event.clientX, y: event.clientY }
      event.currentTarget.setPointerCapture(event.pointerId)
    }} onPointerMove={(event) => {
      if (!drag.current) return
      rotate((event.clientX - drag.current.x) * .012, (event.clientY - drag.current.y) * .008)
      drag.current = { x: event.clientX, y: event.clientY }
    }} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }} />
    <div className="scene-controls"><button type="button" className="icon-btn" onClick={() => rotate(-.40)} aria-label="Rotate left"><Icon name="left" /></button><span>Drag to rotate</span><button type="button" className="icon-btn" onClick={() => rotate(.40)} aria-label="Rotate right"><Icon name="right" /></button></div>
  </div>
}
