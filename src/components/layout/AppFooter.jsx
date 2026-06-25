import { BRAND } from '../../constants/brand'

const AppFooter = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="px-4 sm:px-6 md:px-10 lg:px-12 py-6 pb-28 md:pb-10 text-center">
      <p className="text-xs text-muted/70">
        {BRAND.name} · {BRAND.tagline} · © {year}
      </p>
    </footer>
  )
}

export default AppFooter
