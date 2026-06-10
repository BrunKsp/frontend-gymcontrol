import { useState } from 'react'
import { Search, Plus, Edit2, Trash2, Check, X, Phone, Mail, UserPlus } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import type { Student } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Separator } from '@/components/ui/separator'

const emptyStudent: Omit<Student, 'id'> = {
  name: '', email: '', phone: '', planId: '1', status: 'active', enrollmentDate: '', birthDate: '',
}

const avatarColors = [
  'bg-sky-100 text-sky-700',
  'bg-blue-100 text-blue-700',
  'bg-cyan-100 text-cyan-700',
  'bg-indigo-100 text-indigo-700',
]

export default function Students() {
  const { students, setStudents, plans } = useApp()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Student | null>(null)
  const [form, setForm] = useState<Omit<Student, 'id'>>(emptyStudent)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const filtered = students.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || s.status === statusFilter
    return matchSearch && matchStatus
  })

  const getPlanName = (planId: string) => plans.find(p => p.id === planId)?.name || '-'

  const openNew = () => {
    setEditing(null)
    setForm({ ...emptyStudent, enrollmentDate: new Date().toISOString().split('T')[0] })
    setShowModal(true)
  }

  const openEdit = (s: Student) => {
    setEditing(s)
    setForm({ name: s.name, email: s.email, phone: s.phone, planId: s.planId, status: s.status, enrollmentDate: s.enrollmentDate, birthDate: s.birthDate })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 400))
    if (editing) {
      setStudents(students.map(s => s.id === editing.id ? { ...s, ...form } : s))
    } else {
      setStudents([...students, { ...form, id: Date.now().toString() }])
    }
    setSaving(false)
    setShowModal(false)
  }

  const handleDelete = (id: string) => {
    setStudents(students.filter(s => s.id !== id))
    setDeleteConfirm(null)
  }

  const statusBadge = (status: Student['status']) => {
    const v = { active: 'success' as const, inactive: 'secondary' as const, suspended: 'warning' as const }
    const l = { active: 'Ativo', inactive: 'Inativo', suspended: 'Suspenso' }
    return <Badge variant={v[status]}>{l[status]}</Badge>
  }

  const activeCount = students.filter(s => s.status === 'active').length
  const inactiveCount = students.filter(s => s.status === 'inactive').length
  const suspendedCount = students.filter(s => s.status === 'suspended').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Alunos</h1>
          <p className="text-muted-foreground text-sm mt-1">{students.length} alunos cadastrados</p>
        </div>
        <Button className="bg-sky-500 hover:bg-sky-600 text-white shadow-sm" onClick={openNew}>
          <UserPlus size={16} />
          Novo Aluno
        </Button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Ativos', value: activeCount, color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
          { label: 'Inativos', value: inactiveCount, color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200' },
          { label: 'Suspensos', value: suspendedCount, color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200' },
        ].map(({ label, value, color, bg, border }) => (
          <Card key={label} className={`py-3 gap-0 border ${border} ${bg}`}>
            <CardContent className="px-4 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{label}</span>
              <span className={`text-xl font-bold ${color}`}>{value}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table card */}
      <Card className="py-0 gap-0 border-sky-100">
        <div className="flex flex-wrap gap-3 p-4">
          <div className="relative flex-1 min-w-48">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome ou e-mail..." className="pl-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="active">Ativo</SelectItem>
              <SelectItem value="inactive">Inativo</SelectItem>
              <SelectItem value="suspended">Suspenso</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Separator />
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-sky-50/60 hover:bg-sky-50/60">
                <TableHead className="w-12 text-center">#</TableHead>
                <TableHead>Aluno</TableHead>
                <TableHead className="hidden sm:table-cell">Contato</TableHead>
                <TableHead>Plano</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Matrícula</TableHead>
                <TableHead className="w-24 text-right pr-5">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((student, idx) => (
                <TableRow key={student.id} className="hover:bg-sky-50/40 transition-colors">
                  <TableCell className="text-center text-xs text-muted-foreground font-mono">{idx + 1}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9">
                        <AvatarFallback className={`text-sm font-bold ${avatarColors[idx % avatarColors.length]}`}>
                          {student.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-sm leading-tight">{student.name}</p>
                        <p className="text-xs text-muted-foreground sm:hidden mt-0.5">{student.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <div className="space-y-0.5">
                      <p className="text-sm flex items-center gap-1.5 text-muted-foreground">
                        <Mail size={12} className="text-sky-400" />{student.email}
                      </p>
                      <p className="text-xs flex items-center gap-1.5 text-muted-foreground">
                        <Phone size={11} className="text-sky-400" />{student.phone}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-sky-700 border-sky-200 bg-sky-50 font-medium">
                      {getPlanName(student.planId)}
                    </Badge>
                  </TableCell>
                  <TableCell>{statusBadge(student.status)}</TableCell>
                  <TableCell className="hidden md:table-cell text-muted-foreground text-sm">
                    {student.enrollmentDate ? new Date(student.enrollmentDate).toLocaleDateString('pt-BR') : '—'}
                  </TableCell>
                  <TableCell className="text-right pr-4">
                    <div className="flex items-center gap-1 justify-end">
                      <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-sky-600 hover:bg-sky-50" onClick={() => openEdit(student)}>
                        <Edit2 size={14} />
                      </Button>
                      {deleteConfirm === student.id ? (
                        <>
                          <Button variant="destructive" size="icon" className="size-8" onClick={() => handleDelete(student.id)}>
                            <Check size={14} />
                          </Button>
                          <Button variant="ghost" size="icon" className="size-8" onClick={() => setDeleteConfirm(null)}>
                            <X size={14} />
                          </Button>
                        </>
                      ) : (
                        <Button variant="ghost" size="icon" className="size-8 text-muted-foreground hover:text-red-600 hover:bg-red-50" onClick={() => setDeleteConfirm(student.id)}>
                          <Trash2 size={14} />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-sky-50 flex items-center justify-center">
                        <Search size={20} className="text-sky-300" />
                      </div>
                      <p className="text-sm text-muted-foreground">Nenhum aluno encontrado.</p>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal Cadastro/Edição */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-sky-100 rounded-lg flex items-center justify-center">
                <UserPlus size={18} className="text-sky-600" />
              </div>
              <div>
                <DialogTitle>{editing ? 'Editar Aluno' : 'Cadastrar Novo Aluno'}</DialogTitle>
                <DialogDescription>
                  {editing ? 'Atualize os dados do aluno abaixo.' : 'Preencha os dados para cadastrar um novo aluno.'}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="px-6 py-4 space-y-5 max-h-[60vh] overflow-y-auto">
            {/* Avatar preview */}
            <div className="flex items-center gap-4 p-4 bg-sky-50 rounded-xl border border-sky-100">
              <div className="w-14 h-14 rounded-full bg-sky-200 flex items-center justify-center text-sky-800 text-2xl font-bold flex-shrink-0">
                {form.name ? form.name.charAt(0).toUpperCase() : '?'}
              </div>
              <div>
                <p className="font-semibold text-sky-900">{form.name || 'Nome do aluno'}</p>
                <p className="text-xs text-sky-600 mt-0.5">{form.email || 'email@exemplo.com'}</p>
              </div>
            </div>

            {/* Dados pessoais */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Dados Pessoais</p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Nome completo <span className="text-red-500">*</span></Label>
                  <Input
                    id="name"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: João Silva"
                    className="focus-visible:ring-sky-400"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Telefone</Label>
                    <Input
                      id="phone"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="(11) 99999-9999"
                      className="focus-visible:ring-sky-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="birth">Data de nascimento</Label>
                    <Input
                      id="birth"
                      type="date"
                      value={form.birthDate}
                      onChange={e => setForm({ ...form, birthDate: e.target.value })}
                      className="focus-visible:ring-sky-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Acesso */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Conta & Acesso</p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="email">E-mail <span className="text-red-500">*</span></Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="joao@email.com"
                    className="focus-visible:ring-sky-400"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Plano & Matrícula */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Plano & Matrícula</p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label>Plano</Label>
                  <Select value={form.planId} onValueChange={v => setForm({ ...form, planId: v })}>
                    <SelectTrigger className="focus:ring-sky-400">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {plans.map(p => (
                        <SelectItem key={p.id} value={p.id}>
                          <div className="flex items-center justify-between gap-8 w-full">
                            <span>{p.name}</span>
                            <span className="text-muted-foreground text-xs">R$ {p.price.toFixed(2)}/mês</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Data de matrícula</Label>
                    <Input
                      type="date"
                      value={form.enrollmentDate}
                      onChange={e => setForm({ ...form, enrollmentDate: e.target.value })}
                      className="focus-visible:ring-sky-400"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <Select value={form.status} onValueChange={v => setForm({ ...form, status: v as Student['status'] })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">✅ Ativo</SelectItem>
                        <SelectItem value="inactive">⚪ Inativo</SelectItem>
                        <SelectItem value="suspended">⚠️ Suspenso</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowModal(false)} disabled={saving}>
              Cancelar
            </Button>
            <Button
              className="bg-sky-500 hover:bg-sky-600 text-white min-w-24"
              onClick={handleSave}
              disabled={saving || !form.name.trim() || !form.email.trim()}
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Salvando...
                </span>
              ) : editing ? 'Atualizar' : 'Cadastrar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
