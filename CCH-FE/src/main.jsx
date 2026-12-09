import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tailwind.css'
import App from './app/App.jsx'
import { AuthProvider } from './features/auth/AuthProvider.jsx'
import { ThemeProvider } from './shared/theme/ThemeProvider.jsx'
import { FeatureFlagsProvider } from './shared/settings/featureFlags.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <FeatureFlagsProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </FeatureFlagsProvider>
    </ThemeProvider>
  </StrictMode>,
)