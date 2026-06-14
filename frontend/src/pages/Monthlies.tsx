import { useState } from 'react'
import { Search, Plus, Check, Clock, AlertTriangle, DollarSign } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { monthliesApi } from '@/lib/api'
import type { Monthly } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'

export default function Monthlies() {
  const { monthlies, setMonthlies, students, plans } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ studentId: '', planId: '', amount: 0, dueDate: '', month: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const getStudent = (id: string) => students.find(s => s.id === id)
  const getPlan = (id: string) => plans.find(p => p.id === id)

  const filtered = monthlies.filter(m => {
    const student = getStudent(m.studentId)
    return (student?.name.toLowerCase().includes(search.toLowerCase()) ?? false) &&
      (statusFilter === 'all' || m.status === statusFilter)
  })

  const totalPaid = monthlies.filter(m => m.status === 'paid').reduce((s, m) => s + Number(m.amount), 0)
  const totalPending = monthlies.filter(m => m.status === 'pending').length
  const totalOverdue = monthlies.filter(m => m.status === 'overdue').length

  const markAsPaid = async (id: string) => {
    try {
      const { data } = await monthliesApi.markAsPaid(id)
      setMonthlies(monthlies.map(m => m.id === id ? data : m))
    } catch {
      // silently fail
    }
  }

  const handleSave = async () => {
    if (!form.studentId || !form.dueDate) return
    setSaving(true)
    setError('')
    const plan = getPlan(form.planId)
    const payload = { ...form, status: 'pending', amount: form.amount || plan?.price || 0 }
    try {
      const { data } = await monthliesApi.create(payload)
      setMonthlies([...monthlies, data])
      setShowModal(false)
      setForm({ studentId: '', planId: '', amount: 0, dueDate: '', month: '' })
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Erro ao criar cobrança.')
    } finally {
      setSaving(false)
    }
  }

  const statusBadge = (status: Monthly['status']) => {
    const map = { paid: 'success' as const, pending: 'warning' as const, overdue: 'danger' as const }
    const label = { paid: 'Pago', pending: 'Pendente', overdue: 'Atrasado' }
    const icons = { paid: <Check size={11} />, pending: <Clock size={11} />, overdue: <AlertTriangle size={11} /> }
    return <Badge variant={map[status]} className="gap-1">{icons[status]}{label[status]}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Mensalidades</h1>
          <p className="text-muted-foreground text-sm mt-1">{monthlies.length} registros</p>
        </div>
        <Button className="bg-sky-500 hover:bg-sky-600 text-white" onClick={() => { setError(''); setShowModal(true) }}>
          <Plus size={16} />Nova Cobrança
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Recebido', value: `R$ ${totalPaid.toFixed(2).replace('.', ',')}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-100', border: 'border-emerald-200' },
          { label: 'Pendentes', value: String(totalPending), icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100', border: 'border-amber-200' },
          { label: 'Atrasadas', value: String(totalOverdue), icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100', border: 'border-red-200' },
        ].map(({ label, value, icon: Icon, color, bg, border }) => (
          <Card key={label} className={`gap-0 py-4 border ${border}`}>
            <CardContent className="px-5">
              <div className={`w-9 h-9 ${bg} rounded-xl flex items-center justify-center mb-3`}><Icon size={17} className={color} /></div>
              <p className="text-xl font-bold tracking-tight">{value}</p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="py-0 gap-0 border-sky-100">
        <div className="flex flex-wrap gap-3 p-4">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar aluno..." className="pl-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="paid">Pago</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="overdue">Atrasado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Separator />
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-sky-50/60">
                <TableHead>Aluno</TableHead>
                <TableHead className="hidden sm:table-cell">Plano</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Competência</TableHead>
                <TableHead className="w-28" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(m => {
                const student = getStudent(m.studentId)
                const plan = getPlan(m.planId)
                return (
                  <TableRow key={m.id} className="hover:bg-sky-50/40">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8">
                          <AvatarFallback className="bg-sky-100 text-sky-700 text-xs font-bold">
                            {student?.name?.charAt(0) || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-sm">{student?.name || '-'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground text-sm">{plan?.name || '-'}</TableCell>
                    <TableCell className="font-semibold text-sky-900">R$ {Number(m.amount).toFixed(2).replace('.', ',')}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{new Date(m.dueDate).toLocaleDateString('pt-BR')}</TableCell>
                    <TableCell>{statusBadge(m.status)}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-sm">{m.month}</TableCell>
                    <TableCell>
                      {m.status !== 'paid' ? (
                        <Button size="sm" variant="outline" className="text-emerald-700 border-emerald-200 hover:bg-emerald-50 h-7 text-xs" onClick={() => markAsPaid(m.id)}>
                          <Check size={12} />Pagar
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          {m.paidDate ? new Date(m.paidDate).toLocaleDateString('pt-BR') : '—'}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Nova Cobrança</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
            <div className="space-y-1.5">
              <Label>Aluno</Label>
              <Select value={form.studentId} onValueChange={v => {
                const s = students.find(st => st.id === v)
                setForm({ ...form, studentId: v, planId: s?.planId || '', amount: Number(plans.find(p => p.id === s?.planId)?.price) || 0 })
              }}>
                <SelectTrigger><SelectValue placeholder="Selecione um aluno" /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Plano</Label>
              <Select value={form.planId} onValueChange={v => setForm({ ...form, planId: v, amount: Number(plans.find(p => p.id === v)?.price) || 0 })}>
                <SelectTrigger><SelectValue placeholder="Selecione um plano" /></SelectTrigger>
                <SelectContent>{plans.map(p => <SelectItem key={p.id} value={p.id}>{p.name} — R$ {Number(p.price).toFixed(2)}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Valor (R$)</Label>
                <Input type="number" step="0.01" value={form.amount} onChange={e => setForm({ ...form, amount: parseFloat(e.target.value) })} />
              </div>
              <div className="space-y-1.5">
                <Label>Vencimento</Label>
                <Input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Competência</Label>
              <Input placeholder="Ex: Junho/2026" value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={saving}>Cancelar</Button>
            <Button className="bg-sky-500 hover:bg-sky-600" onClick={handleSave} disabled={saving}>
              {saving ? <span className="flex items-center gap-2"><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />Salvando...</span> : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
