import { redirect } from 'next/navigation'
import { getSession } from '@/lib/get-session'
import { prisma } from '@/lib/db'
import { updateVacationBalanceFromSchedule } from '@/lib/update-vacation-balance'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User } from 'lucide-react'
import { minutesToHoursFloat } from '@/lib/hour-balance-utils'
import { EmployeeInfoBanner } from '@/components/employee/info-banner'
export default async function EmployeeDashboard() {
  const session = await getSession()

  if (!session || session.user.role !== 'EMPLOYEE' || !session.user.employeeId) {
    console.log('[EmployeeDashboard] redirect -> /login', {
      sessionPresent: !!session,
      role: session?.user?.role ?? null,
      hasEmployeeId: !!session?.user?.employeeId,
    })
    redirect('/login')
  }

  console.log('[EmployeeDashboard] session ok', { role: session.user.role, hasEmployeeId: true })

  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  // usedDays "per heute" aktualisieren (ohne Zukunftstage / ohne Wochenenden)
  await updateVacationBalanceFromSchedule(session.user.employeeId, currentYear)

  const employee = await prisma.employee.findUnique({
    where: { id: session.user.employeeId },
    include: {
      user: true,
      vacationBalances: {
        where: {
          year: currentYear,
        },
      },
    },
  })

  if (!employee) {
    redirect('/login')
  }

  // Aktueller Stundensaldo
  const monthlyBalance = await prisma.monthlyBalance.findUnique({
    where: {
      employeeId_year_month: {
        employeeId: employee.id,
        year: currentYear,
        month: currentMonth,
      },
    },
  })

  // Manuelle Stundensaldo-Anpassungen (z.B. Auszahlung von Plusstunden) bis heute
  let adjustmentMinutes = 0
  try {
    adjustmentMinutes = await (prisma as any).hourBalanceAdjustment
      .findMany({
        where: {
          employeeId: employee.id,
          effectiveDate: { lte: now },
        },
        select: { minutes: true },
      })
      .then((rows) => rows.reduce((sum, r) => sum + (r.minutes || 0), 0))
  } catch {
    // Falls die Tabelle noch nicht gepusht wurde (P2021), ignorieren wir Adjustments.
    adjustmentMinutes = 0
  }

  const effectiveBalance =
    (monthlyBalance?.balance ?? 0) + minutesToHoursFloat(adjustmentMinutes)

  // Heutige Zeiteinträge
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayEntries = await prisma.timeEntry.findMany({
    where: {
      employeeId: employee.id,
      date: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
    },
    orderBy: {
      startTime: 'asc',
    },
  })


  return (
    <div className="min-h-full bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EmployeeInfoBanner />
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Willkommen, {employee.user.firstName} {employee.user.lastName}
          </h1>
          <p className="text-gray-600 mt-2">
            {format(now, "EEEE, d. MMMM yyyy", { locale: de })}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Stundensaldo</CardTitle>
              <CardDescription>gem. Vormonaten</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {monthlyBalance ? (
                  <span className={effectiveBalance >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {effectiveBalance > 0 ? '+' : ''}
                    {effectiveBalance.toFixed(2)}h
                  </span>
                ) : (
                  <span className="text-gray-400">0.00h</span>
                )}
              </div>
              {monthlyBalance && (
                <div className="mt-2 space-y-1">
                  <p className="text-sm text-gray-600">
                    Soll: {monthlyBalance.targetHours.toFixed(2)}h | 
                    Ist: {monthlyBalance.actualHours.toFixed(2)}h
                  </p>
                  {adjustmentMinutes !== 0 && (
                    <p className="text-sm text-gray-600">
                      Manuelle Anpassungen: <span className="font-medium">{minutesToHoursFloat(adjustmentMinutes).toFixed(2)}h</span>
                    </p>
                  )}
                  {monthlyBalance.surchargeHours > 0 && (
                    <p className="text-sm text-blue-600 font-medium">
                      Zeitzuschlag (Sonn-/Feiertage): +{monthlyBalance.surchargeHours.toFixed(2)}h
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pensum</CardTitle>
              <CardDescription>Anstellungsgrad</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {employee.pensum.toFixed(0)}%
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {employee.employmentType === 'MONTHLY_SALARY' ? 'Monatslohn' : 'Stundenlohn'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Heute</CardTitle>
              <CardDescription>Gearbeitete Stunden</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {todayEntries.reduce((total, entry) => {
                  if (entry.endTime) {
                    const hours = (entry.endTime.getTime() - entry.startTime.getTime()) / (1000 * 60 * 60)
                    return total + hours - (entry.breakMinutes / 60)
                  }
                  return total
                }, 0).toFixed(2)}h
              </div>
              {todayEntries.some(e => e.surchargeHours > 0) && (
                <p className="text-sm text-blue-600 mt-1 font-medium">
                  +{todayEntries.reduce((sum, e) => sum + (e.surchargeHours || 0), 0).toFixed(2)}h Zeitzuschlag
                </p>
              )}
              <p className="text-sm text-gray-600 mt-2">
                {todayEntries.length} Eintrag{todayEntries.length !== 1 ? 'e' : ''}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verbleibender Feriensaldo</CardTitle>
              <CardDescription>{currentYear}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {employee.vacationBalances.length > 0 ? (
                  (() => {
                    const balance = employee.vacationBalances[0]
                    const remainingDays = balance.totalDays - balance.usedDays
                    return (
                      <span className={remainingDays >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {Math.round(remainingDays * 10) / 10} Tage
                      </span>
                    )
                  })()
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </div>
              {employee.vacationBalances.length > 0 && (
                <div className="mt-2 space-y-1">
                  <p className="text-sm text-gray-600">
                    Gesamt: <span className="font-medium">{employee.vacationBalances[0].totalDays} Tage</span>
                  </p>
                  <p className="text-sm text-gray-600">
                    Bezogen: <span className="font-medium">{employee.vacationBalances[0].usedDays} Tage</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Arbeitszeiterfassung</CardTitle>
              <CardDescription>Erfassen Sie Ihre Arbeitszeiten</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/employee/time-tracking">
                <Button className="w-full" size="lg">
                  Arbeitszeit erfassen
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="mr-2 h-5 w-5" />
                Profil
              </CardTitle>
              <CardDescription>E-Mail und Passwort ändern</CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/employee/profile">
                <Button className="w-full" variant="outline" size="lg">
                  Profil bearbeiten
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}

