// src/constants/routes.js

export const ROUTES = {
    // Public routes
    HOME: '/',
    LOGIN: '/login',
    SIGNUP: '/signup',
    RESET_PASSWORD: '/reset-password',

    // Protected routes
    DASHBOARD: '/dashboard',
    LEARN: '/learn',
    REVIEW: '/review',
    SETTINGS: '/settings',
    STATS: '/stats',

    // API routes (if needed for client-side routing)
    API: {
        AUTH: '/api/auth',
        VOCABULARY: '/api/vocabulary',
        USER_CARDS: '/api/user-cards',
        REVIEWS: '/api/reviews',
        STATS: '/api/stats'
    }
}

// Navigation items for the main menu
export const NAVIGATION_ITEMS = [
    {
        name: 'Dashboard',
        path: ROUTES.DASHBOARD,
        icon: 'Home'
    },
    {
        name: 'Learn New',
        path: ROUTES.LEARN,
        icon: 'BookOpen'
    },
    {
        name: 'Review',
        path: ROUTES.REVIEW,
        icon: 'RefreshCw'
    },
    {
        name: 'Statistics',
        path: ROUTES.STATS,
        icon: 'BarChart3'
    },
    {
        name: 'Settings',
        path: ROUTES.SETTINGS,
        icon: 'Settings'
    }
]