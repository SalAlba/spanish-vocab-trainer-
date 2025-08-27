// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { AuthGuard } from './features/auth/components/AuthGuard'

// Auth pages
import { LoginPage } from './features/auth/pages/LoginPage'
import { SignupPage } from './features/auth/pages/SignupPage'

// Protected pages
import { DashboardPage } from './features/dashboard/pages/DashboardPage'
import { LearnPage } from './features/flashcards/pages/LearnPage'
import { ReviewPage } from './features/flashcards/pages/ReviewPage'
import { PracticePage } from './features/practice/pages/PracticePage'
import { SettingsPage } from './features/settings/pages/SettingsPage'
import { StatsPage } from './features/stats/pages/StatsPage'
import { VocabsPage } from './features/vocabs/pages/VocabsPage'

// Layout component
function Layout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      
      {/* Protected routes */}
      <Route
        path="/dashboard"
        element={
          <AuthGuard>
            <Layout>
              <DashboardPage />
            </Layout>
          </AuthGuard>
        }
      />
      
      <Route
        path="/learn"
        element={
          <AuthGuard>
            <Layout>
              <LearnPage />
            </Layout>
          </AuthGuard>
        }
      />
      
      <Route
        path="/review"
        element={
          <AuthGuard>
            <Layout>
              <ReviewPage />
            </Layout>
          </AuthGuard>
        }
      />
      
      <Route
        path="/practice"
        element={
          <AuthGuard>
            <Layout>
              <PracticePage />
            </Layout>
          </AuthGuard>
        }
      />
      
      <Route
        path="/vocabs"
        element={
          <AuthGuard>
            <Layout>
              <VocabsPage />
            </Layout>
          </AuthGuard>
        }
      />
      
      <Route
        path="/settings"
        element={
          <AuthGuard>
            <Layout>
              <SettingsPage />
            </Layout>
          </AuthGuard>
        }
      />
      
      <Route
        path="/stats"
        element={
          <AuthGuard>
            <Layout>
              <StatsPage />
            </Layout>
          </AuthGuard>
        }
      />
      
      {/* Redirect root to dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      {/* Catch all redirect to dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppRoutes />
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App