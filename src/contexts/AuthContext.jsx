import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

const MOCK_USERS = [
  { username: 'kasir', password: 'kasir123', name: 'Kasir' },
  { username: 'admin', password: 'admin123', name: 'Admin' }
]

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedUser = localStorage.getItem('kasir_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (username, password) => {
    const foundUser = MOCK_USERS.find(
      u => u.username === username && u.password === password
    )
    
    if (foundUser) {
      const userData = { username: foundUser.username, name: foundUser.name }
      setUser(userData)
      localStorage.setItem('kasir_user', JSON.stringify(userData))
      return { success: true }
    }
    
    return { success: false, error: 'Username atau password salah.' }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('kasir_user')
  }

  const isAuthenticated = !!user

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
