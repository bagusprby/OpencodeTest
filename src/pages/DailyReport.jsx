import { useData } from '../contexts/DataContext'

export default function DailyReport() {
  const { products, getDailyTransactions } = useData()
  
  const dailyTransactions = getDailyTransactions()
  const totalRevenue = dailyTransactions.reduce((sum, tx) => sum + tx.total, 0)
  const totalTransactions = dailyTransactions.length
  const avgTransaction = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0

  const sortedProducts = [...products].sort((a, b) => a.stock - b.stock)

  const getStockStatus = (stock) => {
    if (stock === 0) return { label: 'HABIS', class: 'bg-red-100 text-red-700' }
    if (stock <= 5) return { label: 'MENIPIS', class: 'bg-amber-100 text-amber-700' }
    return { label: 'AMAN', class: 'bg-emerald-100 text-emerald-700' }
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-slate-900 mb-6">Laporan Harian</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-sm text-slate-500 mb-2">Total Uang Masuk Hari Ini</p>
          <p className="text-2xl font-bold text-emerald-600">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-sm text-slate-500 mb-2">Jumlah Transaksi Hari Ini</p>
          <p className="text-2xl font-bold text-emerald-600">{totalTransactions}</p>
        </div>
        <div className="bg-white rounded-lg shadow-sm p-6 text-center">
          <p className="text-sm text-slate-500 mb-2">Rata-rata Per Transaksi</p>
          <p className="text-2xl font-bold text-emerald-600">
            Rp {avgTransaction.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* Transaction List */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-200">
          Daftar Transaksi Hari Ini
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">No. Transaksi</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Waktu</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Item</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Total</th>
              </tr>
            </thead>
            <tbody>
              {dailyTransactions.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-4 py-12 text-center">
                    <div className="text-slate-400 mb-3">
                      <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="font-medium text-slate-700">Belum ada transaksi hari ini</p>
                    <p className="text-sm text-slate-500 mt-1">Transaksi yang berhasil akan muncul di sini</p>
                  </td>
                </tr>
              ) : (
                dailyTransactions.map(tx => {
                  const time = new Date(tx.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
                  const itemCount = tx.items.reduce((sum, item) => sum + item.quantity, 0)
                  return (
                    <tr key={tx.id} className="border-t border-slate-100 hover:bg-emerald-50/30">
                      <td className="px-4 py-3 text-sm text-slate-500 font-mono">{tx.id}</td>
                      <td className="px-4 py-3">{time}</td>
                      <td className="px-4 py-3">{itemCount} item</td>
                      <td className="px-4 py-3 font-semibold text-emerald-600">
                        Rp {tx.total.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Report */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-200">
          Sisa Stok Hari Ini
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Nama Barang</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Stok Tersisa</th>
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
