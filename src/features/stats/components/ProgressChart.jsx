// src/features/stats/components/ProgressChart.jsx
import { useState } from 'react'
import { formatDate } from '../../../lib/utils'

export function ProgressChart({ data, title = "Study Progress" }) {
  const [selectedMetric, setSelectedMetric] = useState('cards_studied')

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
        <div className="text-center text-gray-500 py-8">
          No data available
        </div>
      </div>
    )
  }

  const metrics = [
    { key: 'cards_studied', label: 'Cards Studied', color: 'primary' },
    { key: 'new_cards', label: 'New Cards', color: 'success' },
    { key: 'reviews', label: 'Reviews', color: 'warning' },
    { key: 'study_time_minutes', label: 'Study Time (min)', color: 'purple' }
  ]

  const maxValue = Math.max(...data.map(d => d[selectedMetric] || 0))
  const chartHeight = 200

  const getBarColor = (metric) => {
    const colors = {
      primary: 'bg-primary-500',
      success: 'bg-success-500',
      warning: 'bg-warning-500',
      purple: 'bg-purple-500'
    }
    const selectedColor = metrics.find(m => m.key === metric)?.color || 'primary'
    return colors[selectedColor]
  }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <select
          value={selectedMetric}
          onChange={(e) => setSelectedMetric(e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          {metrics.map(metric => (
            <option key={metric.key} value={metric.key}>
              {metric.label}
            </option>
          ))}
        </select>
      </div>

      {/* Chart */}
      <div className="relative mb-4">
        <div className="flex items-end justify-between space-x-1" style={{ height: chartHeight }}>
          {data.map((day, index) => {
            const value = day[selectedMetric] || 0
            const height = maxValue > 0 ? (value / maxValue) * (chartHeight - 20) : 0
            
            return (
              <div key={day.date} className="flex flex-col items-center flex-1">
                <div className="relative group">
                  <div
                    className={`w-full min-w-[8px] ${getBarColor(selectedMetric)} rounded-t transition-all duration-200 hover:opacity-80`}
                    style={{ height: Math.max(height, value > 0 ? 4 : 0) }}
                  />
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                    <div className="bg-gray-900 text-white-xxxxx text-xs rounded px-2 py-1 whitespace-nowrap">
                      <div>{formatDate(day.date, { month: 'short', day: 'numeric' })}</div>
                      <div className="font-semibold">{value} {metrics.find(m => m.key === selectedMetric)?.label}</div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-500 -ml-8">
          <span>{maxValue}</span>
          <span>{Math.round(maxValue / 2)}</span>
          <span>0</span>
        </div>
      </div>

      {/* X-axis labels */}
      <div className="flex justify-between text-xs text-gray-500">
        <span>{formatDate(data[0]?.date, { month: 'short', day: 'numeric' })}</span>
        <span>{formatDate(data[Math.floor(data.length / 2)]?.date, { month: 'short', day: 'numeric' })}</span>
        <span>{formatDate(data[data.length - 1]?.date, { month: 'short', day: 'numeric' })}</span>
      </div>

      {/* Summary stats */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {metrics.map(metric => {
            const total = data.reduce((sum, day) => sum + (day[metric.key] || 0), 0)
            const avg = data.length > 0 ? Math.round(total / data.length) : 0
            
            return (
              <div key={metric.key} className="text-center">
                <div className="text-lg font-semibold text-gray-900">{total}</div>
                <div className="text-xs text-gray-500">{metric.label} (Total)</div>
                <div className="text-xs text-gray-400">Avg: {avg}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}