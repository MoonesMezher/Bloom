const PageContainer = ({ children, className = '', narrow = false }) => (
  <div
    className={`min-h-screen bg-background text-foreground w-full ${
      narrow ? 'max-w-2xl' : 'max-w-6xl'
    } mx-auto px-4 sm:px-6 md:px-10 lg:px-12 pt-6 md:pt-8 pb-24 md:pb-8 ${className}`}
  >
    {children}
  </div>
)

export default PageContainer
