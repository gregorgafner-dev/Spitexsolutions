import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'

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

const LIGHTS = Array.from({ length: 12 }, (_, index) => index)

function isChristmasSeason(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Zurich',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(date)
  const month = Number(parts.find((part) => part.type === 'month')?.value)
  const day = Number(parts.find((part) => part.type === 'day')?.value)
  return month === 12 || (month === 1 && day <= 6)
}

export default function Home() {
  const festive = isChristmasSeason()

  return (
    <div
      className={
        festive
          ? 'xmas-page relative min-h-screen flex items-center justify-center overflow-hidden px-4'
          : 'min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
      }
    >
      {festive && (
        <>
          <div className="xmas-sky pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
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
        </>
      )}

      <div
        className={
          festive
            ? 'xmas-card relative z-10 max-w-lg w-full bg-white rounded-xl p-8 md:p-12 overflow-visible'
            : 'max-w-lg w-full bg-white rounded-xl shadow-2xl p-8 md:p-12 overflow-visible border-0'
        }
      >
        {festive && (
          <div className="xmas-lights" aria-hidden="true">
            {LIGHTS.map((light) => (
              <span key={light} style={{ animationDelay: `${light * 0.15}s` }} />
            ))}
          </div>
        )}
        <div className="mb-8 overflow-visible">
          <Logo className="mb-6" />
          <p className="text-center text-gray-600 mt-6">
            Arbeitszeiterfassung & Dienstplanung
          </p>
          {festive && <p className="xmas-greeting text-center mt-3">Frohe Weihnachten</p>}
        </div>
        <div className="space-y-4">
          <Link href="/login" className="block">
            <Button className="w-full" size="lg">
              Mitarbeiter Login
            </Button>
          </Link>
          <Link href="/admin/login" className="block">
            <Button className="w-full" variant="outline" size="lg">
              Admin Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
