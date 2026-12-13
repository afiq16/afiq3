import React, { useEffect, useState } from 'react'

export const CustomCursor: React.FC = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 })
  const [trailingPos, setTrailingPos] = useState({ x: -100, y: -100 })
  const [isHovering, setIsHovering] = useState(false)
  const [isPointerDown, setIsPointerDown] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isTouchDevice, setIsTouchDevice] = useState(false)
  const [isEnabled, setIsEnabled] = useState(() => localStorage.getItem('afiq_cursor_enabled') !== 'false')

  useEffect(() => {
    const handlePrefChange = (e: any) => {
      if (e.detail?.cursor !== undefined) {
        setIsEnabled(e.detail.cursor)
      } else if (e.detail?.reset) {
        setIsEnabled(true)
      }
    }

    window.addEventListener('afiq_preferences_changed', handlePrefChange)
    return () => window.removeEventListener('afiq_preferences_changed', handlePrefChange)
  }, [])

  useEffect(() => {
    // Check if device is touch-enabled
    if (
      'ontouchstart' in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches
    ) {
      setIsTouchDevice(true)
      return
    }

    const onMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY })
      if (!isVisible) setIsVisible(true)

      // Check if hovering interactive element
      const target = e.target as HTMLElement | null
      if (target) {
        const interactive =
          target.closest('a, button, input, textarea, select, [role="button"], .interactive') !==
          null
        setIsHovering(interactive)
      }
    }

    const onMouseDown = () => setIsPointerDown(true)
    const onMouseUp = () => setIsPointerDown(false)
    const onMouseLeave = () => setIsVisible(false)
    const onMouseEnter = () => setIsVisible(true)

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('mouseenter', onMouseEnter)

    // Smooth trailing animation loop
    let animationFrame: number
    const updateTrailing = () => {
      setTrailingPos((prev) => ({
        x: prev.x + (position.x - prev.x) * 0.18,
        y: prev.y + (position.y - prev.y) * 0.18,
      }))
      animationFrame = requestAnimationFrame(updateTrailing)
    }
    animationFrame = requestAnimationFrame(updateTrailing)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('mouseenter', onMouseEnter)
      cancelAnimationFrame(animationFrame)
    }
  }, [position.x, position.y, isVisible])

  if (!isEnabled || isTouchDevice || !isVisible) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-[999999] overflow-hidden transition-opacity duration-300">
      {/* Inner Glowing Center Dot */}
      <div
        className="fixed w-2.5 h-2.5 -ml-1.25 -mt-1.25 rounded-full bg-cyan-400 shadow-[0_0_12px_#00f0ff] pointer-events-none transition-transform duration-75"
        style={{
          transform: `translate3d(${position.x}px, ${position.y}px, 0) scale(${
            isPointerDown ? 0.7 : isHovering ? 1.5 : 1
          })`,
        }}
      />

      {/* Outer Trailing Glowing Aura Ring */}
      <div
        className={`fixed rounded-full pointer-events-none border transition-all duration-200 ease-out flex items-center justify-center ${
          isHovering
            ? 'w-14 h-14 -ml-7 -mt-7 border-cyan-400/80 bg-cyan-500/10 backdrop-blur-[1px] shadow-[0_0_20px_rgba(0,240,255,0.4)]'
            : isPointerDown
            ? 'w-8 h-8 -ml-4 -mt-4 border-violet-400/90 bg-violet-500/20 shadow-[0_0_15px_rgba(139,92,246,0.5)]'
            : 'w-9 h-9 -ml-4.5 -mt-4.5 border-cyan-500/40 shadow-[0_0_10px_rgba(0,240,255,0.15)]'
        }`}
        style={{
          transform: `translate3d(${trailingPos.x}px, ${trailingPos.y}px, 0)`,
        }}
      >
        {isHovering && (
          <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-ping opacity-75" />
        )}
      </div>
    </div>
  )
}
