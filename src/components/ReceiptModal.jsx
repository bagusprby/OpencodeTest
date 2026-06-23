import { X, Printer } from 'lucide-react'

export default function ReceiptModal({ isOpen, onClose, transaction }) {
  if (!isOpen || !transaction) return null

  const handlePrint = () => {
    window.print()
  }

  const date = new Date(transaction.date)
  const formattedDate = date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  const formattedTime = date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit'
  })

  return (
    <div className="fixed inset-0 bg-slate-900/50 modal-backdrop flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Struk Belanja</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6">
          <div id="receipt-content" className="font-mono text-sm">
            <div className="text-center mb-4 pb-4 border-b border-dashed border-slate-300">
              <h3 className="text-lg font-bold">TOKO KAMI</h3>
              <p className="text-slate-500 text-xs">Jl. Contoh No. 123</p>
              <p className="text-slate-500 text-xs">Telp: 08123456789</p>
            </div>

            <div className="mb-4 text-xs">
              <p>Tanggal: {formattedDate} {formattedTime}</p>
              <p>No: {transaction.id}</p>
            </div>

            <div className="mb-4">
              {transaction.items.map((item, index) => (
                <div key={index} className="flex justify-between mb-1 text-xs">
                  <span>{item.name} ×{item.quantity}</span>
                  <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-slate-300 pt-3 text-xs">
              <div className="flex justify-between font-bold mb-1">
                <span>TOTAL:</span>
                <span>Rp {transaction.total.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between mb-1">
                <span>BAYAR:</span>
                <span>Rp {transaction.payment.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span>KEMBALIAN:</span>
                <span>Rp {transaction.change.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="text-center mt-4 pt-4 border-t border-dashed border-slate-300 text-xs">
              <p>Terima kasih atas kunjungan Anda!</p>
            </div>
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium rounded-lg transition-colors"
          >
            Tutup
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Cetak Struk
          </button>
        </div>
      </div>
    </div>
  )
}
