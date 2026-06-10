import { useState } from 'react'
import { Search, UserCheck, LogIn, LogOut, Calendar, Clock, AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

// Returns Monday (start) and Sunday (end) of the ISO week containing `dateStr`
function getWeekRange(dateStr: string): { start: string; end: string } {
  const d = new Date(dateStr + 'T12:00:00')
  const day = d.getDay() === 0 ? 7 : d.getDay() // Mon=1 … Sun=7
  const mon = new Date(d)
  mon.setDate(d.getDate() - (day - 1))
  const sun = new Date(mon)
  sun.setDate(mon.getDate() + 6)
  return {
    start: mon.toISOString().split('T')[0],
    end: sun.toISOString().split('T')[0],
  }
}

function datesBetween(start: string, end: string): string[] {
  const dates: string[] = []
  const cur = new Date(start + 'T12:00:00')
  const last = new Date(end + 'T12:00:00')
  while (cur <= last) {
    dates.push(cur.toISOString().split('T')[0])
    cur.setDate(cur.getDate() + 1)
  }
  return dates
}

function addWeeks(dateStr: string, n: number): string {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + n * 7)
  return d.toISOString().split('T')[0]
}

const TODAY = '2026-06-10'

export default function Attendance() {
  const { attendances, setAttendances, students, plans } = useApp()
  const [search, setSearch] = useState('')
  const [selectedDate, setSelectedDate] = useState(TODAY)
  const [checkInStudent, setCheckInStudent] = useState('')
  const [blockMsg, setBlockMsg] = useState('')

  const getStudent = (id: string) => students.find(s => s.id === id)
  const getPlan   = (id: string) => plans.find(p => p.id === id)

  // ── helpers ──────────────────────────────────────────────────────────────
  const weekRange = getWeekRange(selectedDate)
  const weekDates = datesBetween(weekRange.start, weekRange.end)

  /** How many distinct days a student attended in the week containing `date` */
  const usedDaysInWeek = (studentId: string, date: string) => {
    const { start, end } = getWeekRange(date)
    return new Set(
      attendances
        .filter(a => a.studentId === studentId && a.date >= start && a.date <= end)
        .map(a => a.date)
    ).size
  }

  /** Check-in guard */
  const canCheckIn = (studentId: string): { ok: boolean; reason?: string } => {
    const student = getStudent(studentId)
    if (!student) return { ok: false, reason: 'Aluno não encontrado.' }
    if (student.status !== 'active') return { ok: false, reason: 'Aluno inativo ou suspenso.' }

    const plan = getPlan(student.planId)
    if (!plan) return { ok: false, reason: 'Plano não encontrado.' }

    // Already checked in today?
    const alreadyToday = attendances.some(a => a.studentId === studentId && a.date === selectedDate)
    if (alreadyToday) return { ok: false, reason: `${student.name} já registrou presença hoje.` }

    const used = usedDaysInWeek(studentId, selectedDate)
    if (used >= plan.daysPerWeek)
      return { ok: false, reason: `Limite da semana atingido. Plano ${plan.name} permite ${plan.daysPerWeek} dias/semana (${used} já usados).` }

    return { ok: true }
  }

  const handleCheckIn = () => {
    if (!checkInStudent) return
    const check = canCheckIn(checkInStudent)
    if (!check.ok) { setBlockMsg(check.reason!); return }
    setBlockMsg('')
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    setAttendances([...attendances, { id: Date.now().toString(), studentId: checkInStudent, date: selectedDate, checkIn: time }])
    setCheckInStudent('')
  }

  const handleCheckOut = (id: string) => {
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    setAttendances(attendances.map(a => a.id === id ? { ...a, checkOut: time } : a))
  }

  const calcDuration = (checkIn: string, checkOut: string) => {
    const [ih, im] = checkIn.split(':').map(Number)
    const [oh, om] = checkOut.split(':').map(Number)
    const mins = (oh * 60 + om) - (ih * 60 + im)
    return `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}min`
  }

  // ── filtered list for the selected date ──────────────────────────────────
  const filtered = attendances.filter(a => {
    const student = getStudent(a.studentId)
    return a.date === selectedDate && (!search || student?.name.toLowerCase().includes(search.toLowerCase()))
  })

  // ── stats ─────────────────────────────────────────────────────────────────
  const totalToday  = attendances.filter(a => a.date === TODAY).length
  const activeNow   = attendances.filter(a => a.date === selectedDate && !a.checkOut).length
  const weekTotal   = attendances.filter(a => a.date >= weekRange.start && a.date <= weekRange.end).length

  // ── weekly grid: active students × week days ──────────────────────────────
  const activeStudents = students.filter(s => s.status === 'active')

  // navigate week
  const goWeek = (n: number) => setSelectedDate(addWeeks(selectedDate, n))
  const weekLabel = `${new Date(weekRange.start + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} – ${new Date(weekRange.end + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}`

  const dayLabel = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Frequência</h1>
        <p className="text-muted-foreground text-sm mt-1">Controle de presença por plano — dias/semana</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Presenças Hoje', value: totalToday, icon: UserCheck,  color: 'text-sky-600',    bg: 'bg-sky-100',    border: 'border-sky-200' },
          { label: 'Na Academia Agora', value: activeNow, icon: LogIn,   color: 'text-cyan-600',   bg: 'bg-cyan-100',   border: 'border-cyan-200' },
          { label: 'Presenças na Semana', value: weekTotal, icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-100',   border: 'border-blue-200' },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <Card key={label} className={`gap-0 py-4 border ${border}`}>
            <CardContent className="px-5">
              <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={17} className={color} />
              </div>
              <p className="text-xl font-bold tracking-tight">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Weekly grid ─────────────────────────────────────────────────── */}
      <Card className="gap-0 py-0 border-sky-100">
        <CardHeader className="px-5 py-4 pb-0 flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">Grade Semanal de Presenças</CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="size-7" onClick={() => goWeek(-1)}>
              <ChevronLeft size={14} />
            </Button>
            <span className="text-sm text-muted-foreground font-medium w-52 text-center">{weekLabel}</span>
            <Button variant="outline" size="icon" className="size-7" onClick={() => goWeek(1)}>
              <ChevronRight size={14} />
            </Button>
          </div>
        </CardHeader>
        <Separator className="mt-4" />
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-sky-50/60">
                <th className="text-left px-5 py-2.5 font-semibold text-muted-foreground w-48">Aluno / Plano</th>
                <th className="text-center px-2 py-2.5 font-semibold text-muted-foreground w-16">Limite</th>
                {weekDates.map(d => (
                  <th
                    key={d}
                    onClick={() => setSelectedDate(d)}
                    className={cn(
                      'text-center px-2 py-2.5 font-semibold cursor-pointer transition-colors min-w-[72px]',
                      d === selectedDate ? 'bg-sky-500 text-white rounded-t' : 'text-muted-foreground hover:text-sky-600'
                    )}
                  >
                    {dayLabel(d)}
                  </th>
                ))}
                <th className="text-center px-3 py-2.5 font-semibold text-muted-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {activeStudents.map((student, i) => {
                const plan = getPlan(student.planId)
                const limit = plan?.daysPerWeek ?? 0
                const weekUsed = usedDaysInWeek(student.id, weekRange.start)
                const isOver = weekUsed > limit
                return (
                  <tr key={student.id} className={cn('border-t border-slate-100', i % 2 === 0 ? 'bg-white' : 'bg-sky-50/20')}>
                    {/* Aluno */}
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar className="size-7">
                          <AvatarFallback className="bg-sky-100 text-sky-700 text-xs font-bold">
                            {student.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium leading-tight">{student.name.split(' ')[0]}</p>
                          <p className="text-xs text-muted-foreground">{plan?.name}</p>
                        </div>
                      </div>
                    </td>
                    {/* Limite */}
                    <td className="text-center px-2 py-3">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-sky-100 text-sky-700 text-xs font-bold">
                        {limit}x
                      </span>
                    </td>
                    {/* Dias da semana */}
                    {weekDates.map(d => {
                      const attended = attendances.some(a => a.studentId === student.id && a.date === d)
                      const isSelected = d === selectedDate
                      return (
                        <td key={d} className={cn('text-center px-2 py-3', isSelected && 'bg-sky-50')}>
                          {attended ? (
                            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-100">
                              <CheckCircle2 size={16} className="text-emerald-600" />
                            </span>
                          ) : (
                            <span className="inline-block w-7 h-7 rounded-full border-2 border-dashed border-slate-200" />
                          )}
                        </td>
                      )
                    })}
                    {/* Total semana */}
                    <td className="text-center px-3 py-3">
                      <span className={cn(
                        'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold',
                        isOver
                          ? 'bg-red-100 text-red-700'
                          : weekUsed === limit
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-sky-100 text-sky-700'
                      )}>
                        {isOver && <AlertTriangle size={10} />}
                        {weekUsed}/{limit}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* ── Check-in do dia + lista ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Check-in */}
          <Card className="gap-0 py-5 border-sky-100">
            <CardHeader className="px-5 py-0 mb-3">
              <CardTitle className="text-base font-semibold">Registrar Entrada</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-0">
              <div className="flex gap-3">
                <Select value={checkInStudent} onValueChange={v => { setCheckInStudent(v); setBlockMsg('') }}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Selecione um aluno..." />
                  </SelectTrigger>
                  <SelectContent>
                    {students.filter(s => s.status === 'active').map(s => {
                      const plan = getPlan(s.planId)
                      const used = usedDaysInWeek(s.id, selectedDate)
                      const limit = plan?.daysPerWeek ?? 0
                      const full  = used >= limit
                      return (
                        <SelectItem key={s.id} value={s.id} disabled={full}>
                          <div className="flex items-center justify-between gap-6 w-full">
                            <span className={full ? 'text-muted-foreground' : ''}>{s.name}</span>
                            <span className={cn('text-xs font-medium', full ? 'text-red-500' : 'text-sky-600')}>
                              {used}/{limit}d {full ? '— limite' : ''}
                            </span>
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
                <Button onClick={handleCheckIn} disabled={!checkInStudent} className="bg-sky-500 hover:bg-sky-600 text-white">
                  <LogIn size={16} />Check-in
                </Button>
              </div>
              {/* Bloco de aviso */}
              {blockMsg && (
                <div className="mt-3 flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2.5 rounded-lg">
                  <AlertTriangle size={15} className="flex-shrink-0 mt-0.5" />
                  {blockMsg}
                </div>
              )}
              {/* Info do aluno selecionado */}
              {checkInStudent && !blockMsg && (() => {
                const s = getStudent(checkInStudent)
                const plan = s ? getPlan(s.planId) : null
                const used = s ? usedDaysInWeek(s.id, selectedDate) : 0
                const limit = plan?.daysPerWeek ?? 0
                const remaining = limit - used
                return (
                  <div className="mt-3 flex items-center gap-2 bg-sky-50 border border-sky-200 text-sky-800 text-sm px-3 py-2.5 rounded-lg">
                    <CheckCircle2 size={15} className="text-sky-500 flex-shrink-0" />
                    Plano <strong>{plan?.name}</strong> — {used} de {limit} dias usados esta semana.{' '}
                    <span className="font-semibold">{remaining} {remaining === 1 ? 'dia restante' : 'dias restantes'}.</span>
                  </div>
                )
              })()}
            </CardContent>
          </Card>

          {/* Lista do dia */}
          <Card className="gap-0 py-0 border-sky-100">
            <div className="flex flex-wrap items-center gap-3 p-4">
              <div className="relative flex-1 min-w-40">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar aluno..." className="pl-9" />
              </div>
              <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-40" />
            </div>
            <Separator />
            <div className="px-5 py-3 flex items-center justify-between bg-sky-50/50">
              <p className="text-sm font-medium text-sky-900">
                {new Date(selectedDate + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              <Badge variant="secondary">{filtered.length} registros</Badge>
            </div>
            <Separator />
            <CardContent className="p-0">
              {filtered.length === 0 ? (
                <p className="text-center text-muted-foreground py-12 text-sm">Nenhum registro para esta data.</p>
              ) : filtered.map((a, i) => {
                const student = getStudent(a.studentId)
                const plan = student ? getPlan(student.planId) : null
                const used = student ? usedDaysInWeek(student.id, a.date) : 0
                const limit = plan?.daysPerWeek ?? 0
                const isActive = !a.checkOut
                return (
                  <div key={a.id}>
                    <div className="flex items-center justify-between px-5 py-3.5 hover:bg-sky-50/40 transition-colors">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarFallback className={cn('text-xs font-bold', isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-sky-700')}>
                            {student?.name?.charAt(0) || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium">{student?.name || '-'}</p>
                            <span className="text-xs text-sky-600 bg-sky-50 border border-sky-200 px-1.5 py-0.5 rounded font-medium">
                              {plan?.name} · {used}/{limit}d
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mt-0.5">
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <LogIn size={11} className="text-sky-400" />{a.checkIn}
                            </span>
                            {a.checkOut && (
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <LogOut size={11} />{a.checkOut}
                              </span>
                            )}
                            {isActive && <Badge variant="success" className="text-xs py-0 h-4">Na academia</Badge>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!isActive && a.checkOut && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground font-mono">
                            <Clock size={11} />{calcDuration(a.checkIn, a.checkOut)}
                          </span>
                        )}
                        {isActive && (
                          <Button variant="outline" size="sm" className="h-7 text-xs border-sky-200 hover:bg-sky-50" onClick={() => handleCheckOut(a.id)}>
                            <LogOut size={12} />Check-out
                          </Button>
                        )}
                      </div>
                    </div>
                    {i < filtered.length - 1 && <Separator />}
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>

        {/* Painel lateral — resumo semanal por aluno */}
        <Card className="gap-0 py-0 border-sky-100">
          <CardHeader className="px-5 py-4 pb-0">
            <CardTitle className="text-base font-semibold">Semana Atual</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{weekLabel}</p>
          </CardHeader>
          <Separator className="mt-4" />
          <CardContent className="p-0">
            {activeStudents.map((student, i) => {
              const plan = getPlan(student.planId)
              const used = usedDaysInWeek(student.id, selectedDate)
              const limit = plan?.daysPerWeek ?? 0
              const pct = limit > 0 ? Math.min((used / limit) * 100, 100) : 0
              const full = used >= limit
              return (
                <div key={student.id}>
                  <div className="px-5 py-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarFallback className="bg-sky-100 text-sky-700 text-xs font-bold">
                            {student.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm font-medium">{student.name.split(' ')[0]}</span>
                      </div>
                      <span className={cn('text-xs font-semibold', full ? 'text-emerald-600' : 'text-sky-600')}>
                        {used}/{limit}
                      </span>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all duration-300', full ? 'bg-emerald-500' : 'bg-sky-400')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{plan?.name} · {limit - used > 0 ? `${limit - used} dias restantes` : 'Limite atingido'}</p>
                  </div>
                  {i < activeStudents.length - 1 && <Separator />}
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
