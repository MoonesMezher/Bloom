import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import AppLayout from './components/layout/AppLayout'
import RequirePartnerAuth from './components/auth/RequirePartnerAuth'
import RequireAdminAuth from './components/auth/RequireAdminAuth'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminLayout from './components/admin/AdminLayout'
import AdminSpacesPage from './pages/admin/AdminSpacesPage'
import AdminStatsPage from './pages/admin/AdminStatsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
import CreateSpacePage from './pages/admin/CreateSpacePage'
import DashboardPage from './pages/DashboardPage'
import MomentsPage from './pages/MomentsPage'
import MomentDetailPage from './pages/MomentDetailPage'
import AddMomentPage from './pages/AddMomentPage'
import TasksPage from './pages/TasksPage'
import TaskDetailPage from './pages/TaskDetailPage'
import AddTaskPage from './pages/AddTaskPage'
import NotesPage from './pages/NotesPage'
import NoteDetailPage from './pages/NoteDetailPage'
import AddNotePage from './pages/AddNotePage'
import GalleryPage from './pages/GalleryPage'
import GalleryDetailPage from './pages/GalleryDetailPage'
import ChatPage from './pages/ChatPage'
import SettingsPage from './pages/SettingsPage'
import AccountPage from './pages/AccountPage'
import NotFoundPage from './pages/NotFoundPage'
import NotificationsPage from './pages/NotificationsPage'
import SearchPage from './pages/SearchPage'
import OurStoryPage from './pages/OurStoryPage'
import PrivacyPage from './pages/PrivacyPage'
import SupportPage from './pages/SupportPage'

const App = () => (
  <BrowserRouter>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminLoginPage />} />
      <Route
        element={
          <RequireAdminAuth>
            <AdminLayout />
          </RequireAdminAuth>
        }
      >
        <Route path="/admin/spaces" element={<AdminSpacesPage />} />
        <Route path="/admin/spaces/new" element={<CreateSpacePage />} />
        <Route path="/admin/stats" element={<AdminStatsPage />} />
        <Route path="/admin/settings" element={<AdminSettingsPage />} />
      </Route>
      <Route
        element={
          <RequirePartnerAuth>
            <AppLayout />
          </RequirePartnerAuth>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/our-story" element={<OurStoryPage />} />
        <Route path="/moments" element={<MomentsPage />} />
        <Route path="/moments/new" element={<AddMomentPage />} />
        <Route path="/moments/:id" element={<MomentDetailPage />} />
        <Route path="/tasks" element={<TasksPage />} />
        <Route path="/tasks/new" element={<AddTaskPage />} />
        <Route path="/tasks/:id" element={<TaskDetailPage />} />
        <Route path="/notes" element={<NotesPage />} />
        <Route path="/notes/new" element={<AddNotePage />} />
        <Route path="/notes/:id" element={<NoteDetailPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/gallery/:id" element={<GalleryDetailPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/settings/account" element={<AccountPage />} />
      </Route>
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/support" element={<SupportPage />} />
      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </BrowserRouter>
)

export default App
