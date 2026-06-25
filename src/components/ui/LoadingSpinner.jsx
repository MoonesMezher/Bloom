const sizeMap = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-[3px]',
  lg: 'w-12 h-12 border-[3px]',
}

export const LoadingSpinner = ({ size = 'md', className = '' }) => (
  <div
    role="status"
    aria-label="Loading"
    className={`${sizeMap[size]} rounded-full border-primary/20 border-t-primary border-r-secondary animate-spin shrink-0 ${className}`}
  />
)

export default LoadingSpinner
