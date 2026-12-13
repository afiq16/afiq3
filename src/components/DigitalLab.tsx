import React, { useState, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { sound } from '../utils/sound'
import {
  Sparkles,
  Sliders,
  Code2,
  Copy,
  Check,
  Palette,
  Layers,
} from 'lucide-react'

type GeometryType = 'octahedron' | 'torusKnot' | 'icosahedron' | 'box'

const COLOR_PRESETS = [
  { name: 'Neon Cyan', hex: '#00f0ff', emissive: '#004466' },
  { name: 'Electric Violet', hex: '#a855f7', emissive: '#4a1582' },
  { name: 'Emerald Matrix', hex: '#10b981', emissive: '#064e3b' },
  { name: 'Cyber Rose', hex: '#f43f5e', emissive: '#881337' },
]

export const DigitalLab: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [geometryType, setGeometryType] = useState<GeometryType>('octahedron')
  const [rotationSpeed, setRotationSpeed] = useState(1.2)
  const [wireframe, setWireframe] = useState(true)
  const [activeColor, setActiveColor] = useState(COLOR_PRESETS[0])
  const [scale, setScale] = useState(1.0)
  const [activeTab, setActiveTab] = useState<'controls' | 'code'>('controls')
  const [copied, setCopied] = useState(false)

  // Three.js scene refs
  const meshRef = useRef<THREE.Mesh | null>(null)
  const innerMeshRef = useRef<THREE.Mesh | null>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const isVisibleRef = useRef(true)

  // Initialize Three.js Canvas
  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight || 420

    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.z = 5.5

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(width, height)
    rendererRef.current = renderer
    container.appendChild(renderer.domElement)

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambient)

    const pointLight1 = new THREE.PointLight(new THREE.Color(activeColor.hex), 2.5, 50)
    pointLight1.position.set(5, 5, 5)
    scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0x7c3aed, 2, 50)
    pointLight2.position.set(-5, -5, -2)
    scene.add(pointLight2)

    // Create Mesh
    const createGeom = (type: GeometryType) => {
      switch (type) {
        case 'octahedron':
          return new THREE.OctahedronGeometry(1.6, 2)
        case 'torusKnot':
          return new THREE.TorusKnotGeometry(1.1, 0.35, 128, 32)
        case 'icosahedron':
          return new THREE.IcosahedronGeometry(1.5, 2)
        case 'box':
          return new THREE.BoxGeometry(1.8, 1.8, 1.8, 4, 4, 4)
      }
    }

    const geom = createGeom(geometryType)
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(activeColor.hex),
      emissive: new THREE.Color(activeColor.emissive),
      wireframe: wireframe,
      roughness: 0.2,
      metalness: 0.8,
    })

    const mesh = new THREE.Mesh(geom, mat)
    scene.add(mesh)
    meshRef.current = mesh

    // Inner Core glowing sphere
    const innerGeom = new THREE.SphereGeometry(0.7, 16, 16)
    const innerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(activeColor.hex),
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    })
    const innerMesh = new THREE.Mesh(innerGeom, innerMat)
    scene.add(innerMesh)
    innerMeshRef.current = innerMesh

    // Viewport IntersectionObserver to pause rendering when offscreen
    let animId: number
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting
      },
      { threshold: 0.05 }
    )
    observer.observe(container)

    // Animation loop
    const animate = () => {
      animId = requestAnimationFrame(animate)
      if (!isVisibleRef.current) return

      if (meshRef.current) {
        meshRef.current.rotation.x += 0.005 * rotationSpeed
        meshRef.current.rotation.y += 0.008 * rotationSpeed
        meshRef.current.scale.setScalar(scale)
      }

      if (innerMeshRef.current) {
        innerMeshRef.current.rotation.x -= 0.004 * rotationSpeed
        innerMeshRef.current.rotation.y -= 0.006 * rotationSpeed
      }

      renderer.render(scene, camera)
    }
    animate()

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current) return
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight || 420
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      rendererRef.current.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animId)
      observer.disconnect()
      window.removeEventListener('resize', handleResize)
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      geom.dispose()
      mat.dispose()
      innerGeom.dispose()
      innerMat.dispose()
      renderer.dispose()
    }
  }, [geometryType, wireframe, activeColor])

  const copyCodeSnippet = () => {
    sound.playClick()
    const code = `// AFIQ Digital Lab — Three.js Spatial Shader Preset
import * as THREE from 'three';

const scene = new THREE.Scene();
const geometry = new THREE.${
      geometryType === 'octahedron'
        ? 'OctahedronGeometry(1.6, 2)'
        : geometryType === 'torusKnot'
        ? 'TorusKnotGeometry(1.1, 0.35, 128, 32)'
        : geometryType === 'icosahedron'
        ? 'IcosahedronGeometry(1.5, 2)'
        : 'BoxGeometry(1.8, 1.8, 1.8, 4, 4, 4)'
    };

const material = new THREE.MeshStandardMaterial({
  color: '${activeColor.hex}',
  emissive: '${activeColor.emissive}',
  wireframe: ${wireframe},
  metalness: 0.85,
  roughness: 0.15,
});

const mesh = new THREE.Mesh(geometry, material);
mesh.scale.setScalar(${scale.toFixed(2)});
scene.add(mesh);

// 60FPS Clamped Render Loop
function animate() {
  requestAnimationFrame(animate);
  mesh.rotation.x += ${(0.005 * rotationSpeed).toFixed(4)};
  mesh.rotation.y += ${(0.008 * rotationSpeed).toFixed(4)};
}`

    navigator.clipboard.writeText(code)
    sound.playSuccess()
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <section id="digital-lab" className="relative scroll-mt-24 sm:scroll-mt-28 lg:scroll-mt-32 py-6 sm:py-8 lg:py-10 px-4 sm:px-8 max-w-7xl mx-auto z-10">
      {/* Background ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-cyan-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-8 space-y-2.5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-mono text-xs">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>INNOVATION 03 • INTERACTIVE 3D PLAYGROUND</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          AFIQ Digital Lab
        </h2>
        <p className="text-slate-400 text-sm font-sans leading-relaxed">
          Interactive WebGL shader & geometry generator. Tune parameters in real-time, inspect mathematical topologies, and export clean Three.js engine code.
        </p>
      </div>

      {/* Main Lab Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl glass-panel border border-white/10 bg-[#060913]/80 p-6 sm:p-10 shadow-2xl backdrop-blur-2xl">
        {/* Left: 3D Viewport */}
        <div className="lg:col-span-7 relative w-full h-[380px] sm:h-[460px] rounded-2xl bg-black/60 border border-white/10 overflow-hidden flex items-center justify-center group">
          <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

          {/* Telemetry Overlay in Viewport */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-2 pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest bg-black/60 px-2 py-1 rounded border border-white/10 backdrop-blur-md">
              GLSL Core • 60 FPS Clamped
            </span>
          </div>

          <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 pointer-events-none">
            <span className="bg-black/60 px-2.5 py-1 rounded border border-white/10 backdrop-blur-md">
              Poly: {geometryType.toUpperCase()}
            </span>
            <span className="bg-black/60 px-2.5 py-1 rounded border border-white/10 backdrop-blur-md">
              DPR: 1.5x Clamped
            </span>
          </div>
        </div>

        {/* Right: Interactive Controller & Code Inspector */}
        <div className="lg:col-span-5 space-y-6">
          {/* Tab Switcher */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              onClick={() => {
                sound.playClick()
                setActiveTab('controls')
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition ${
                activeTab === 'controls'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Shader Controls</span>
            </button>

            <button
              onClick={() => {
                sound.playClick()
                setActiveTab('code')
              }}
              className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold flex items-center justify-center gap-2 transition ${
                activeTab === 'code'
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Live Code</span>
            </button>
          </div>

          {activeTab === 'controls' ? (
            <div className="space-y-5 animate-fade-in">
              {/* Geometry Selector */}
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-2 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Geometric Topology</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'octahedron', label: 'Cyber Crystal' },
                    { id: 'torusKnot', label: 'Quantum Knot' },
                    { id: 'icosahedron', label: 'Geodesic Sphere' },
                    { id: 'box', label: 'Hypercube' },
                  ].map((geom) => (
                    <button
                      key={geom.id}
                      onClick={() => {
                        sound.playClick()
                        setGeometryType(geom.id as GeometryType)
                      }}
                      className={`py-2 px-3 rounded-xl text-xs font-mono border text-left transition ${
                        geometryType === geom.id
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold'
                          : 'bg-white/[0.02] text-slate-400 border-white/10 hover:border-white/20'
                      }`}
                    >
                      {geom.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Presets */}
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-2 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Emissive Neon Hue</span>
                </label>
                <div className="flex items-center gap-2">
                  {COLOR_PRESETS.map((p) => (
                    <button
                      key={p.name}
                      onClick={() => {
                        sound.playClick()
                        setActiveColor(p)
                      }}
                      className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-mono border flex items-center justify-center gap-1.5 transition ${
                        activeColor.name === p.name
                          ? 'bg-white/10 text-white border-white/40 shadow-lg'
                          : 'bg-white/[0.02] text-slate-400 border-white/10'
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.hex }} />
                      <span className="truncate">{p.name.split(' ')[1]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Rotation Speed Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1.5">
                  <span>Rotation Velocity</span>
                  <span className="text-cyan-300 font-bold">{rotationSpeed.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="3.0"
                  step="0.1"
                  value={rotationSpeed}
                  onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-white/10 rounded-lg h-1.5 cursor-pointer"
                />
              </div>

              {/* Scale Slider */}
              <div>
                <div className="flex justify-between text-xs font-mono text-slate-400 mb-1.5">
                  <span>Spatial Scale</span>
                  <span className="text-cyan-300 font-bold">{scale.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.4"
                  step="0.05"
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 bg-white/10 rounded-lg h-1.5 cursor-pointer"
                />
              </div>

              {/* Wireframe Mode Toggle */}
              <div className="pt-2">
                <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/10 cursor-pointer">
                  <span className="text-xs font-mono text-slate-300">Wireframe Matrix Shading</span>
                  <input
                    type="checkbox"
                    checked={wireframe}
                    onChange={(e) => {
                      sound.playClick()
                      setWireframe(e.target.checked)
                    }}
                    className="w-4 h-4 accent-cyan-400 rounded"
                  />
                </label>
              </div>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div className="relative p-4 rounded-xl bg-black/80 border border-white/10 text-[11px] font-mono text-cyan-300 max-h-[290px] overflow-y-auto scrollbar-thin">
                <pre className="whitespace-pre-wrap leading-relaxed">
{`// Three.js Shader Topology
const geom = new THREE.${
  geometryType === 'octahedron'
    ? 'OctahedronGeometry(1.6, 2)'
    : geometryType === 'torusKnot'
    ? 'TorusKnotGeometry(1.1, 0.35, 128, 32)'
    : geometryType === 'icosahedron'
    ? 'IcosahedronGeometry(1.5, 2)'
    : 'BoxGeometry(1.8, 1.8, 1.8, 4, 4, 4)'
};
const mat = new THREE.MeshStandardMaterial({
  color: '${activeColor.hex}',
  emissive: '${activeColor.emissive}',
  wireframe: ${wireframe},
  roughness: 0.2,
  metalness: 0.8
});
const mesh = new THREE.Mesh(geom, mat);
mesh.scale.setScalar(${scale.toFixed(2)});`}
                </pre>
              </div>

              <button
                onClick={copyCodeSnippet}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold font-mono text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Code Copied to Clipboard!' : 'Copy Three.js Code'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
