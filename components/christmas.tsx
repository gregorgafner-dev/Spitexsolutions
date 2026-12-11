import type { ReactNode } from 'react'

const SNOWFLAKES = [
  { left: '4%', size: 18, delay: '0s', duration: '16s', opacity: 0.9 },
  { left: '11%', size: 10, delay: '-4s', duration: '12s', opacity: 0.7 },
  { left: '18%', size: 22, delay: '-9s', duration: '18s', opacity: 0.85 },
  { left: '27%', size: 12, delay: '-2s', duration: '13s', opacity: 0.75 },
  { left: '34%', size: 16, delay: '-11s', duration: '15s', opacity: 0.8 },
  { left: '42%', size: 9, delay: '-6s', duration: '11s', opacity: 0.65 },
  { left: '49%', size: 20, delay: '-1s', duration: '17s', opacity: 0.9 },
  { left: '57%', size: 11, delay: '-8s', duration: '12s', opacity: 0.7 },
  { left: '64%', size: 17, delay: '-13s', duration: '16s', opacity: 0.82 },
  { left: '72%', size: 8, delay: '-3s', duration: '10s', opacity: 0.6 },
  { left: '79%', size: 21, delay: '-7s', duration: '19s', opacity: 0.88 },
  { left: '86%', size: 13, delay: '-12s', duration: '14s', opacity: 0.75 },
  { left: '93%', size: 18, delay: '-5s', duration: '15s', opacity: 0.85 },
  { left: '8%', size: 14, delay: '-15s', duration: '20s', opacity: 0.55 },
  { left: '53%', size: 24, delay: '-10s', duration: '21s', opacity: 0.5 },
  { left: '88%', size: 15, delay: '-16s', duration: '18s', opacity: 0.6 },
]

export function isChristmasSeason(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Zurich',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date)
  const month = Number(parts.find((part) => part.type === 'month')?.value)
  const day = Number(parts.find((part) => part.type === 'day')?.value)
  return month === 12 || (month === 1 && day <= 6)
}

export function ChristmasLights({ count = 12 }: { count?: number }) {
  if (!isChristmasSeason()) return null

  return (
    <div className="xmas-lights" aria-hidden="true">
      {Array.from({ length: count }, (_, light) => (
        <span key={light} style={{ animationDelay: `${light * 0.15}s` }} />
      ))}
    </div>
  )
}

export function ChristmasGreeting({ light = false }: { light?: boolean }) {
  if (!isChristmasSeason()) return null

  return (
    <p className={`${light ? 'xmas-greeting-light' : 'xmas-greeting'} text-center mt-3`}>
      Frohe Weihnachten
    </p>
  )
}

export function ChristmasAtmosphere() {
  if (!isChristmasSeason()) return null

  return (
    <>
      <div className="xmas-sky pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />
      <div className="pointer-events-none fixed inset-0 z-[8] overflow-hidden" aria-hidden="true">
        {SNOWFLAKES.map((flake) => (
          <span
            key={`${flake.left}-${flake.delay}`}
            className="xmas-flake"
            style={{
              left: flake.left,
              fontSize: flake.size,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              opacity: flake.opacity,
            }}
          >
            ❄
          </span>
        ))}
      </div>
      <div className="xmas-lights xmas-lights-bar pointer-events-none" aria-hidden="true">
        {Array.from({ length: 28 }, (_, light) => (
          <span key={light} style={{ animationDelay: `${light * 0.12}s` }} />
        ))}
      </div>
    </>
  )
}

export function ChristmasShell({ children }: { children: ReactNode }) {
  if (!isChristmasSeason()) return children

  return (
    <div className="min-h-full p-3 pt-7 sm:p-4">
      <div className="min-h-full rounded-2xl bg-[#f8fafc] shadow-2xl shadow-black/30">
        {children}
      </div>
    </div>
  )
}
