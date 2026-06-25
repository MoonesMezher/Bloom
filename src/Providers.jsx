import { ThemeProvider } from './context/ThemeContext'
import { UIProvider } from './context/UIContext'
import { AuthProvider } from './context/AuthContext'
import { AppDataProvider } from './context/AppDataContext'
import { SoundProvider } from './context/SoundContext'
import ErrorBoundary from './components/ErrorBoundary'

const Providers = ({ children }) => (
  <ErrorBoundary>
    <ThemeProvider>
      <UIProvider>
        <AuthProvider>
          <AppDataProvider>
            <SoundProvider>{children}</SoundProvider>
          </AppDataProvider>
        </AuthProvider>
      </UIProvider>
    </ThemeProvider>
  </ErrorBoundary>
)

export default Providers
