import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { Student, Plan, Monthly, Attendance, User } from '@/types'
import { studentsApi, plansApi, monthliesApi, attendancesApi } from '@/lib/api'

interface AppContextType {
  user: User | null
  setUser: (user: User | null) => void
  students: Student[]
  setStudents: (students: Student[]) => void
  plans: Plan[]
  setPlans: (plans: Plan[]) => void
  monthlies: Monthly[]
  setMonthlies: (monthlies: Monthly[]) => void
  attendances: Attendance[]
  setAttendances: (attendances: Attendance[]) => void
  loading: boolean
  refreshAll: () => Promise<void>
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => {
    const saved = localStorage.getItem('gym_user')
    return saved ? JSON.parse(saved) : null
  })
  const [students, setStudents] = useState<Student[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [monthlies, setMonthlies] = useState<Monthly[]>([])
  const [attendances, setAttendances] = useState<Attendance[]>([])
  const [loading, setLoading] = useState(false)

  const setUser = (u: User | null) => {
    setUserState(u)
    if (u) localStorage.setItem('gym_user', JSON.stringify(u))
    else localStorage.removeItem('gym_user')
  }

  const refreshAll = useCallback(async () => {
    if (!localStorage.getItem('gym_token')) return
    setLoading(true)
    try {
      const [s, p, m, a] = await Promise.all([
        studentsApi.getAll(),
        plansApi.getAll(),
        monthliesApi.getAll(),
        attendancesApi.getAll(),
      ])
      setStudents(s.data)
      setPlans(p.data)
      setMonthlies(m.data)
      setAttendances(a.data)
    } catch {
      // interceptor lida com 401
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user) refreshAll()
  }, [user, refreshAll])

  return (
    <AppContext.Provider value={{
      user, setUser,
      students, setStudents,
      plans, setPlans,
      monthlies, setMonthlies,
      attendances, setAttendances,
      loading, refreshAll,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
