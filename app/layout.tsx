import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { ChristmasAtmosphere, isChristmasSeason } from '@/components/christmas'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Spitex Domus - Arbeitszeiterfassung & Dienstplanung',
  description: 'Arbeitszeiterfassung und Dienstplanung für Mitarbeiter - persönlich, freundlich und kompetent',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const festive = isChristmasSeason()

  return (
    <html lang="de" className={festive ? 'xmas' : undefined}>
      <body className={inter.className}>
        <ChristmasAtmosphere />
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}

