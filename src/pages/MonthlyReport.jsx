import { useState } from 'react'
import { useData } from '../contexts/DataContext'

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]

export default function MonthlyReport() {
  const { products, getMonthlyTransactions } = useData()
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())

  const monthlyTransactions = getMonthlyTransactions(selectedMonth, selectedYear)
  const totalRevenue = monthlyTransactions.reduce((sum, tx) => sum + tx.total, 0)
  const totalTransactions = monthlyTransactions.length
  const avgTransaction = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0

  // Group transactions by day
  const dailyData = {}
  monthlyTransactions.forEach(tx => {
    const txDate = new Date(tx.date)
    const day = txDate.getDate()
    if (!dailyData[day]) {
      dailyData[day] = { transactions: 0, revenue: 0, items: 0 }
    }
    dailyData[day].transactions++
    dailyData[day].revenue += tx.total
    dailyData[day].items += tx.items.reduce((sum, item) => sum + item.quantity, 0)
  })

  const sortedProducts = [...products].sort((a, b) => a.stock - b.stock)

  const getStockStatus = (stock) => {
    if (stock === 0) return { label: 'HABIS', class: 'bg-red-100 text-red-700' }
    if (stock <= 5) return { label: 'MENIPIS', class: 'bg-amber-100 text-amber-700' }
    return { label: 'AMAN', class: 'bg-emerald-100 text-emerald-700' }
  }

  const years = []
  const currentYear = new Date().getFullYear()
  for (let y = currentYear; y >= currentYear - 5; y--) {
    years.push(y)
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-900 mb-6">Laporan Bulanan</h1>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex flex-wrap items-center gap-4">
        <label className="text-sm font-medium text-slate-600">Bulan:</label>
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
        >
          {MONTHS.map((month, index) => (
            <option key={index} value={index}>{month}</option>
          ))}
        </select>
        
        <label className="text-sm font-medium text-slate-600">Tahun:</label>
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
        >
          {years.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-sm text-slate-500 mb-2">Total Uang Masuk Bulanan</p>
          <p className="text-2xl font-bold text-emerald-600">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-sm text-slate-500 mb-2">Total Transaksi Bulanan</p>
          <p className="text-2xl font-bold text-emerald-600">{totalTransactions}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-sm text-slate-500 mb-2">Rata-rata Per Transaksi</p>
          <p className="text-2xl font-bold text-emerald-600">
            Rp {avgTransaction.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Daily Recap */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-200">
          Rekap Harian Bulan {MONTHS[selectedMonth]} {selectedYear}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Tanggal</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Transaksi</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Item Terjual</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Pendapatan</th>
              </tr>
            </thead>
            <tbody>
              {Object.keys(dailyData).length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-4 py-12 text-center">
                    <div className="text-slate-400 mb-3">
                      <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="font-medium text-slate-700">Tidak ada data untuk periode ini</p>
                    <p className="text-sm text-slate-500 mt-1">Data transaksi bulan ini akan muncul di sini</p>
                  </td>
                </tr>
              ) : (
                Object.keys(dailyData)
                  .sort((a, b) => parseInt(a) - parseInt(b))
                  .map(day => (
                    <tr key={day} className="border-t border-slate-100 hover:bg-emerald-50/30">
                      <td className="px-4 py-3">{day} {MONTHS[selectedMonth]} {selectedYear}</td>
                      <td className="px-4 py-3">{dailyData[day].transactions}</td>
                      <td className="px-4 py-3">{dailyData[day].items} item</td>
                      <td className="px-4 py-3 font-semibold text-emerald-600">
                        Rp {dailyData[day].revenue.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Report */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-200">
          Status Stok Akhir Bulan
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Nama Barang</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Stok Akhir</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedProducts.map((product, index) => {
                const status = getStockStatus(product.stock)
                return (
                  <tr 
                    key={product.id}
                    className={`border-t border-slate-100 hover:bg-emerald-50/30 ${index % 2 === 1 ? 'bg-slate-50/50' : ''}`}
                  >
                    <td className="px-4 py-3 font-medium">{product.name}</td>
                    <td className="px-4 py-3">{product.stock}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${status.class}`}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
