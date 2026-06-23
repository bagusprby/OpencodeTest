import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { DataProvider } from './contexts/DataContext'
import { ToastProvider } from './contexts/ToastContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import POS from './pages/POS'
import Stock from './pages/Stock'
import DailyReport from './pages/DailyReport'
import MonthlyReport from './pages/MonthlyReport'
import NotFound from './pages/NotFound'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <ToastProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }>
                <Route index element={<Navigate to="/transaksi" replace />} />
                <Route path="transaksi" element={<POS />} />
                <Route path="stok" element={<Stock />} />
                <Route path="laporan/harian" element={<DailyReport />} />
                <Route path="laporan/bulanan" element={<MonthlyReport />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ToastProvider>
        </DataProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
