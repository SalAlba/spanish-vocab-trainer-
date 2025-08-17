// src/features/vocabs/pages/VocabsPage.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { VocabList } from '../components/VocabList'
import { VocabFilters } from '../components/VocabFilters'
import { VocabStats } from '../components/VocabStats'
import { vocabsService } from '../../../services/vocabsService'
import { ArrowLeft, Search, Filter, BookOpen } from 'lucide-react'

export function VocabsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [vocabs, setVocabs] = useState([])
  const [filteredVocabs, setFilteredVocabs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({
    cardState: 'all',
    difficulty: 'all',
    wordType: 'all',
    direction: 'all'
  })
  const [showFilters, setShowFilters] = useState(false)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (user) {
      loadVocabs()
    }
  }, [user])

  useEffect(() => {
    applyFilters()
  }, [vocabs, searchTerm, filters])

  const loadVocabs = async () => {
    try {
      setLoading(true)
      const [userVocabs, vocabStats] = await Promise.all([
        vocabsService.getUserVocabulary(user.id),
        vocabsService.getVocabularyStats(user.id)
      ])
      
      setVocabs(userVocabs)
      setStats(vocabStats)
    } catch (error) {
      console.error('Error loading vocabulary:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = vocabs

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(vocab =>
        vocab.vocabulary.spanish_word.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vocab.vocabulary.english_translation.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Card state filter
    if (filters.cardState !== 'all') {
      filtered = filtered.filter(vocab => vocab.card_state === filters.cardState)
    }

    // Difficulty filter
    if (filters.difficulty !== 'all') {
      filtered = filtered.filter(vocab => 
        vocab.vocabulary.difficulty_level === parseInt(filters.difficulty)
      )
    }

    // Word type filter
    if (filters.wordType !== 'all') {
      filtered = filtered.filter(vocab => vocab.vocabulary.word_type === filters.wordType)
    }

    // Direction filter
    if (filters.direction !== 'all') {
      filtered = filtered.filter(vocab => vocab.card_direction === filters.direction)
    }

    setFilteredVocabs(filtered)
  }

  const handleSearch = (term) => {
    setSearchTerm(term)
  }

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters)
  }

  const handleResetCard = async (cardId) => {
    try {
      await vocabsService.resetCard(cardId)
      loadVocabs() // Refresh data
    } catch (error) {
      console.error('Error resetting card:', error)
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft size={20} />
              </button>
              <div className="flex items-center space-x-2">
                <BookOpen className="text-primary-500" size={24} />
                <h1 className="text-xl font-semibold text-gray-900">My Vocabulary</h1>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {filteredVocabs.length} of {vocabs.length} words
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        {stats && (
          <div className="mb-8">
            <VocabStats stats={stats} />
          </div>
        )}

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search vocabulary..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`inline-flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                showFilters
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter size={18} />
              <span>Filters</span>
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <VocabFilters
                filters={filters}
                onFilterChange={handleFilterChange}
                vocabs={vocabs}
              />
            </div>
          )}
        </div>

        {/* Vocabulary List */}
        <div className="bg-white rounded-xl shadow-lg">
          <VocabList
            vocabs={filteredVocabs}
            onResetCard={handleResetCard}
            loading={loading}
          />
        </div>
      </main>
    </div>
  )
}