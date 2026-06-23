import { useLocation, useNavigate } from 'react-router-dom'
import { ShoppingCart, Package, CalendarDays, TrendingUp } from 'lucide-react'

const NAV_ITEMS = [
  { path: '/transaksi', label: 'Transaksi', icon: ShoppingCart },
  { path: '/stok', label: 'Kelola Stok', icon: Package },
  { path: '/laporan/harian', label: 'Laporan Harian', icon: CalendarDays },
  { path: '/laporan/bulanan', label: 'Laporan Bulanan', icon: TrendingUp },
]

export default function Sidebar({ open, onClose }) {
  const location = useLocation()
  const navigate = useNavigate()

  const handleNavClick = (path) => {
    navigate(path)
    onClose()
  }

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full w-[260px] bg-gradient-to-b from-slate-900 to-slate-800 text-white z-50
        transform transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        <div className="p-6 border-b border-white/10">
          <h2 className="text-xl font-bold">Kasir Toko</h2>
        </div>
        
        <nav className="p-4">
          <ul className="space-y-1">
            {NAV_ITEMS.map(item => {
              const Icon = item.icon
              const isActive = location.pathname === item.path
              
              return (
                <li key={item.path}>
                  <button
                    onClick={() => handleNavClick(item.path)}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                      ${isActive 
                        ? 'bg-emerald-600/30 border-l-3 border-emerald-500 text-white' 
                        : 'hover:bg-white/10 text-slate-300'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
      </aside>
    </>
  )
}
