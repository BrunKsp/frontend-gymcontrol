import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from '@/context/AppContext'
import Layout from '@/components/Layout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Students from '@/pages/Students'
import Plans from '@/pages/Plans'
import Monthlies from '@/pages/Monthlies'
import Attendance from '@/pages/Attendance'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user } = useApp()
  return user ? <>{children}</> : <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
      <Route path="/alunos" element={<PrivateRoute><Layout><Students /></Layout></PrivateRoute>} />
      <Route path="/planos" element={<PrivateRoute><Layout><Plans /></Layout></PrivateRoute>} />
      <Route path="/mensalidades" element={<PrivateRoute><Layout><Monthlies /></Layout></PrivateRoute>} />
      <Route path="/frequencia" element={<PrivateRoute><Layout><Attendance /></Layout></PrivateRoute>} />
    </Routes>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  )
}
