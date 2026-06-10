import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Student, Plan, Monthly, Attendance, User } from '@/types'
import { mockStudents, mockPlans, mockMonthlies, mockAttendances } from '@/data/mockData'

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
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [students, setStudents] = useState<Student[]>(mockStudents)
  const [plans, setPlans] = useState<Plan[]>(mockPlans)
  const [monthlies, setMonthlies] = useState<Monthly[]>(mockMonthlies)
  const [attendances, setAttendances] = useState<Attendance[]>(mockAttendances)

  return (
    <AppContext.Provider value={{ user, setUser, students, setStudents, plans, setPlans, monthlies, setMonthlies, attendances, setAttendances }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
