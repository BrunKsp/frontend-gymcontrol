import { useState } from 'react'
import { Plus, Check, Edit2, Trash2, X, Star, CalendarDays } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { plansApi } from '@/lib/api'
import type { Plan } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'

const emptyPlan: Omit<Plan, 'id'> = { name: '', price: 0, durationMonths: 1, daysPerWeek: 3, description: '', features: [], active: true }

const accents = [
  { header: 'from-sky-600 to-sky-400',   check: 'text-sky-500',   ring: 'ring-sky-200' },
  { header: 'from-blue-700 to-blue-500',  check: 'text-blue-500',  ring: 'ring-blue-200' },
  { header: 'from-cyan-600 to-cyan-400',  check: 'text-cyan-500',  ring: 'ring-cyan-200' },
  { header: 'from-indigo-700 to-sky-500', check: 'text-indigo-500', ring: 'ring-indigo-200' },
]

export default function Plans() {
  const { plans, setPlans } = useApp()
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<Plan | null>(null)
  const [form, setForm] = useState<Omit<Plan, 'id'>>(emptyPlan)
  const [featuresText, setFeaturesText] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const openNew = () => { setEditing(null); setForm(emptyPlan); setFeaturesText(''); setError(''); setShowModal(true) }
  const openEdit = (p: Plan) => { setEditing(p); setForm({ ...p }); setFeaturesText(p.features.join('\n')); setError(''); setShowModal(true) }

  const handleSave = async () => {
    if (!form.name) return
    setSaving(true)
    setError('')
    const features = featuresText.split('\n').map(f => f.trim()).filter(Boolean)
    const payload = { ...form, features }
    try {
      if (editing) {
        const { data } = await plansApi.update(editing.id, payload)
        setPlans(plans.map(p => p.id === editing.id ? data : p))
      } else {
        const { data } = await plansApi.create(payload)
        setPlans([...plans, data])
      }
      setShowModal(false)
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Erro ao salvar plano.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await plansApi.remove(id)
      setPlans(plans.filter(p => p.id !== id))
    } catch {
      // silently fail
    }
    setDeleteConfirm(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Planos</h1>
          <p className="text-muted-foreground text-sm mt-1">{plans.filter(p => p.active).length} planos ativos</p>
        </div>
        <Button className="bg-sky-500 hover:bg-sky-600 text-white" onClick={openNew}>
          <Plus size={16} />Novo Plano
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {plans.map((plan, i) => {
          const c = accents[i % accents.length]
          const isPopular = plan.name === 'Standard'
          return (
            <Card key={plan.id} className={`ring-1 ${c.ring} gap-0 py-0 overflow-hidden flex flex-col`}>
              <div className={`bg-gradient-to-br ${c.header} px-5 pt-5 pb-5 relative`}>
                {isPopular && (
                  <div className="absolute top-3 right-3">
                    <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-2 py-0.5 rounded-full border border-white/30">
                      <Star size={10} fill="currentColor" /> Popular
                    </span>
                  </div>
                )}
                <p className="text-white/70 text-xs font-medium uppercase tracking-widest">
                  {plan.durationMonths} {plan.durationMonths === 1 ? 'mês' : 'meses'}
                </p>
                <p className="text-white text-2xl font-bold mt-1 tracking-tight">{plan.name}</p>
                <p className="text-white/60 text-xs mt-1 leading-relaxed">{plan.description}</p>
                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <span className="text-white text-3xl font-bold tracking-tight">R$ {Number(plan.price).toFixed(2).replace('.', ',')}</span>
                    <span className="text-white/60 text-sm">/mês</span>
                  </div>
                  <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full border border-white/25">
                    <CalendarDays size={11} />{plan.daysPerWeek}x/semana
                  </span>
                </div>
              </div>

              <CardContent className="px-5 py-5 flex flex-col flex-1">
                <ul className="space-y-2 mb-5 flex-1">
                  {plan.features.map((feat, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check size={14} className={`${c.check} mt-0.5 flex-shrink-0`} />{feat}
                    </li>
                  ))}
                </ul>
                <Separator className="mb-4" />
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 border-sky-200 hover:bg-sky-50 hover:text-sky-700" onClick={() => openEdit(plan)}>
                    <Edit2 size={13} />Editar
                  </Button>
                  {deleteConfirm === plan.id ? (
                    <div className="flex gap-1">
                      <Button variant="destructive" size="icon" className="size-8" onClick={() => handleDelete(plan.id)}><Check size={13} /></Button>
                      <Button variant="outline" size="icon" className="size-8" onClick={() => setDeleteConfirm(null)}><X size={13} /></Button>
                    </div>
                  ) : (
                    <Button variant="outline" size="icon" className="size-8 text-muted-foreground hover:text-destructive hover:border-red-200" onClick={() => setDeleteConfirm(plan.id)}>
                      <Trash2 size={13} />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Editar Plano' : 'Novo Plano'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-1">
            {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>}
            {[
              { label: 'Nome do plano', key: 'name', placeholder: 'Ex: Premium' },
              { label: 'Descrição', key: 'description', placeholder: 'Breve descrição' },
            ].map(({ label, key, placeholder }) => (
              <div key={key} className="space-y-1.5">
                <Label>{label}</Label>
                <Input value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} />
              </div>
            ))}
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label>Preço (R$)</Label>
                <Input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} />
              </div>
              <div className="space-y-1.5">
                <Label>Duração (meses)</Label>
                <Input type="number" value={form.durationMonths} onChange={e => setForm({ ...form, durationMonths: parseInt(e.target.value) || 1 })} />
              </div>
              <div className="space-y-1.5">
                <Label>Dias/semana</Label>
                <Input type="number" min={1} max={7} value={form.daysPerWeek} onChange={e => setForm({ ...form, daysPerWeek: parseInt(e.target.value) || 1 })} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Benefícios (um por linha)</Label>
              <textarea
                value={featuresText}
                onChange={e => setFeaturesText(e.target.value)}
                rows={4}
                placeholder={'Acesso à musculação\nAulas em grupo\nPersonal trainer'}
                className="w-full px-3 py-2 border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none bg-background"
              />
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
