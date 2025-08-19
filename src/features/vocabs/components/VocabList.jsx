// src/features/vocabs/components/VocabList.jsx
import { useState } from 'react'
import { VocabCard } from './VocabCard'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export function VocabList({ vocabs, onResetCard, loading }) {
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [sortBy, setSortBy] = useState('spanish_word')
  const [sortOrder, setSortOrder] = useState('asc')

  // Sort vocabs
  const sortedVocabs = [...vocabs].sort((a, b) => {
    let aValue, bValue

    switch (sortBy) {
      case 'spanish_word':
        aValue = a.vocabulary.spanish_word.toLowerCase()
        bValue = b.vocabulary.spanish_word.toLowerCase()
        break
      case 'english_translation':
        aValue = a.vocabulary.english_translation.toLowerCase()
        bValue = b.vocabulary.english_translation.toLowerCase()
        break
      case 'card_state':
        aValue = a.card_state
        bValue = b.card_state
        break
      case 'next_review':
        aValue = new Date(a.next_review_date)
        bValue = new Date(b.next_review_date)
        break
      case 'total_reviews':
        aValue = a.total_reviews
        bValue = b.total_reviews
        break
      case 'accuracy':
        aValue = a.total_reviews > 0 ? a.correct_reviews / a.total_reviews : 0
        bValue = b.total_reviews > 0 ? b.correct_reviews / b.total_reviews : 0
        break
      case 'difficulty':
        aValue = a.vocabulary.difficulty_level || 0
        bValue = b.vocabulary.difficulty_level || 0
        break
      default:
        aValue = a.vocabulary.spanish_word.toLowerCase()
        bValue = b.vocabulary.spanish_word.toLowerCase()
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1
    return 0
  })

  // Paginate
  const totalPages = Math.ceil(sortedVocabs.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedVocabs = sortedVocabs.slice(startIndex, startIndex + itemsPerPage)

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortOrder('asc')
    }
    setCurrentPage(1)
  }

  const getSortIcon = (field) => {
    if (sortBy !== field) return '↕️'
    return sortOrder === 'asc' ? '↑' : '↓'
  }

  if (loading) {
    return (
      <div className="p-8 text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mx-auto"></div>
        <p className="text-gray-600 mt-2">Loading vocabulary...</p>
      </div>
    )
  }

  if (vocabs.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="text-6xl mb-4">📚</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No vocabulary found</h3>
        <p className="text-gray-600">Start learning some words to see them here!</p>
      </div>
    )
  }

  return (
    <div className="p-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">
            Show:
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value))
                setCurrentPage(1)
              }}
              className="ml-2 border border-gray-300 rounded px-2 py-1 text-sm"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </label>
        </div>

        <div className="flex items-center space-x-4">
          <label className="text-sm font-medium text-gray-700">
            Sort by:
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="ml-2 border border-gray-300 rounded px-2 py-1 text-sm"
            >
              <option value="spanish_word">Spanish Word</option>
              <option value="english_translation">English Translation</option>
              <option value="card_state">Status</option>
              <option value="next_review">Next Review</option>
              <option value="total_reviews">Reviews</option>
              <option value="accuracy">Accuracy</option>
              <option value="difficulty">Difficulty</option>
            </select>
          </label>
        </div>
      </div>

      {/* Table Header - Hidden on mobile */}
      <div className="hidden lg:block mb-4">
        <div className="grid grid-cols-12 gap-4 px-4 py-2 bg-gray-50 rounded-lg text-sm font-medium text-gray-700">
          <div className="col-span-2 cursor-pointer hover:text-gray-900" onClick={() => handleSort('spanish_word')}>
            Spanish {getSortIcon('spanish_word')}
          </div>
          <div className="col-span-2 cursor-pointer hover:text-gray-900" onClick={() => handleSort('english_translation')}>
            English {getSortIcon('english_translation')}
          </div>
          <div className="col-span-1 cursor-pointer hover:text-gray-900" onClick={() => handleSort('card_state')}>
            Status {getSortIcon('card_state')}
          </div>
          <div className="col-span-2 cursor-pointer hover:text-gray-900" onClick={() => handleSort('next_review')}>
            Next Review {getSortIcon('next_review')}
          </div>
          <div className="col-span-1 cursor-pointer hover:text-gray-900" onClick={() => handleSort('total_reviews')}>
            Reviews {getSortIcon('total_reviews')}
          </div>
          <div className="col-span-1 cursor-pointer hover:text-gray-900" onClick={() => handleSort('accuracy')}>
            Accuracy {getSortIcon('accuracy')}
          </div>
          <div className="col-span-2">Progress</div>
          <div className="col-span-1">Actions</div>
        </div>
      </div>

      {/* Vocabulary Cards */}
      <div className="space-y-2">
        {paginatedVocabs.map((vocab) => (
          <VocabCard
            key={`${vocab.id}-${vocab.card_direction}`}
            vocab={vocab}
            onResetCard={onResetCard}
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
          <div className="text-sm text-gray-700">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, sortedVocabs.length)} of {sortedVocabs.length} words
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <ChevronLeft size={16} />
            </button>
            
            <div className="flex space-x-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNumber
                if (totalPages <= 5) {
                  pageNumber = i + 1
                } else if (currentPage <= 3) {
                  pageNumber = i + 1
                } else if (currentPage >= totalPages - 2) {
                  pageNumber = totalPages - 4 + i
                } else {
                  pageNumber = currentPage - 2 + i
                }
                
                return (
                  <button
                    key={pageNumber}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`px-3 py-1 rounded-md text-sm ${
                      currentPage === pageNumber
                        ? 'bg-primary-500 text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {pageNumber}
                  </button>
                )
              })}
            </div>
            
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-md border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}