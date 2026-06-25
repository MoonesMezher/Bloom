import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import PageLoader from '../ui/PageLoader'

const RequirePartnerAuth = ({ children }) => {
  const { isPartnerAuthenticated, authReady } = useAuth()
  const location = useLocation()

  if (!authReady) {
    return <PageLoader message="Loading your Bloom Space…" />
  }

  if (!isPartnerAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return children
}

export default RequirePartnerAuth
