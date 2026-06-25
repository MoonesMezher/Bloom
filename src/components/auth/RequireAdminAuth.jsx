import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import PageLoader from '../ui/PageLoader'

const RequireAdminAuth = ({ children }) => {
  const { adminLoggedIn, authReady } = useAuth()

  if (!authReady) {
    return <PageLoader message="Loading admin…" showLogo={false} />
  }

  if (!adminLoggedIn) {
    return <Navigate to="/admin" replace />
  }

  return children
}

export default RequireAdminAuth
