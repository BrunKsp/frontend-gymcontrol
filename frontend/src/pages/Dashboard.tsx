import { useEffect, useState } from 'react'
import { Users, DollarSign, TrendingUp, CalendarCheck, CheckCircle, Clock, AlertTriangle } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { dashboardApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'

interface Stats {
  totalStudents: number
  activeStudents: number
  pendingMonthlies: number
  overdueMonthlies: number
  monthlyRevenue: number
  todayAttendances: number
}

export default function Dashboard() {
  const { students, monthlies, attendances, plans } = useApp()
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    dashboardApi.getStats().then(r => setStats(r.data)).catch(() => {})
  }, [])

  const getPlanName = (planId: string) => plans.find(p => p.id === planId)?.name ?? '-'

  const today = new Date().toISOString().split('T')[0]
  const todayAttendances = attendances.filter(a => a.date === today)

  const paidMonthlies = monthlies.filter(m => m.status === 'paid')
  const pendingMonthlies = monthlies.filter(m => m.status === 'pending')
  const overdueMonthlies = monthlies.filter(m => m.status === 'overdue')
  const totalRevenue = paidMonthlies.reduce((s, m) => s + Number(m.amount), 0)

  const statCards = [
    {
      label: 'Alunos Ativos',
      value: String(stats?.activeStudents ?? students.filter(s => s.status === 'active').length),
      sub: `${stats?.totalStudents ?? students.length} total`,
      icon: Users, color: 'text-sky-600', bg: 'bg-sky-100', border: 'border-sky-200',
    },
    {
      label: 'Receita do Mês',
      value: `R$ ${(stats?.monthlyRevenue ?? totalRevenue).toFixed(2).replace('.', ',')}`,
      sub: `${paidMonthlies.length} pagamentos`,
      icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100', border: 'border-emerald-200',
    },
    {
      label: 'Frequência Hoje',
      value: String(stats?.todayAttendances ?? todayAttendances.length),
      sub: 'check-ins',
      icon: CalendarCheck, color: 'text-cyan-600', bg: 'bg-cyan-100', border: 'border-cyan-200',
    },
    {
      label: 'A Receber',
      value: String((stats?.overdueMonthlies ?? overdueMonthlies.length) + (stats?.pendingMonthlies ?? pendingMonthlies.length)),
      sub: 'pendentes/atrasadas',
      icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-100', border: 'border-amber-200',
    },
  ]

  const currentMonth = new Date().toLocaleString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Visão geral — {currentMonth}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, color, bg, border }) => (
          <Card key={label} className={`gap-0 py-5 border ${border}`}>
            <CardContent className="px-5">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center`}>
                  <Icon size={20} className={color} />
                </div>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">{sub}</span>
              </div>
              <p className="text-2xl font-bold tracking-tight text-foreground">{value}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 gap-0 py-0 border-sky-100">
          <CardHeader className="px-6 py-5 pb-0">
            <CardTitle className="text-base font-semibold">Alunos Recentes</CardTitle>
          </CardHeader>
          <Separator className="mt-4" />
          <CardContent className="px-0 pb-2">
            {students.slice(0, 6).map((student, i) => (
              <div key={student.id}>
                <div className="flex items-center justify-between px-6 py-3 hover:bg-sky-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-sky-100 text-sky-700 text-xs font-bold">
                        {student.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium leading-none">{student.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{getPlanName(student.planId)}</p>
                    </div>
                  </div>
                  <Badge variant={student.status === 'active' ? 'success' : student.status === 'suspended' ? 'warning' : 'secondary'}>
                    {student.status === 'active' ? 'Ativo' : student.status === 'inactive' ? 'Inativo' : 'Suspenso'}
                  </Badge>
                </div>
                {i < 5 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="gap-0 py-0 border-sky-100">
            <CardHeader className="px-5 py-4 pb-0">
              <CardTitle className="text-base font-semibold">Mensalidades</CardTitle>
            </CardHeader>
            <Separator className="mt-4" />
            <CardContent className="px-5 py-4 space-y-2.5">
              <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                <CheckCircle size={16} className="text-emerald-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-emerald-900">{paidMonthlies.length} pagas</p>
                  <p className="text-xs text-emerald-700/70">R$ {totalRevenue.toFixed(2).replace('.', ',')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-100">
                <Clock size={16} className="text-amber-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-900">{pendingMonthlies.length} pendentes</p>
                  <p className="text-xs text-amber-700/70">Aguardando pagamento</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
                <AlertTriangle size={16} className="text-red-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-red-900">{overdueMonthlies.length} atrasadas</p>
                  <p className="text-xs text-red-700/70">Necessitam atenção</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="gap-0 py-0 border-sky-100">
            <CardHeader className="px-5 py-4 pb-0">
              <CardTitle className="text-base font-semibold">Frequência Hoje</CardTitle>
            </CardHeader>
            <Separator className="mt-4" />
            <CardContent className="px-5 py-4 space-y-2.5">
              {todayAttendances.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">Nenhum check-in hoje.</p>
              )}
              {todayAttendances.map(a => {
                const student = students.find(s => s.id === a.studentId)
                return (
                  <div key={a.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 bg-sky-400 rounded-full" />
                      <span className="text-sm text-foreground">{student?.name?.split(' ')[0] ?? '-'}</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">{a.checkIn}</span>
                  </div>
                )
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
