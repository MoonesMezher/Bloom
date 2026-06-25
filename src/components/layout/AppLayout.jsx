import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from './Sidebar'
import BottomNav from './BottomNav'
import AppFooter from './AppFooter'
import ShaderBackground from '../ui/ShaderBackground'
import FlowerField from '../ui/FlowerField'
import Fab from '../ui/Fab'
import PageLoader from '../ui/PageLoader'
import { useAppData } from '../../context/AppDataContext'

const AppLayout = () => {
  const location = useLocation()
  const isChat = location.pathname === '/chat'
  const { dataLoading } = useAppData()

  return (
    <div className="min-h-screen relative bg-background">
      <ShaderBackground />
      <FlowerField />
      <Sidebar />
      <main id="app-main" className={`md:ml-64 relative z-10 bg-background flex flex-col ${isChat ? 'h-dvh max-h-dvh overflow-hidden' : 'min-h-screen'}`}>
        {dataLoading && (
          <PageLoader variant="overlay" message="Loading your Bloom Space…" />
        )}
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="flex-1"
        >
          <Outlet />
        </motion.div>
        {!isChat && <AppFooter />}
      </main>
      <BottomNav />
      {!isChat && <Fab />}
    </div>
  )
}

export default AppLayout
