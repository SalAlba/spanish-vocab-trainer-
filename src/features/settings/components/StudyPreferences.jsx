// src/features/settings/components/StudyPreferences.jsx
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object({
  daily_new_cards: yup
    .number()
    .min(1, 'Must be at least 1')
    .max(50, 'Cannot exceed 50')
    .required('Required'),
  daily_review_limit: yup
    .number()
    .min(10, 'Must be at least 10')
    .max(500, 'Cannot exceed 500')
    .required('Required'),
  show_both_directions: yup.boolean(),
  randomize_card_order: yup.boolean(),
  timezone: yup.string().required('Required'),
})

export function StudyPreferences({ settings, onSave, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: settings || {
      daily_new_cards: 10,
      daily_review_limit: 100,
      show_both_directions: true,
      randomize_card_order: true,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  })

  const timezones = [
    'UTC',
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Europe/Madrid',
    'Europe/Warsaw',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Australia/Sydney'
  ]

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Study Preferences</h3>
      
      <form onSubmit={handleSubmit(onSave)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="daily_new_cards" className="block text-sm font-medium text-gray-700 mb-2">
              Daily New Cards
            </label>
            <input
              {...register('daily_new_cards', { valueAsNumber: true })}
              type="number"
              id="daily_new_cards"
              min="1"
              max="50"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
            {errors.daily_new_cards && (
              <p className="mt-1 text-sm text-error-500">{errors.daily_new_cards.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Number of new vocabulary cards to learn each day
            </p>
          </div>

          <div>
            <label htmlFor="daily_review_limit" className="block text-sm font-medium text-gray-700 mb-2">
              Daily Review Limit
            </label>
            <input
              {...register('daily_review_limit', { valueAsNumber: true })}
              type="number"
              id="daily_review_limit"
              min="10"
              max="500"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
            {errors.daily_review_limit && (
              <p className="mt-1 text-sm text-error-500">{errors.daily_review_limit.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Maximum number of cards to review each day
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="timezone" className="block text-sm font-medium text-gray-700 mb-2">
            Timezone
          </label>
          <select
            {...register('timezone')}
            id="timezone"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
          >
            {timezones.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
          {errors.timezone && (
            <p className="mt-1 text-sm text-error-500">{errors.timezone.message}</p>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center">
            <input
              {...register('show_both_directions')}
              type="checkbox"
              id="show_both_directions"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="show_both_directions" className="ml-2 block text-sm text-gray-900">
              Show both Spanish→English and English→Spanish cards
            </label>
          </div>

          <div className="flex items-center">
            <input
              {...register('randomize_card_order')}
              type="checkbox"
              id="randomize_card_order"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <label htmlFor="randomize_card_order" className="ml-2 block text-sm text-gray-900">
              Randomize card order during study sessions
            </label>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={!isDirty || loading}
            className="bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white-xxxxx font-medium py-2 px-4 rounded-md transition-colors duration-200"
          >
            {loading ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>
    </div>
  )
}