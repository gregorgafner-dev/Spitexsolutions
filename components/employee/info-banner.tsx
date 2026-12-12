import { Info } from 'lucide-react'

export function EmployeeInfoBanner() {
  return (
    <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex-shrink-0">
          <Info className="h-5 w-5 text-amber-600" aria-hidden="true" />
        </div>
        <div className="text-sm text-amber-900">
          <p className="font-semibold">Information zur Dezember-Lohnauszahlung</p>
          <p className="mt-1 leading-relaxed">
            Die Auszahlung des Dezemberlohns erfolgt zwischen dem 21. und dem 22. Dezember. Die
            Stundenlohnabrechnung umfasst darum im Dezember die Zeitspanne vom 21.11. bis 19.12. Bitte achtet
            darauf, dass per 20.12. – 10 Uhr, alle Arbeitszeiten korrekt erfasst sind. Danke.
          </p>
        </div>
      </div>
    </div>
  )
}
