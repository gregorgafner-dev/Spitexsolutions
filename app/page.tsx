import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { ChristmasGreeting, ChristmasLights, isChristmasSeason } from '@/components/christmas'

export default function Home() {
  const festive = isChristmasSeason()

  return (
    <div
      className={
        festive
          ? 'relative min-h-screen flex items-center justify-center px-4 py-10'
          : 'min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
      }
    >
      <div
        className={
          festive
            ? 'xmas-card relative z-10 max-w-lg w-full bg-white rounded-xl p-8 md:p-12 overflow-visible'
            : 'max-w-lg w-full bg-white rounded-xl shadow-2xl p-8 md:p-12 overflow-visible border-0'
        }
      >
        <ChristmasLights />
        <div className="mb-8 overflow-visible">
          <Logo className="mb-6" />
          <p className="text-center text-gray-600 mt-6">
            Arbeitszeiterfassung & Dienstplanung
          </p>
          <ChristmasGreeting />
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
