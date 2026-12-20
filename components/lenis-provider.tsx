'use client'

import Lenis from 'lenis'
import { useEffect, useRef } from 'react'

interface LenisProviderProps {
  children: React.ReactNode
}

export function LenisProvider({ children }: LenisProviderProps) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    // Only initialize Lenis on desktop (not mobile)
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        wheelMultiplier: 1.5,
      })

      lenisRef.current = lenis

      function raf(time: number) {
        lenis.raf(time)
        requestAnimationFrame(raf)
      }

      requestAnimationFrame(raf)
    }

    return () => {
      lenisRef.current?.destroy()
    }
  }, [])

  return <>{children}</>
}