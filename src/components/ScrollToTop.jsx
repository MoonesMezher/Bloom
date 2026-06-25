import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const ScrollToTop = () => {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0

    const main = document.getElementById('app-main')
    if (main) main.scrollTop = 0
  }, [pathname])

  return null
}

export default ScrollToTop
