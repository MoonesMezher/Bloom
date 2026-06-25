import { Link } from 'react-router-dom'
import { CheckSquare, Heart, ArrowRight } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { StaggerList, StaggerItem } from '../components/ui/PageTransition'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import PageContainer from '../components/ui/PageContainer'
import AppHeader from '../components/layout/AppHeader'
import FlowerScore from '../components/ui/FlowerScore'
import { BRAND } from '../constants/brand'

const DashboardPage = () => {
  const { data, partnerDisplayName } = useAppData()

  const dashboardTasks = [
    ...(data.tasks?.todo || []).slice(0, 2).map((t) => ({ ...t, done: false })),
    ...(data.tasks?.done || []).slice(0, 1).map((t) => ({ ...t, done: true })),
  ].slice(0, 3)

  const recentMoments = (data.moments || []).slice(0, 3).map((m) => ({
    id: m.id,
    title: m.title || m.text?.slice(0, 40) || 'Moment',
    time: m.date,
    likes: m.liked ? 1 : 0,
    image: m.image,
  }))
  const greeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 17) return 'Good afternoon'
    return 'Good evening'
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const remaining = dashboardTasks.filter((t) => !t.done).length

  return (
    <PageContainer>
      <AppHeader showBrand />

      <div className="space-y-10">
        <FlowerScore />
        <StaggerList>
          <StaggerItem>
            <section className="relative">
              <FloatingFlower className="absolute -right-8 top-0 opacity-20 pointer-events-none hidden lg:block" size={96} />
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground">
                {greeting()},<br />
                <span className="text-primary italic">{data.profile.yourName} & {partnerDisplayName}</span>
              </h1>
              <p className="text-lg text-muted mt-4 max-w-2xl">
                Today is {today}. The sun is out, and it&apos;s a beautiful day to create something new together.
              </p>
            </section>
          </StaggerItem>
        </StaggerList>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <section className="lg:col-span-5 glass-card rounded-2xl p-8 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <CheckSquare size={20} />
                </div>
                <h3 className="font-display text-2xl">Today&apos;s Focus</h3>
              </div>
              <span className="text-xs text-primary uppercase font-bold">{remaining} Remaining</span>
            </div>

            <StaggerList className="space-y-4">
              {dashboardTasks.map((task) => (
                <StaggerItem key={task.id}>
                  <div
                    className={`flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/10 group cursor-pointer hover:bg-surface-container transition-colors ${
                      task.done ? 'opacity-60' : ''
                    }`}
                  >
                    <div
                      className={`mt-1 w-6 h-6 rounded border-2 flex items-center justify-center ${
                        task.done ? 'bg-secondary border-secondary' : 'border-primary'
                      }`}
                    >
                      {task.done && <span className="text-white text-xs">✓</span>}
                    </div>
                    <div>
                      <p className={`font-medium ${task.done ? 'line-through' : ''}`}>{task.title}</p>
                      <p className="text-xs text-muted">{task.subtitle}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerList>

            <Link
              to="/tasks"
              className="mt-auto pt-8 flex items-center justify-center gap-2 text-primary text-sm uppercase tracking-widest hover:gap-4 transition-all"
            >
              <span>View All Tasks</span>
              <ArrowRight size={16} />
            </Link>
          </section>

          <section className="lg:col-span-7 space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                  <Heart size={20} />
                </div>
                <h3 className="font-display text-2xl">Our Timeline</h3>
              </div>
            </div>

            <StaggerList className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentMoments.map((moment) => (
                <StaggerItem key={moment.id}>
                  <Link to="/moments" className="group cursor-pointer block">
                    <div className="relative aspect-[4/5] rounded-2xl overflow-hidden glass-card mb-3 card-hover">
                      <img src={moment.image} alt="" className="w-full h-full object-cover" />
                      <div className="absolute bottom-3 right-3 bg-white/80 dark:bg-surface/80 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-1 shadow-sm">
                        <Heart size={14} className="text-primary" fill="currentColor" />
                        <span className="text-[10px] font-bold">{moment.likes}</span>
                      </div>
                    </div>
                    <p className="text-sm font-medium truncate">{moment.title}</p>
                    <p className="text-[10px] text-muted uppercase tracking-tighter">{moment.time}</p>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          </section>

          <section className="lg:col-span-12 glass-card rounded-2xl p-8 flex flex-col md:flex-row items-center gap-8 bg-gradient-to-br from-surface-container-low/60 to-primary-container/10">
            <div className="flex-1 space-y-4">
              <div className="inline-flex items-center gap-2 bg-secondary-container/30 text-on-secondary-container px-3 py-1 rounded-full text-xs">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
                Live Now: The Evening Glow
              </div>
              <h3 className="font-display text-2xl">Your shared space is glowing.</h3>
              <p className="text-muted">
                You&apos;ve captured 12 new moments this week. {partnerDisplayName} added a new note to your weekend getaway plan just now.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  to="/chat"
                  className="gradient-romance text-white px-6 py-3 rounded-full text-sm font-semibold text-center hover:shadow-lg transition-all"
                >
                  Open Chat
                </Link>
                <Link
                  to="/notes"
                  className="border border-primary text-primary px-6 py-3 rounded-full text-sm font-semibold text-center hover:bg-primary/5 transition-all"
                >
                  Shared Journal
                </Link>
              </div>
            </div>
            <div className="w-full md:w-1/3 aspect-video md:aspect-square rounded-2xl overflow-hidden shadow-2xl relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/20 z-10 pointer-events-none" />
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCcI47W1lpjST4zBhamT1OkMqX8WOwxvTbJXirr5NamwI7yLJAqvEBVGbsUdttIHq6Be425roiv3ELENiQCAYVAt4DBaNrt0u2_HEW2cnx9Mtx7OlmYsqad0cPINqvucQ_MDhjNRcVPHbvChHI4ArLDsDQjINcGwoKxFtkrbzJ_9mIrnpxhIYoQDtA78-mIBca6SuLDARQtGY8sc8vz2-Noc2hXP3gIweETIUcGJbWJMdxdKFpTuxMcpuYxbJG_wJnfI2qBLeT5KYY"
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          </section>
        </div>
      </div>

      <footer className="mt-16 pt-8 border-t border-outline-variant/10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <h4 className="font-display text-xl text-primary">{BRAND.name}</h4>
          <div className="flex gap-6 md:gap-8">
            {[
              { label: 'Privacy', to: '/privacy' },
              { label: 'Our Story', to: '/our-story' },
              { label: 'Support', to: '/support' },
            ].map(({ label, to }) => (
              <Link key={to} to={to} className="text-xs text-muted hover:text-primary transition-colors">{label}</Link>
            ))}
          </div>
          <p className="text-xs text-muted/60">{BRAND.copyright} © {new Date().getFullYear()}</p>
        </div>
      </footer>
    </PageContainer>
  )
}

export default DashboardPage
