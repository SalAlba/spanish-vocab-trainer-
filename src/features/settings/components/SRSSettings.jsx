// src/features/settings/components/SRSSettings.jsx
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object({
  target_retention: yup
    .number()
    .min(0.7, 'Must be at least 70%')
    .max(0.99, 'Cannot exceed 99%')
    .required('Required'),
  graduating_interval_days: yup
    .number()
    .min(1, 'Must be at least 1 day')
    .max(30, 'Cannot exceed 30 days')
    .required('Required'),
  easy_interval_days: yup
    .number()
    .min(1, 'Must be at least 1 day')
    .max(30, 'Cannot exceed 30 days')
    .required('Required'),
  maximum_interval_days: yup
    .number()
    .min(30, 'Must be at least 30 days')
    .max(3650, 'Cannot exceed 10 years')
    .required('Required'),
})

export function SRSSettings({ settings, onSave, loading }) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: settings || {
      target_retention: 0.9,
      learning_steps_minutes: [1, 10, 1440],
      graduating_interval_days: 1,
      easy_interval_days: 4,
      maximum_interval_days: 365
    }
  })

  const targetRetention = watch('target_retention')

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Spaced Repetition Settings</h3>
      
      <form onSubmit={handleSubmit(onSave)} className="space-y-6">
        <div>
          <label htmlFor="target_retention" className="block text-sm font-medium text-gray-700 mb-2">
            Target Retention Rate: {Math.round(targetRetention * 100)}%
          </label>
          <input
            {...register('target_retention', { valueAsNumber: true })}
            type="range"
            id="target_retention"
            min="0.7"
            max="0.99"
            step="0.01"
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>70%</span>
            <span>99%</span>
          </div>
          {errors.target_retention && (
            <p className="mt-1 text-sm text-error-500">{errors.target_retention.message}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Higher retention means cards appear more frequently but you remember them better
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="graduating_interval_days" className="block text-sm font-medium text-gray-700 mb-2">
              Graduating Interval (days)
            </label>
            <input
              {...register('graduating_interval_days', { valueAsNumber: true })}
              type="number"
              id="graduating_interval_days"
              min="1"
              max="30"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
            {errors.graduating_interval_days && (
              <p className="mt-1 text-sm text-error-500">{errors.graduating_interval_days.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Interval when a card graduates from learning
            </p>
          </div>

          <div>
            <label htmlFor="easy_interval_days" className="block text-sm font-medium text-gray-700 mb-2">
              Easy Interval (days)
            </label>
            <input
              {...register('easy_interval_days', { valueAsNumber: true })}
              type="number"
              id="easy_interval_days"
              min="1"
              max="30"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
            {errors.easy_interval_days && (
              <p className="mt-1 text-sm text-error-500">{errors.easy_interval_days.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Interval when you answer "Easy" on a new card
            </p>
          </div>

          <div>
            <label htmlFor="maximum_interval_days" className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Interval (days)
            </label>
            <input
              {...register('maximum_interval_days', { valueAsNumber: true })}
              type="number"
              id="maximum_interval_days"
              min="30"
              max="3650"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
            {errors.maximum_interval_days && (
              <p className="mt-1 text-sm text-error-500">{errors.maximum_interval_days.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Maximum time between reviews
            </p>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Learning Steps</h4>
          <p className="text-sm text-blue-700 mb-2">
            When you start learning a new card, it will be shown again after:
          </p>
          <ul className="text-sm text-blue-700 space-y-1">
            <li>• 1 minute (if you get it wrong)</li>
            <li>• 10 minutes (if you get it right the first time)</li>
            <li>• 1 day (final learning step before graduation)</li>
          </ul>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={!isDirty || loading}
            className="bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white-xxxxx font-medium py-2 px-4 rounded-md transition-colors duration-200"
          >
            {loading ? 'Saving...' : 'Save SRS Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}