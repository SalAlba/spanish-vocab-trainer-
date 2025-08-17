#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Project structure definition
const structure = {
    'public': {
        'favicon.ico': ''
    },
    'index.html': '',
    'src': {
        'assets': {
            'images': {}
        },
        'components': {
            'ui': {
                'Button.jsx': '',
                'Card.jsx': '',
                'Input.jsx': '',
                'Modal.jsx': '',
                'ProgressBar.jsx': ''
            },
            'layout': {
                'Header.jsx': '',
                'Navigation.jsx': '',
                'Layout.jsx': ''
            },
            'common': {
                'LoadingSpinner.jsx': '',
                'ErrorBoundary.jsx': ''
            }
        },
        'constants': {
            'routes.js': '',
            'srs.js': '',
            'cardStates.js': ''
        },
        'context': {
            'AuthContext.jsx': '',
            'VocabularyContext.jsx': '',
            'StudySessionContext.jsx': '',
            'UserStatsContext.jsx': ''
        },
        'features': {
            'auth': {
                'components': {
                    'LoginForm.jsx': '',
                    'SignupForm.jsx': '',
                    'AuthGuard.jsx': ''
                },
                'hooks': {
                    'useAuth.js': ''
                },
                'pages': {
                    'LoginPage.jsx': '',
                    'SignupPage.jsx': ''
                }
            },
            'dashboard': {
                'components': {
                    'StatsCard.jsx': '',
                    'ProgressOverview.jsx': '',
                    'StudyStreakCard.jsx': ''
                },
                'pages': {
                    'DashboardPage.jsx': ''
                }
            },
            'flashcards': {
                'components': {
                    'Flashcard.jsx': '',
                    'RatingButtons.jsx': '',
                    'StudySession.jsx': ''
                },
                'hooks': {
                    'useFlashcards.js': '',
                    'useSRSAlgorithm.js': ''
                },
                'pages': {
                    'LearnPage.jsx': '',
                    'ReviewPage.jsx': ''
                }
            },
            'settings': {
                'components': {
                    'StudyPreferences.jsx': '',
                    'SRSSettings.jsx': ''
                },
                'pages': {
                    'SettingsPage.jsx': ''
                }
            },
            'stats': {
                'components': {
                    'ProgressChart.jsx': '',
                    'DetailedStats.jsx': ''
                },
                'pages': {
                    'StatsPage.jsx': ''
                }
            }
        },
        'hooks': {
            'useLocalStorage.js': '',
            'useTimer.js': '',
            'useStudySession.js': ''
        },
        'lib': {
            'supabase.js': '',
            'utils.js': '',
            'srsAlgorithm.js': ''
        },
        'services': {
            'authService.js': '',
            'vocabularyService.js': '',
            'userCardsService.js': '',
            'reviewsService.js': '',
            'userStatsService.js': '',
            'userSettingsService.js': '',
            'studySessionsService.js': ''
        },
        'scss': {
            'components': {
                '_buttons.scss': '',
                '_cards.scss': '',
                '_flashcards.scss': ''
            },
            'base': {
                '_reset.scss': '',
                '_typography.scss': '',
                '_animations.scss': ''
            },
            'style.scss': ''
        },
        'App.jsx': '',
        'main.jsx': '',
        'index.css': '@import "tailwindcss";'
    },
    'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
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
}`,
    'vite.config.js': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})`,
    'README.md': '# Spanish Vocabulary Trainer'
};

function createStructure(structure, basePath = '.') {
    Object.entries(structure).forEach(([name, content]) => {
        const fullPath = path.join(basePath, name);

        if (typeof content === 'object' && content !== null && !Array.isArray(content)) {
            // It's a directory
            if (!fs.existsSync(fullPath)) {
                fs.mkdirSync(fullPath, { recursive: true });
                console.log(`📁 Created directory: ${fullPath}`);
            } else {
                console.log(`📁 Directory exists: ${fullPath}`);
            }
            createStructure(content, fullPath);
        } else {
            // It's a file
            if (!fs.existsSync(fullPath)) {
                fs.writeFileSync(fullPath, content || '');
                console.log(`📄 Created file: ${fullPath}`);
            } else {
                console.log(`📄 File exists: ${fullPath}`);
            }
        }
    });
}

function main() {
    console.log('🚀 Creating Spanish Vocabulary Trainer project structure...\n');

    try {
        createStructure(structure);
        console.log('\n✅ Project structure created successfully!');
        console.log('\n📋 Next steps:');
        console.log('1. npm install');
        console.log('2. npm run dev');
    } catch (error) {
        console.error('❌ Error creating project structure:', error.message);
        process.exit(1);
    }
}

main();