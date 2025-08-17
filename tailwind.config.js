/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    500: '#3B82F6',
                    600: '#2563EB',
                    700: '#1D4ED8',
                },
                success: {
                    500: '#10B981',
                    600: '#059669',
                },
                warning: {
                    500: '#F59E0B',
                    600: '#D97706',
                },
                error: {
                    500: '#EF4444',
                    600: '#DC2626',
                }
            },
            animation: {
                'flip': 'flip 0.6s ease-in-out',
                'slide-in': 'slideIn 0.3s ease-out',
                'success-pulse': 'success-pulse 0.5s ease-in-out',
            },
            keyframes: {
                flip: {
                    '0%': { transform: 'rotateY(0deg)' },
                    '100%': { transform: 'rotateY(180deg)' }
                },
                slideIn: {
                    'from': { opacity: '0', transform: 'translateY(20px)' },
                    'to': { opacity: '1', transform: 'translateY(0)' }
                },
                'success-pulse': {
                    '0%, 100%': { backgroundColor: 'rgb(16, 185, 129)', transform: 'scale(1)' },
                    '50%': { backgroundColor: 'rgb(5, 150, 105)', transform: 'scale(1.05)' }
                }
            }
        },
    },
    plugins: [],
}