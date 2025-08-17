// src/features/dashboard/components/StatsCard.jsx
export function StatsCard({ title, value, target, icon, color = 'primary', subtitle }) {
  const colorClasses = {
    primary: 'bg-primary-50 border-primary-200',
    success: 'bg-success-50 border-success-200',
    warning: 'bg-warning-50 border-warning-200',
    error: 'bg-error-50 border-error-200',
    purple: 'bg-purple-50 border-purple-200'
  }

  const progressPercentage = target ? Math.min((value / target) * 100, 100) : 0

  return (
    <div className={`p-6 rounded-xl border ${colorClasses[color] || colorClasses.primary} bg-white shadow-sm`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-3">
          {icon}
          <h3 className="text-sm font-medium text-gray-700">{title}</h3>
        </div>
      </div>
      
      <div className="mb-2">
        <div className="text-2xl font-bold text-gray-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
          {target && (
            <span className="text-sm font-normal text-gray-500 ml-1">
              / {target}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-sm text-gray-600">{subtitle}</p>
        )}
      </div>

      {target && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Progress</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                color === 'success' ? 'bg-success-500' :
                color === 'warning' ? 'bg-warning-500' :
                color === 'error' ? 'bg-error-500' :
                'bg-primary-500'
              }`}
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}