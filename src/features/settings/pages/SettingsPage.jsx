// src/features/settings/pages/SettingsPage.jsx
import { useState, useEffect } from 'react'
import { useAuth } from '../../../context/AuthContext'
import { userSettingsService } from '../../../services/userSettingsService'
import { StudyPreferences } from '../components/StudyPreferences'
import { SRSSettings } from '../components/SRSSettings'

export function SettingsPage() {
  const { user } = useAuth()
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    loadSettings()
  }, [user])

  const loadSettings = async () => {
    if (!user) return

    try {
      setLoading(true)
      const userSettings = await userSettingsService.getOrCreateUserSettings(user.id)
      setSettings(userSettings)
    } catch (error) {
      console.error('Error loading settings:', error)
      setMessage('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveStudyPreferences = async (data) => {
    try {
      setSaving(true)
      setMessage('')
      
      const updatedSettings = await userSettingsService.updateUserSettings(user.id, data)
      setSettings(updatedSettings)
      setMessage('Study preferences saved successfully!')
      
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error saving study preferences:', error)
      setMessage('Failed to save study preferences')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveSRSSettings = async (data) => {
    try {
      setSaving(true)
      setMessage('')
      
      const updatedSettings = await userSettingsService.updateUserSettings(user.id, data)
      setSettings(updatedSettings)
      setMessage('SRS settings saved successfully!')
      
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      console.error('Error saving SRS settings:', error)
      setMessage('Failed to save SRS settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-600">
            Customize your learning experience and spaced repetition algorithm
          </p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-md ${
            message.includes('successfully') 
              ? 'bg-success-50 border border-success-200 text-success-700'
              : 'bg-error-50 border border-error-200 text-error-700'
          }`}>
            {message}
          </div>
        )}

        <div className="space-y-8">
          <StudyPreferences
            settings={settings}
            onSave={handleSaveStudyPreferences}
            loading={saving}
          />

          <SRSSettings
            settings={settings}
            onSave={handleSaveSRSSettings}
            loading={saving}
          />

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Account</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="mt-1 text-sm text-gray-900">{user?.email}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Account Created</label>
                <p className="mt-1 text-sm text-gray-900">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}