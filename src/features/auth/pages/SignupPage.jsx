// src/features/auth/pages/SignupPage.jsx
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { SignupForm } from '../components/SignupForm'

export function SignupPage() {
  const { user } = useAuth()

  // If user is already logged in, redirect to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join thousands learning Spanish vocabulary
          </p>
        </div>

        <div className="bg-white py-8 px-6 shadow-lg rounded-lg">
          <SignupForm />
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-medium text-primary-600 hover:text-primary-500"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}