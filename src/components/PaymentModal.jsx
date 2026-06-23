import { useState, useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useData } from '../contexts/DataContext'

export default function PaymentModal({ isOpen, onClose, onConfirm, total }) {
  const [payment, setPayment] = useState('')
  const inputRef = useRef(null)
  const { completeTransaction } = useData()

  const paymentAmount = parseInt(payment) || 0
  const change = paymentAmount - total
  const isPaymentValid = paymentAmount >= total && total > 0

  useEffect(() => {
    if (isOpen) {
      setPayment('')
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
      if (e.key === 'Enter' && isOpen && isPaymentValid) {
        handleConfirm()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isPaymentValid])

  const handleConfirm = () => {
    if (!isPaymentValid) return
    const result = completeTransaction(paymentAmount)
    if (result.success) {
      onConfirm(result.transaction)
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-slate-900/50 modal-backdrop flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md animate-in">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Pembayaran</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6">
          <div className="text-center p-4 bg-slate-50 rounded-lg mb-4">
            <p className="text-sm text-slate-500 mb-1">Total Belanja</p>
            <p className="text-2xl font-bold text-emerald-600">
              Rp {total.toLocaleString('id-ID')}
            </p>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Jumlah Bayar
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">Rp</span>
              <input
                ref={inputRef}
                type="number"
                value={payment}
                onChange={(e) => setPayment(e.target.value)}
                placeholder="0"
                min="0"
                className="w-full pl-12 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-lg"
              />
            </div>
          </div>

          <div className="text-center p-4 bg-emerald-50 rounded-lg">
            <p className="text-sm text-slate-500 mb-1">Kembalian</p>
            <p className="text-xl font-bold text-emerald-600">
              Rp {change > 0 ? change.toLocaleString('id-ID') : '0'}
            </p>
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium rounded-lg transition-colors"
          >
            Batal
          </button>
          <button
            onClick={handleConfirm}
            disabled={!isPaymentValid}
            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            💳 Bayar & Cetak Struk
          </button>
        </div>
      </div>
    </div>
  )
}
