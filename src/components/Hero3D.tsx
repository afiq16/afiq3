import React, { useEffect, useRef } from 'react'
import * as THREE from 'three'

interface Hero3DProps {
  className?: string
}

export const Hero3D: React.FC<Hero3DProps> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = mountRef.current
    if (!container) return

    // Scene, Camera, Renderer
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x030014, 0.05)

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )
    camera.position.z = 7

    const isMobile = window.innerWidth < 768
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance',
    })
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    container.appendChild(renderer.domElement)

    // Main 3D Group
    const coreGroup = new THREE.Group()
    scene.add(coreGroup)

    let baseY = 0

    // Responsive scaling & positioning: compact on mobile so 3D scene doesn't overpower text
    const updateScale = () => {
      if (!container) return
      const width = container.clientWidth
      let scale = 1.0
      if (width < 480) {
        scale = 0.38
        baseY = 0.32
      } else if (width < 768) {
        scale = 0.52
        baseY = 0.20
      } else if (width < 1024) {
        scale = 0.72
        baseY = 0.10
      } else {
        scale = 0.92
        baseY = 0
      }
      coreGroup.scale.set(scale, scale, scale)
    }
    updateScale()

    // 1. Inner Crystalline Polyhedron (Obsidian Cyber Crystal with Diamond Facets)
    const innerGeometry = new THREE.IcosahedronGeometry(1.3, 0)
    const innerMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x060919,
      emissive: 0x08152b,
      emissiveIntensity: 0.15,
      roughness: 0.08,
      metalness: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.78,
      flatShading: true,
    })
    const innerMesh = new THREE.Mesh(innerGeometry, innerMaterial)
    coreGroup.add(innerMesh)

    // 2. Outer Wireframe Crystalline Cage
    const outerGeometry = new THREE.IcosahedronGeometry(1.75, 1)
    const outerMaterial = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x8b5cf6,
      emissiveIntensity: 0.3,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    })
    const outerMesh = new THREE.Mesh(outerGeometry, outerMaterial)
    coreGroup.add(outerMesh)

    // 3. Glowing Cyber Nodes on Vertices of Outer Cage
    const nodeGeometry = new THREE.SphereGeometry(0.035, 8, 8)
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    const nodeCount = 30
    const nodeGroup = new THREE.Group()
    const posAttribute = outerGeometry.getAttribute('position')
    for (let i = 0; i < Math.min(nodeCount, posAttribute.count); i += 2) {
      const node = new THREE.Mesh(nodeGeometry, nodeMaterial)
      node.position.set(
        posAttribute.getX(i),
        posAttribute.getY(i),
        posAttribute.getZ(i)
      )
      nodeGroup.add(node)
    }
    coreGroup.add(nodeGroup)

    // 4. Orbital Hologram Torus Ring 1 (Electric Blue)
    const ring1Geometry = new THREE.TorusGeometry(2.35, 0.018, 16, 120)
    const ring1Material = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.38,
      wireframe: true,
    })
    const ring1 = new THREE.Mesh(ring1Geometry, ring1Material)
    ring1.rotation.x = Math.PI / 3
    ring1.rotation.y = Math.PI / 6
    coreGroup.add(ring1)

    // 5. Orbital Hologram Torus Ring 2 (Violet / Neon Purple)
    const ring2Geometry = new THREE.TorusGeometry(2.65, 0.016, 16, 120)
    const ring2Material = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.32,
      wireframe: true,
    })
    const ring2 = new THREE.Mesh(ring2Geometry, ring2Material)
    ring2.rotation.x = -Math.PI / 4
    ring2.rotation.y = -Math.PI / 3
    coreGroup.add(ring2)

    // 6. Dynamic Star / Nebula Particles Field (Optimized count for mobile vs desktop)
    const particleCount = isMobile ? 450 : 1000
    const particleGeometry = new THREE.BufferGeometry()
    const particlePositions = new Float32Array(particleCount * 3)
    const particleColors = new Float32Array(particleCount * 3)

    const colorCyan = new THREE.Color(0x00f0ff)
    const colorViolet = new THREE.Color(0x8b5cf6)
    const colorMagenta = new THREE.Color(0xd946ef)

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3
      // Distributed in spherical volume
      const radius = 3.5 + Math.random() * 12
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(Math.random() * 2 - 1)

      particlePositions[i3] = radius * Math.sin(phi) * Math.cos(theta)
      particlePositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      particlePositions[i3 + 2] = radius * Math.cos(phi)

      // Random color gradient between cyan, violet, magenta
      const randColor = Math.random()
      const chosenColor =
        randColor < 0.4 ? colorCyan : randColor < 0.75 ? colorViolet : colorMagenta

      particleColors[i3] = chosenColor.r
      particleColors[i3 + 1] = chosenColor.g
      particleColors[i3 + 2] = chosenColor.b
    }

    particleGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(particlePositions, 3)
    )
    particleGeometry.setAttribute(
      'color',
      new THREE.BufferAttribute(particleColors, 3)
    )

    // Point particle texture via canvas
    const createParticleTexture = () => {
      const canvas = document.createElement('canvas')
      canvas.width = 32
      canvas.height = 32
      const ctx = canvas.getContext('2d')
      if (ctx) {
        const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
        gradient.addColorStop(0.3, 'rgba(0, 240, 255, 0.8)')
        gradient.addColorStop(0.8, 'rgba(139, 92, 246, 0.2)')
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, 32, 32)
      }
      return new THREE.CanvasTexture(canvas)
    }

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      map: createParticleTexture(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })

    const particleSystem = new THREE.Points(particleGeometry, particleMaterial)
    scene.add(particleSystem)

    // Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
    scene.add(ambientLight)

    const cyanLight = new THREE.PointLight(0x00f0ff, 5, 25)
    cyanLight.position.set(4, 3, 5)
    scene.add(cyanLight)

    const violetLight = new THREE.PointLight(0x8b5cf6, 4.5, 25)
    violetLight.position.set(-4, -3, 4)
    scene.add(violetLight)

    const magentaLight = new THREE.PointLight(0xd946ef, 3, 20)
    magentaLight.position.set(0, 5, -2)
    scene.add(magentaLight)

    // Mouse Interaction Tracking with Smooth Damping
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      const clientX = e.clientX - rect.left
      const clientY = e.clientY - rect.top
      mouse.targetX = (clientX / rect.width) * 2 - 1
      mouse.targetY = -(clientY / rect.height) * 2 + 1
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    // Resize Handler
    const handleResize = () => {
      if (!container) return
      const width = container.clientWidth
      const height = container.clientHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      updateScale()
    }

    window.addEventListener('resize', handleResize)

    // Animation Render Loop
    let animationFrameId: number
    let clock = new THREE.Clock()

    // Viewport Intersection Observer: Pause loop when Hero is scrolled out of view to eliminate lag
    let isVisible = true
    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = isVisible
        isVisible = entry.isIntersecting
        if (!wasVisible && isVisible) {
          clock.start()
          animate()
        }
      },
      { threshold: 0.05 }
    )
    observer.observe(container)

    const animate = () => {
      if (!isVisible) return
      animationFrameId = requestAnimationFrame(animate)
      const elapsedTime = clock.getElapsedTime()

      // Smooth mouse lerping
      mouse.x += (mouse.targetX - mouse.x) * 0.05
      mouse.y += (mouse.targetY - mouse.y) * 0.05

      // Core rotation with subtle wobble
      innerMesh.rotation.x = elapsedTime * 0.25 + mouse.y * 0.4
      innerMesh.rotation.y = elapsedTime * 0.35 + mouse.x * 0.4

      outerMesh.rotation.x = -elapsedTime * 0.18 + mouse.y * 0.3
      outerMesh.rotation.y = -elapsedTime * 0.22 + mouse.x * 0.3

      nodeGroup.rotation.x = outerMesh.rotation.x
      nodeGroup.rotation.y = outerMesh.rotation.y

      // Torus rings rotation
      ring1.rotation.z = elapsedTime * 0.4
      ring1.rotation.x = Math.PI / 3 + mouse.y * 0.2
      ring1.rotation.y = Math.PI / 6 + mouse.x * 0.2

      ring2.rotation.z = -elapsedTime * 0.3
      ring2.rotation.x = -Math.PI / 4 + mouse.y * 0.25
      ring2.rotation.y = -Math.PI / 3 + mouse.x * 0.25

      // Gentle floating breathing bounce around baseY
      coreGroup.position.y = baseY + Math.sin(elapsedTime * 1.5) * 0.14
      coreGroup.position.x = mouse.x * 0.35
      coreGroup.position.z = Math.cos(elapsedTime * 1.2) * 0.1

      // Dynamic light movement
      cyanLight.position.x = Math.sin(elapsedTime * 0.8) * 4 + mouse.x * 2
      cyanLight.position.y = Math.cos(elapsedTime * 0.8) * 3 + mouse.y * 2

      violetLight.position.x = -Math.cos(elapsedTime * 0.7) * 4
      violetLight.position.y = -Math.sin(elapsedTime * 0.7) * 3

      // Rotate particle nebula field slowly
      particleSystem.rotation.y = elapsedTime * 0.03
      particleSystem.rotation.x = elapsedTime * 0.015

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId)
      observer.disconnect()
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('resize', handleResize)

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement)
      }

      // Dispose Three.js memory cleanly
      innerGeometry.dispose()
      innerMaterial.dispose()
      outerGeometry.dispose()
      outerMaterial.dispose()
      ring1Geometry.dispose()
      ring1Material.dispose()
      ring2Geometry.dispose()
      ring2Material.dispose()
      particleGeometry.dispose()
      particleMaterial.dispose()
      nodeGeometry.dispose()
      nodeMaterial.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={mountRef}
      className={`relative w-full h-full pointer-events-auto ${className}`}
      aria-hidden="true"
    />
  )
}
