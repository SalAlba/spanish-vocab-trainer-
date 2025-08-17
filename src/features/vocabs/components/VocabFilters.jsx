// src/features/vocabs/components/VocabFilters.jsx
import { X } from 'lucide-react'

export function VocabFilters({ filters, onFilterChange, vocabs }) {
  const updateFilter = (key, value) => {
    onFilterChange({
      ...filters,
      [key]: value
    })
  }

  const clearFilters = () => {
    onFilterChange({
      cardState: 'all',
      difficulty: 'all',
      wordType: 'all',
      direction: 'all'
    })
  }

  // Get unique values for filters
  const cardStates = [...new Set(vocabs.map(v => v.card_state))].sort()
  const difficulties = [...new Set(vocabs.map(v => v.vocabulary.difficulty_level))].filter(Boolean).sort()
  const wordTypes = [...new Set(vocabs.map(v => v.vocabulary.word_type))].filter(Boolean).sort()
  const directions = [...new Set(vocabs.map(v => v.card_direction))].sort()

  const hasActiveFilters = Object.values(filters).some(value => value !== 'all')

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">Filter Vocabulary</h3>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center space-x-1"
          >
            <X size={14} />
            <span>Clear all</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card State Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            value={filters.cardState}
            onChange={(e) => updateFilter('cardState', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All Statuses</option>
            {cardStates.map(state => (
              <option key={state} value={state}>
                {state.charAt(0).toUpperCase() + state.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulty
          </label>
          <select
            value={filters.difficulty}
            onChange={(e) => updateFilter('difficulty', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All Levels</option>
            {difficulties.map(level => (
              <option key={level} value={level}>
                Level {level}
              </option>
            ))}
          </select>
        </div>

        {/* Word Type Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Word Type
          </label>
          <select
            value={filters.wordType}
            onChange={(e) => updateFilter('wordType', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">All Types</option>
            {wordTypes.map(type => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Direction Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Direction
          </label>
          <select
            value={filters.direction}
            onChange={(e) => updateFilter('direction', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="all">Both Directions</option>
            {directions.map(direction => (
              <option key={direction} value={direction}>
                {direction === 'es_to_en' ? 'Spanish → English' : 'English → Spanish'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2 pt-2">
          {Object.entries(filters).map(([key, value]) => {
            if (value === 'all') return null
            
            let displayValue = value
            if (key === 'direction') {
              displayValue = value === 'es_to_en' ? 'Spanish → English' : 'English → Spanish'
            } else if (key === 'difficulty') {
              displayValue = `Level ${value}`
            } else if (key === 'cardState') {
              displayValue = value.charAt(0).toUpperCase() + value.slice(1)
            } else if (key === 'wordType') {
              displayValue = value.charAt(0).toUpperCase() + value.slice(1)
            }
            
            return (
              <span
                key={key}
                className="inline-flex items-center space-x-1 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium"
              >
                <span>{displayValue}</span>
                <button
                  onClick={() => updateFilter(key, 'all')}
                  className="hover:text-primary-900"
                >
                  <X size={12} />
                </button>
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}