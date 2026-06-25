import { Link } from 'react-router-dom'
import { Home, ArrowLeft } from 'lucide-react'
import { BRAND } from '../constants/brand'

const NotFoundPage = () => (
  <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-6 text-center">
    <img src={BRAND.logo} alt={BRAND.name} className="h-16 w-auto mb-6 rounded-xl object-contain" />
    <p className="text-8xl font-display gradient-text mb-2">404</p>
    <h1 className="font-display text-2xl md:text-3xl mb-3">This petal drifted away</h1>
    <p className="text-muted text-sm max-w-md mb-8 leading-relaxed">
      The page you&apos;re looking for doesn&apos;t exist in {BRAND.name}. It may have been moved or deleted.
    </p>
    <div className="flex flex-col sm:flex-row gap-3">
      <Link
        to="/dashboard"
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl gradient-romance text-white text-sm font-semibold"
      >
        <Home size={18} />
        Back to Home
      </Link>
      <button
        type="button"
        onClick={() => window.history.back()}
        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-outline-variant text-sm font-medium text-muted hover:bg-surface-container-low"
      >
        <ArrowLeft size={18} />
        Go back
      </button>
    </div>
  </div>
)

export default NotFoundPage
