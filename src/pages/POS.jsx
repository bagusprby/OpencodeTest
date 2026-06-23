import { useState, useEffect } from 'react'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { Search, Plus, Minus, Trash2, ShoppingCart, Package } from 'lucide-react'
import PaymentModal from '../components/PaymentModal'
import ReceiptModal from '../components/ReceiptModal'

export default function POS() {
  const { products, cart, addToCart, updateQuantity, clearCart, getCartTotal } = useData()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [receiptModalOpen, setReceiptModalOpen] = useState(false)
  const [lastTransaction, setLastTransaction] = useState(null)

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const cartTotal = getCartTotal()

  const handleAddToCart = (productId) => {
    const result = addToCart(productId)
    if (!result.success) {
      toast.error(result.error)
    }
  }

  const handleUpdateQuantity = (productId, delta) => {
    const result = updateQuantity(productId, delta)
    if (!result.success) {
      toast.error(result.error)
    }
  }

  const handleClearCart = () => {
    if (cart.length === 0) return
    if (window.confirm('Apakah Anda yakin ingin menghapus seluruh isi keranjang belanja saat ini?')) {
      clearCart()
    }
  }

  const handlePaymentConfirm = (transaction) => {
    setLastTransaction(transaction)
    setPaymentModalOpen(false)
    setReceiptModalOpen(true)
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault()
        document.getElementById('search-input')?.focus()
      }
      if ((e.ctrlKey && e.key === 'b') || e.key === 'F9') {
        e.preventDefault()
        if (cart.length > 0) {
          setPaymentModalOpen(true)
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [cart.length])

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-4">
      {/* Product Panel */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-200">
          Daftar Produk
        </h2>
        
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            id="search-input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari produk... (F2)"
            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-[500px] overflow-y-auto">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-12 text-center">
              <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-medium text-slate-700">Produk tidak ditemukan</p>
              <p className="text-sm text-slate-500 mt-1">
                Pastikan ejaan nama barang sudah benar atau daftarkan produk baru di menu Kelola Stok.
              </p>
            </div>
          ) : (
            filteredProducts.map(product => (
              <div
                key={product.id}
                onClick={() => product.stock > 0 && handleAddToCart(product.id)}
                className={`
                  border border-slate-200 rounded-lg overflow-hidden transition-all
                  ${product.stock > 0 
                    ? 'cursor-pointer hover:border-emerald-500 hover:shadow-sm' 
                    : 'opacity-50 cursor-not-allowed'
                  }
                `}
              >
                <div className="h-20 bg-slate-100 flex items-center justify-center text-3xl">
                  {product.icon}
                </div>
                <div className="p-3">
                  <p className="font-medium text-slate-900 text-sm truncate">{product.name}</p>
                  <p className="text-emerald-600 font-bold">
                    Rp {product.price.toLocaleString('id-ID')}
                  </p>
                  <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full">
                    Stok: {product.stock}
                  </span>
                </div>
                <div className="px-3 pb-3">
                  <button
                    disabled={product.stock === 0}
                    className={`
                      w-full py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1
                      ${product.stock === 0
                        ? 'bg-slate-200 text-slate-500'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                      }
                    `}
                  >
                    {product.stock === 0 ? 'Stok Habis' : (
                      <>
                        <Plus className="w-4 h-4" />
                        Tambah
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Cart Panel */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h2 className="text-lg font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-200">
          Keranjang Belanja
        </h2>

        <div className="max-h-[300px] overflow-y-auto mb-4">
          {cart.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingCart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="font-medium text-slate-700">Keranjang kosong</p>
              <p className="text-sm text-slate-500 mt-1">
                Pilih produk dari katalog untuk memulai transaksi
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map(item => (
                <div key={item.productId} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 truncate">{item.name}</p>
                    <p className="text-sm text-slate-500">
                      Rp {item.price.toLocaleString('id-ID')} × {item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, -1)}
                      className="w-7 h-7 flex items-center justify-center border border-slate-300 rounded hover:bg-slate-100 hover:border-red-300 hover:text-red-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.productId, 1)}
                      className="w-7 h-7 flex items-center justify-center border border-slate-300 rounded hover:bg-slate-100 hover:border-emerald-300 hover:text-emerald-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <div className="flex justify-between items-center text-lg font-bold mb-4">
            <span>Total:</span>
            <span className="text-emerald-600">Rp {cartTotal.toLocaleString('id-ID')}</span>
          </div>
          
          <button
            onClick={() => setPaymentModalOpen(true)}
            disabled={cart.length === 0}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2 mb-2"
          >
            💳 Bayar (Ctrl+B)
          </button>
          
          <button
            onClick={handleClearCart}
            disabled={cart.length === 0}
            className="w-full py-3 bg-red-500 hover:bg-red-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Kosongkan Keranjang
          </button>
        </div>
      </div>

      {/* Payment Modal */}
      <PaymentModal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        onConfirm={handlePaymentConfirm}
        total={cartTotal}
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        transaction={lastTransaction}
      />
    </div>
  )
}
