import { BRAND } from '../../constants/brand'
import { FloatingFlower } from './FloatingFlower'
import LoadingSpinner from './LoadingSpinner'

const wrapperClass = {
  overlay:
    'absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/70 backdrop-blur-sm',
  fullPage: 'min-h-screen flex flex-col items-center justify-center bg-background px-5',
  inline: 'min-h-[40vh] flex flex-col items-center justify-center px-5',
}

const PageLoader = ({
  message = 'Loading your space…',
  variant = 'inline',
  showLogo = true,
  showFlower = true,
}) => (
  <div className={wrapperClass[variant] || wrapperClass.inline}>
    {showFlower && (
      <FloatingFlower
        className="mb-4 opacity-90 animate-[float_5s_ease-in-out_infinite]"
        size={variant === 'overlay' || variant === 'fullPage' ? 56 : 44}
      />
    )}
    {showLogo && (variant === 'overlay' || variant === 'fullPage') && (
      <img
        src={BRAND.logo}
        alt={BRAND.name}
        className="h-16 w-auto mb-4 rounded-xl object-contain shadow-lg shadow-primary/10"
      />
    )}
    <LoadingSpinner size={variant === 'inline' ? 'md' : 'lg'} className="mb-4" />
    <p className="text-sm text-muted text-center max-w-xs">{message}</p>
  </div>
)

export default PageLoader
