import { useState } from 'react'
import { useData } from '../contexts/DataContext'
import { useToast } from '../contexts/ToastContext'
import { Search, Plus, X } from 'lucide-react'

export default function Stock() {
  const { products, addProduct, isProductNameExists } = useData()
  const { toast } = useToast()
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ name: '', price: '', stock: '' })
  const [errors, setErrors] = useState({})

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const getStockStatus = (stock) => {
    if (stock === 0) return { label: 'HABIS', class: 'bg-red-100 text-red-700' }
    if (stock <= 5) return { label: 'MENIPIS', class: 'bg-amber-100 text-amber-700' }
    return { label: 'AMAN', class: 'bg-emerald-100 text-emerald-700' }
  }

  const openModal = () => {
    setForm({ name: '', price: '', stock: '' })
    setErrors({})
    setModalOpen(true)
  }

  const closeModal = () => {
    setModalOpen(false)
    setForm({ name: '', price: '', stock: '' })
    setErrors({})
  }

  const validate = () => {
    const newErrors = {}
    
    if (!form.name.trim()) {
      newErrors.name = 'Nama barang harus diisi.'
    } else if (/<[^>]*>/g.test(form.name)) {
      newErrors.name = 'Nama barang tidak boleh mengandung tag HTML.'
    } else if (isProductNameExists(form.name)) {
      newErrors.name = 'Nama produk sudah ada.'
    }

    const price = parseInt(form.price)
    if (form.price === '' || isNaN(price) || price < 0) {
      newErrors.price = 'Harga jual harus bernilai positif atau nol.'
    }

    const stock = parseInt(form.stock)
    if (form.stock === '' || isNaN(stock) || stock < 0) {
      newErrors.stock = 'Kuantitas stok harus bernilai positif atau nol.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!validate()) return

    addProduct({
      name: form.name.trim(),
      price: parseInt(form.price),
      stock: parseInt(form.stock),
      icon: '📦'
    })

    toast.success('Barang berhasil ditambahkan!')
    closeModal()
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h1 className="text-xl font-bold text-slate-900">Manajemen Stok Barang</h1>
        <button
          onClick={openModal}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Barang Baru
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="mb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari barang..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">ID</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Nama Barang</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Harga Jual</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Stok</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-slate-600">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-4 py-12 text-center">
                    <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="font-medium text-slate-700">Tidak ada barang ditemukan</p>
                    <p className="text-sm text-slate-500 mt-1">Coba dengan kata kunci lain atau tambahkan barang baru</p>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product, index) => {
                  const status = getStockStatus(product.stock)
                  return (
                    <tr 
                      key={product.id}
                      className={`border-t border-slate-100 hover:bg-emerald-50/30 ${index % 2 === 1 ? 'bg-slate-50/50' : ''}`}
                    >
                      <td className="px-4 py-3 text-sm text-slate-500">{product.id}</td>
                      <td className="px-4 py-3 font-medium">{product.icon} {product.name}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-600">
                        Rp {product.price.toLocaleString('id-ID')}
                      </td>
                      <td className="px-4 py-3">{product.stock}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${status.class}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 modal-backdrop flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-semibold text-slate-900">Tambah Barang Baru</h2>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nama Barang <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Masukkan nama barang"
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      errors.name ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Harga Jual (Rp) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0"
                    min="0"
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      errors.price ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.price && <p className="mt-1 text-sm text-red-500">{errors.price}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Kuantitas Stok <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    placeholder="0"
                    min="0"
                    className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                      errors.stock ? 'border-red-500' : 'border-slate-300'
                    }`}
                  />
                  {errors.stock && <p className="mt-1 text-sm text-red-500">{errors.stock}</p>}
                </div>
              </div>

              <div className="flex gap-3 px-6 pb-6 bg-slate-50 rounded-b-xl">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium rounded-lg transition-colors"
                >
                  Batalkan
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function Package({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  )
}
