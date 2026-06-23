import { createContext, useContext, useState, useEffect } from 'react'

const DataContext = createContext(null)

const DEFAULT_PRODUCTS = [
  { id: 'P001', name: 'Sabun Mandi', price: 8500, stock: 50, icon: '🧴' },
  { id: 'P002', name: 'Shampoo', price: 15000, stock: 35, icon: '🧴' },
  { id: 'P003', name: 'Pasta Gigi', price: 12000, stock: 40, icon: '🪥' },
  { id: 'P004', name: 'Minyak Goreng 1L', price: 18000, stock: 25, icon: '🫒' },
  { id: 'P005', name: 'Gula Pasir 1kg', price: 14000, stock: 30, icon: '🧂' },
  { id: 'P006', name: 'Beras 5kg', price: 65000, stock: 15, icon: '🍚' },
  { id: 'P007', name: 'Telur 1kg', price: 28000, stock: 20, icon: '🥚' },
  { id: 'P008', name: 'Kopi Sachet', price: 2500, stock: 100, icon: '☕' },
  { id: 'P009', name: 'Teh Celup', price: 3500, stock: 80, icon: '🍵' },
  { id: 'P010', name: 'Air Mineral 600ml', price: 4000, stock: 60, icon: '💧' }
]

export function DataProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('kasir_products')
    return saved ? JSON.parse(saved) : DEFAULT_PRODUCTS
  })

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('kasir_transactions')
    return saved ? JSON.parse(saved) : []
  })

  const [cart, setCart] = useState([])

  // Save to localStorage when data changes
  useEffect(() => {
    localStorage.setItem('kasir_products', JSON.stringify(products))
  }, [products])

  useEffect(() => {
    localStorage.setItem('kasir_transactions', JSON.stringify(transactions))
  }, [transactions])

  // Product functions
  const addProduct = (product) => {
    const newId = 'P' + String(products.length + 1).padStart(3, '0')
    const newProduct = { ...product, id: newId }
    setProducts(prev => [...prev, newProduct])
    return newProduct
  }

  const isProductNameExists = (name) => {
    return products.some(p => p.name.toLowerCase() === name.toLowerCase())
  }

  // Cart functions
  const addToCart = (productId) => {
    const product = products.find(p => p.id === productId)
    if (!product || product.stock === 0) return { success: false, error: 'Produk tidak tersedia' }

    const existingItem = cart.find(item => item.productId === productId)
    
    if (existingItem) {
      if (existingItem.quantity >= product.stock) {
        return { success: false, error: 'Stok tidak cukup!' }
      }
      setCart(prev => prev.map(item => 
        item.productId === productId 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart(prev => [...prev, {
        productId,
        name: product.name,
        price: product.price,
        quantity: 1
      }])
    }
    return { success: true }
  }

  const updateQuantity = (productId, delta) => {
    const product = products.find(p => p.id === productId)
    const cartItem = cart.find(item => item.productId === productId)
    
    if (delta > 0 && cartItem && product) {
      if (cartItem.quantity >= product.stock) {
        return { success: false, error: 'Stok tidak cukup!' }
      }
    }

    setCart(prev => {
      const updated = prev.map(item => {
        if (item.productId === productId) {
          const newQty = item.quantity + delta
          return newQty < 1 ? null : { ...item, quantity: newQty }
        }
        return item
      }).filter(Boolean)
      return updated
    })
    return { success: true }
  }

  const clearCart = () => {
    setCart([])
  }

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
  }

  // Transaction functions
  const completeTransaction = (paymentAmount) => {
    const total = getCartTotal()
    if (paymentAmount < total || cart.length === 0) {
      return { success: false, error: 'Pembayaran tidak valid' }
    }

    const transaction = {
      id: generateTransactionId(),
      date: new Date().toISOString(),
      items: [...cart],
      total,
      payment: paymentAmount,
      change: paymentAmount - total
    }

    // Update stock
    const updatedProducts = products.map(product => {
      const cartItem = cart.find(item => item.productId === product.id)
      if (cartItem) {
        return { ...product, stock: product.stock - cartItem.quantity }
      }
      return product
    })

    setTransactions(prev => [...prev, transaction])
    setProducts(updatedProducts)
    setCart([])

    return { success: true, transaction }
  }

  const generateTransactionId = () => {
    const date = new Date()
    const dateStr = date.getFullYear().toString().slice(-2) +
      String(date.getMonth() + 1).padStart(2, '0') +
      String(date.getDate()).padStart(2, '0')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `TX${dateStr}${random}`
  }

  // Report functions
  const getDailyTransactions = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    return transactions.filter(tx => {
      const txDate = new Date(tx.date)
      txDate.setHours(0, 0, 0, 0)
      return txDate.getTime() === today.getTime()
    })
  }

  const getMonthlyTransactions = (month, year) => {
    return transactions.filter(tx => {
      const txDate = new Date(tx.date)
      return txDate.getMonth() === month && txDate.getFullYear() === year
    })
  }

  // Reset data
  const resetData = () => {
    setProducts(DEFAULT_PRODUCTS)
    setTransactions([])
    setCart([])
    localStorage.removeItem('kasir_products')
    localStorage.removeItem('kasir_transactions')
  }

  return (
    <DataContext.Provider value={{
      products,
      transactions,
      cart,
      addProduct,
      isProductNameExists,
      addToCart,
      updateQuantity,
      clearCart,
      getCartTotal,
      completeTransaction,
      getDailyTransactions,
      getMonthlyTransactions,
      resetData
    }}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}
