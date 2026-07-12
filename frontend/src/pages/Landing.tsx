import { useEffect, useRef, useState, useCallback } from 'react'
import { Search } from 'lucide-react'

const FEATURES = [
  'AI-Powered Investment Research',
  'Real-Time Financial Data',
  'Peer & Competitor Analysis',
  'Earnings Intelligence',
  'News Aggregation',
  'Structured Valuation Metrics',
]

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  alpha: number
}

export default function Landing() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const particlesRef = useRef<Particle[]>([])

  const [featureIdx, setFeatureIdx] = useState(0)
  const [visible, setVisible] = useState(true)
  const [query, setQuery] = useState('')

  const buildParticles = useCallback((w: number, h: number) => {
    particlesRef.current = Array.from({ length: 80 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.35 + 0.1,
    }))
  }, [])

  // Canvas particle network
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      buildParticles(canvas.width, canvas.height)
    }

    resize()
    window.addEventListener('resize', resize)

    const MAX_DIST = 140

    const tick = () => {
      const { width: w, height: h } = canvas
      ctx.clearRect(0, 0, w, h)

      const ps = particlesRef.current

      for (const p of ps) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > w) p.vx *= -1
        if (p.y < 0 || p.y > h) p.vy *= -1
      }

      // Draw connecting lines
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) {
          const dx = ps[i].x - ps[j].x
          const dy = ps[i].y - ps[j].y
          const d = Math.sqrt(dx * dx + dy * dy)
          if (d < MAX_DIST) {
            ctx.beginPath()
            ctx.moveTo(ps[i].x, ps[i].y)
            ctx.lineTo(ps[j].x, ps[j].y)
            ctx.strokeStyle = `rgba(96,165,250,${0.1 * (1 - d / MAX_DIST)})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      // Draw dots
      for (const p of ps) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(96,165,250,${p.alpha})`
        ctx.fill()
      }

      animRef.current = requestAnimationFrame(tick)
    }

    animRef.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animRef.current)
    }
  }, [buildParticles])

  // Rotating feature label
  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false)
      setTimeout(() => {
        setFeatureIdx(i => (i + 1) % FEATURES.length)
        setVisible(true)
      }, 350)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative min-h-screen bg-[#080b14] overflow-hidden flex flex-col items-center justify-center">

      {/* Live particle background */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Soft radial glow behind content */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(59,130,246,0.06) 0%, transparent 70%)',
        }}
      />

      {/* Page content */}
      <div className="relative z-10 flex flex-col items-center w-full px-6">

        {/* Wordmark */}
        <div className="mb-10 text-center select-none">
          <h1 className="text-6xl font-bold tracking-tight text-white">
            Market<span className="text-blue-400">Lens</span>
          </h1>
          <p className="mt-4 text-[15px] text-gray-500 tracking-widest uppercase font-medium">
            Institutional-grade research, automated
          </p>
        </div>

        {/* Search input */}
        <div className="w-full max-w-lg">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-600 transition-colors duration-200 group-focus-within:text-blue-400" />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search ticker or company name..."
              className="
                w-full
                bg-white/[0.04]
                border border-white/[0.08]
                rounded-2xl
                pl-11 pr-4 py-[14px]
                text-white text-[15px]
                placeholder-gray-600
                outline-none
                transition-all duration-200
                focus:border-blue-500/40
                focus:bg-white/[0.07]
                focus:shadow-[0_0_0_4px_rgba(59,130,246,0.08)]
              "
            />
          </div>
        </div>

        {/* Rotating feature bar */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="px-5 py-2.5 rounded-full border border-white/[0.07] bg-white/[0.03]">
            <span
              className="text-sm text-gray-400 transition-opacity duration-300"
              style={{ opacity: visible ? 1 : 0 }}
            >
              {FEATURES[featureIdx]}
            </span>
          </div>

          {/* Progress dots */}
          <div className="flex items-center gap-1.5">
            {FEATURES.map((_, i) => (
              <span
                key={i}
                className="block rounded-full transition-all duration-500"
                style={{
                  width: i === featureIdx ? '16px' : '6px',
                  height: '6px',
                  backgroundColor:
                    i === featureIdx
                      ? 'rgba(96,165,250,0.8)'
                      : 'rgba(255,255,255,0.15)',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
