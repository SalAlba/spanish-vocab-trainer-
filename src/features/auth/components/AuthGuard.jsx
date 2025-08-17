// src/features/auth/components/AuthGuard.jsx
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'

export function AuthGuard({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (!user) {
    console.log('AuthGuard: User not authenticated, redirecting to login', user);
    
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}