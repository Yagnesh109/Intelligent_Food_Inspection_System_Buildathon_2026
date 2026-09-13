import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('food-inspection-user'))
    } catch {
      return null
    }
  })

  const value = {
    user,
    isAuthenticated: Boolean(user),
    login: (nextUser) => {
      localStorage.setItem('food-inspection-user', JSON.stringify(nextUser))
      setUser(nextUser)
    },
    logout: () => {
      localStorage.removeItem('food-inspection-user')
      setUser(null)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
