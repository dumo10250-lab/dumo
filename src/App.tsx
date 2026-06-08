import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/auth/ProtectedRoute'
import { AppShell } from './components/layout/AppShell'
import { AuthProvider } from './context/AuthContext'
import { ExpensesProvider } from './context/ExpensesContext'
import { ThemeProvider } from './context/ThemeContext'
import { Expenses } from './pages/Expenses'
import { MainDashboard } from './pages/MainDashboard'
import { ObraDashboardPage } from './pages/ObraDashboardPage'
import { Login } from './pages/Login'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route index element={<MainDashboard />} />
          <Route path="obra/:obraSlug" element={<ObraDashboardPage />} />
          <Route path="despesas" element={<Expenses />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ExpensesProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ExpensesProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
