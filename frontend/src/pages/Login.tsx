import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, Dumbbell } from 'lucide-react'
import { useApp } from '@/context/AppContext'
import { authApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setUser } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await authApi.login(email, password)
      localStorage.setItem('gym_token', data.token)
      setUser({ id: data.user.id, name: data.user.name, email: data.user.email, role: data.user.role as 'admin' | 'staff' })
      navigate('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'E-mail ou senha inválidos.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left — sky gradient panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0c4a6e 0%, #0369a1 40%, #0ea5e9 75%, #38bdf8 100%)' }}>
        <div className="absolute top-[-80px] right-[-80px] w-72 h-72 rounded-full bg-white/5 border border-white/10" />
        <div className="absolute bottom-[-60px] left-[-60px] w-56 h-56 rounded-full bg-white/5 border border-white/10" />
        <div className="absolute top-1/3 left-12 w-3 h-3 rounded-full bg-sky-300/60" />
        <div className="absolute top-1/4 right-20 w-2 h-2 rounded-full bg-white/40" />
        <div className="absolute bottom-1/3 right-16 w-4 h-4 rounded-full bg-sky-200/30" />

        <div className="relative z-10 text-center text-white max-w-sm">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 rounded-3xl mb-6 border border-white/25 backdrop-blur-sm">
            <Dumbbell size={38} className="text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-3 tracking-tight">GymControl</h1>
          <p className="text-sky-100 text-lg mb-10 font-light">Gestão completa da sua academia</p>
          <div className="space-y-3 text-left">
            {['Controle de alunos e planos', 'Gestão de mensalidades', 'Registro de frequência', 'Dashboard em tempo real'].map(f => (
              <div key={f} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-sky-400/30 border border-sky-300/40 flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-sky-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-sm text-sky-100">{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-sky-500 rounded-xl flex items-center justify-center">
              <Dumbbell size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold">GymControl</span>
          </div>

          <Card className="shadow-xl border-sky-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-2xl tracking-tight">Bem-vindo de volta</CardTitle>
              <CardDescription>Entre com suas credenciais para acessar o painel</CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              {error && (
                <div className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 rounded-lg px-3 py-2.5 mb-4 text-sm">
                  <AlertCircle size={15} />
                  {error}
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">E-mail</Label>
                  <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@gymcontrol.com" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="pr-10" required />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <Button type="submit" className="w-full mt-1 bg-sky-500 hover:bg-sky-600 text-white" disabled={loading}>
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Entrando...
                    </span>
                  ) : 'Entrar'}
                </Button>
              </form>
              <div className="mt-5 p-3 bg-sky-50 rounded-lg border border-sky-100">
                <p className="text-xs text-muted-foreground text-center">
                  Demo: <span className="font-semibold text-sky-700">admin@gymcontrol.com</span> / <span className="font-semibold text-sky-700">admin123</span>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
