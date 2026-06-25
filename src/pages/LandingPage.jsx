import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  Camera,
  CheckSquare,
  Flower2,
  MessageCircle,
  BookOpen,
  Bell,
  Heart,
  Sparkles,
  Shield,
  Users,
  Gift,
  ChevronDown,
  Lock,
  Star,
  Sprout,
} from 'lucide-react'
import ShaderBackground from '../components/ui/ShaderBackground'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import FlowerField from '../components/ui/FlowerField'
import { StaggerList, StaggerItem } from '../components/ui/PageTransition'
import { BRAND } from '../constants/brand'

const features = [
  {
    icon: Camera,
    title: 'Shared Moments & Gallery',
    description: 'Capture memories together — photos, stories, and a living gallery that grows with your relationship.',
    accent: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: CheckSquare,
    title: 'Tasks with Flower Rewards',
    description: 'Complete shared to-dos and earn flowers together. Finish 4 tasks to bloom 25 flowers into your garden.',
    accent: 'text-secondary',
    bg: 'bg-secondary/10',
  },
  {
    icon: Flower2,
    title: 'Gift Flowers to Your Partner',
    description: 'Send earned blooms as tokens of appreciation — a gentle way to say thank you for showing up.',
    accent: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: MessageCircle,
    title: 'Private Chat',
    description: 'A cozy harbor for just the two of you. Messages, reactions, and presence — always between you.',
    accent: 'text-secondary',
    bg: 'bg-secondary/10',
  },
  {
    icon: BookOpen,
    title: 'Our Story',
    description: 'Two chapters of your journey — how you met, and the story still unfolding. Written together, petal by petal.',
    accent: 'text-primary',
    bg: 'bg-primary/10',
  },
  {
    icon: Bell,
    title: 'Notifications, Notes & Settings',
    description: 'Stay in sync with gentle alerts, shared notes, and preferences tuned to your Bloom Space.',
    accent: 'text-secondary',
    bg: 'bg-secondary/10',
  },
  {
    icon: Lock,
    title: 'Your Private Bloom Space',
    description: 'A cozy sanctuary built just for two — invite your partner and grow together in your own shared world.',
    accent: 'text-primary',
    bg: 'bg-primary/10',
  },
]

const howItWorks = [
  {
    step: '01',
    icon: Sprout,
    title: 'A space is created',
    description: 'Each couple receives a private Bloom Space — a digital garden made just for the two of you.',
  },
  {
    step: '02',
    icon: Users,
    title: 'Partners join',
    description: 'Sign in with your invite and welcome your partner. Only two hearts per space, always.',
  },
  {
    step: '03',
    icon: Heart,
    title: 'Grow together',
    description: 'Share moments, complete tasks, chat, and write your story — day by day, petal by petal.',
  },
  {
    step: '04',
    icon: Gift,
    title: 'Earn & gift flowers',
    description: 'Complete tasks to earn blooms, then gift them to your partner as little tokens of love.',
  },
]

const coupleBenefits = [
  'A private sanctuary — no feeds, no strangers, just you two',
  'Shared tasks that turn everyday effort into something beautiful',
  'A living gallery and timeline of your favorite memories',
  'Gentle gamification with flowers — appreciation made tangible',
  'Cozy chat and notifications that keep you close, not overwhelmed',
  'Your story, written together in two heartfelt chapters',
]

const faqItems = [
  {
    question: 'What is a Bloom Space?',
    answer:
      'A Bloom Space is a private digital home for one couple. It holds your moments, tasks, flowers, chat, gallery, and story — accessible only to you and your partner.',
  },
  {
    question: 'How do we get started?',
    answer:
      'You and your partner each receive sign-in credentials for your shared space. Visit the sign-in page, enter your email and password, and step into your garden together.',
  },
  {
    question: 'How do flower rewards work?',
    answer:
      'When you complete a shared task, your task streak grows. After finishing 4 tasks in a row, you earn 25 flowers. Gift those blooms to your partner anytime with a sweet message.',
  },
  {
    question: 'Is our data private?',
    answer:
      'Absolutely. Each Bloom Space is isolated — only the two partners in that space can see your moments, messages, and photos. We built Bloom for intimacy, not exposure.',
  },
  {
    question: 'Can more than two people join a space?',
    answer:
      'Bloom is designed for couples. Each space holds exactly two partners — keeping your sanctuary intimate and focused on your relationship.',
  },
]

const FaqItem = ({ question, answer, isOpen, onToggle }) => (
  <div className="border-b border-outline-variant/30 last:border-b-0">
    <button
      type="button"
      onClick={onToggle}
      className="w-full flex items-center justify-between gap-4 py-5 text-left group"
      aria-expanded={isOpen}
    >
      <span className="font-medium text-foreground group-hover:text-secondary transition-colors">
        {question}
      </span>
      <ChevronDown
        size={18}
        className={`shrink-0 text-muted transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
      />
    </button>
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="overflow-hidden"
        >
          <p className="pb-5 text-sm text-muted leading-relaxed">{answer}</p>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
)

const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState(null)

  return (
    <section className="px-5 md:px-[var(--spacing-margin-desktop)] pb-24">
      <div className="max-w-[var(--spacing-container-max)] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="font-display text-3xl md:text-4xl text-foreground">Questions & answers</h2>
          <p className="text-muted mt-4 max-w-xl mx-auto">
            Everything you might wonder before stepping into your garden.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="glass-card rounded-2xl px-6 md:px-8 max-w-2xl mx-auto"
        >
          {faqItems.map((item, index) => (
            <FaqItem
              key={item.question}
              question={item.question}
              answer={item.answer}
              isOpen={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />
          ))}
        </motion.div>
      </div>
    </section>
  )
}

const LandingPage = () => (
  <div className="page-shell relative min-h-screen overflow-x-hidden">
    <ShaderBackground opacity={0.15} />
    <FlowerField />

    <div className="relative z-10">
      {/* Nav */}
      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="sticky top-0 z-30 glass-nav border-b border-outline-variant/30"
      >
        <div className="max-w-[var(--spacing-container-max)] mx-auto px-5 md:px-[var(--spacing-margin-desktop)] py-4 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src={BRAND.logo}
              alt={BRAND.name}
              className="h-10 w-auto rounded-lg object-contain"
            />
            <span className="font-display text-xl gradient-text hidden sm:block">{BRAND.name}</span>
          </Link>
          <Link
            to="/login"
            className="gradient-romance text-white text-sm font-medium px-5 py-2.5 rounded-full shadow-md shadow-primary/20 hover:opacity-95 transition-opacity"
          >
            Sign in
          </Link>
        </div>
      </motion.header>

      {/* Hero */}
      <section className="relative px-5 md:px-[var(--spacing-margin-desktop)] pt-16 pb-24 md:pt-24 md:pb-32">
        <FloatingFlower
          className="absolute top-12 right-[8%] opacity-30 pointer-events-none hidden md:block animate-[float_8s_ease-in-out_infinite]"
          size={72}
        />
        <FloatingFlower
          className="absolute bottom-16 left-[6%] opacity-25 pointer-events-none hidden lg:block animate-[float_10s_ease-in-out_infinite_1s]"
          size={56}
        />

        <div className="max-w-[var(--spacing-container-max)] mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
          >
            <img
              src={BRAND.logo}
              alt={BRAND.name}
              className="h-28 md:h-32 w-auto mx-auto mb-6 rounded-2xl object-contain shadow-lg shadow-secondary/10"
            />
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl tracking-tight gradient-text mb-4">
              {BRAND.name}
            </h1>
            <p className="text-sm md:text-base text-secondary/80 uppercase tracking-[0.25em] mb-8">
              {BRAND.tagline}
            </p>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="text-lg md:text-xl text-muted max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Bloom is a private sanctuary for couples — share moments, complete tasks, earn flowers,
            chat in peace, and write your story together. Every couple gets their own Bloom Space,
            crafted with care.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="flex items-center justify-center"
          >
            <Link
              to="/login"
              className="w-full sm:w-auto gradient-romance text-white font-medium px-8 py-4 rounded-full uppercase tracking-widest shadow-lg shadow-primary/25 flex items-center justify-center gap-3 hover:opacity-95 transition-opacity"
            >
              <Heart size={18} />
              <span>Sign in to your space</span>
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-5 md:px-[var(--spacing-margin-desktop)] pb-24">
        <div className="max-w-[var(--spacing-container-max)] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <div className="inline-flex items-center gap-2 text-secondary text-sm uppercase tracking-widest mb-4">
              <Sparkles size={16} />
              <span>Everything you need</span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl text-foreground">
              Grow your love, day by day
            </h2>
            <p className="text-muted mt-4 max-w-xl mx-auto">
              From shared memories to gentle accountability — Bloom brings couples closer with
              thoughtful tools wrapped in warmth.
            </p>
          </motion.div>

          <StaggerList className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <StaggerItem key={feature.title}>
                  <motion.article
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.25 }}
                    className="glass-card h-full p-6 md:p-7 rounded-2xl group"
                  >
                    <div
                      className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-5 group-hover:scale-105 transition-transform`}
                    >
                      <Icon size={22} className={feature.accent} />
                    </div>
                    <h3 className="font-display text-xl text-foreground mb-2">{feature.title}</h3>
                    <p className="text-muted text-sm leading-relaxed">{feature.description}</p>
                  </motion.article>
                </StaggerItem>
              )
            })}
          </StaggerList>
        </div>
      </section>

      {/* How it works */}
      <section className="px-5 md:px-[var(--spacing-margin-desktop)] pb-24">
        <div className="max-w-[var(--spacing-container-max)] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="text-center mb-14"
          >
            <h2 className="font-display text-3xl md:text-4xl text-foreground">How it works</h2>
            <p className="text-muted mt-4 max-w-xl mx-auto">
              From first bloom to daily rituals — a simple path to growing closer.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((item, index) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="glass-card p-6 rounded-2xl text-center relative"
                >
                  <span className="text-xs text-secondary/50 font-medium tracking-widest uppercase">
                    Step {item.step}
                  </span>
                  <div className="w-14 h-14 rounded-full gradient-romance mx-auto my-4 flex items-center justify-center shadow-md shadow-primary/20">
                    <Icon size={24} className="text-white" />
                  </div>
                  <h3 className="font-display text-lg text-foreground mb-2">{item.title}</h3>
                  <p className="text-muted text-sm leading-relaxed">{item.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* For couples */}
      <section className="px-5 md:px-[var(--spacing-margin-desktop)] pb-24">
        <div className="max-w-[var(--spacing-container-max)] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 text-secondary text-sm uppercase tracking-widest mb-4">
                <Heart size={16} />
                <span>For couples</span>
              </div>
              <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">
                Built for two hearts, not the crowd
              </h2>
              <p className="text-muted leading-relaxed mb-8">
                Bloom isn&apos;t another social app. It&apos;s a quiet corner of the internet where
                your relationship can breathe — shared, intentional, and beautifully yours.
              </p>
              <ul className="space-y-4">
                {coupleBenefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-sm text-foreground/90">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                      <Sparkles size={12} className="text-primary" />
                    </span>
                    {benefit}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="glass-card rounded-3xl p-8 md:p-10 relative overflow-hidden"
            >
              <FloatingFlower
                className="absolute -top-2 -right-2 opacity-30 pointer-events-none"
                size={64}
              />
              <div className="flex items-center gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={16} className="text-primary fill-primary" />
                ))}
              </div>
              <blockquote className="font-display text-xl md:text-2xl text-foreground leading-relaxed mb-6 relative z-10">
                &ldquo;We didn&apos;t need another app — we needed a place that felt like us.
                Bloom became our little garden, where every task finished and every flower gifted
                reminded us we&apos;re building something beautiful together.&rdquo;
              </blockquote>
              <p className="text-sm text-secondary relative z-10">
                — A couple who blooms together
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Flower rewards */}
      <section className="px-5 md:px-[var(--spacing-margin-desktop)] pb-24">
        <div className="max-w-[var(--spacing-container-max)] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.5 }}
            className="glass-card rounded-3xl p-8 md:p-12 overflow-hidden relative"
          >
            <FloatingFlower
              className="absolute top-8 right-8 opacity-20 pointer-events-none hidden md:block"
              size={80}
            />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center relative z-10">
              <div>
                <div className="inline-flex items-center gap-2 text-secondary text-sm uppercase tracking-widest mb-4">
                  <Flower2 size={16} />
                  <span>Flower rewards</span>
                </div>
                <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">
                  Turn everyday effort into blooms of love
                </h2>
                <p className="text-muted leading-relaxed">
                  Complete shared tasks and watch your garden grow. Every streak of dedication
                  earns flowers you can gift to your partner — a playful reminder that showing up
                  for each other matters.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                {[
                  { label: 'Complete a shared task', detail: 'Your task streak grows by 1' },
                  { label: 'Finish 4 tasks in a row', detail: 'Earn 25 flowers — streak resets' },
                  { label: 'Gift flowers to your partner', detail: 'Send blooms with a sweet note' },
                ].map((step, index) => (
                  <motion.div
                    key={step.label}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1, duration: 0.4 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-white/40 dark:bg-surface/40 border border-outline-variant/30"
                  >
                    <div className="w-10 h-10 rounded-full gradient-romance flex items-center justify-center shrink-0 text-white font-display text-lg">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{step.label}</p>
                      <p className="text-xs text-muted mt-0.5">{step.detail}</p>
                    </div>
                    {index < 2 && (
                      <Flower2 size={20} className="ml-auto text-primary/40 shrink-0" />
                    )}
                    {index === 2 && (
                      <Gift size={20} className="ml-auto text-secondary/60 shrink-0" />
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Privacy & trust */}
      <section className="px-5 md:px-[var(--spacing-margin-desktop)] pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-[var(--spacing-container-max)] mx-auto text-center"
        >
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-secondary/10 mb-6">
            <Shield size={28} className="text-secondary" />
          </div>
          <h2 className="font-display text-3xl md:text-4xl text-foreground mb-4">
            Privacy & trust
          </h2>
          <p className="text-muted max-w-xl mx-auto leading-relaxed mb-6">
            Your Bloom Space belongs to you and your partner alone. No public profiles, no
            algorithmic feeds — just a secure sanctuary for your most precious moments.
          </p>
          <Link
            to="/privacy"
            className="inline-flex items-center gap-2 text-secondary hover:text-foreground transition-colors text-sm font-medium"
          >
            <span>Read our privacy policy</span>
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </section>

      {/* FAQ */}
      <FaqSection />

      {/* Final CTA */}
      <section className="px-5 md:px-[var(--spacing-margin-desktop)] pb-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-[var(--spacing-container-max)] mx-auto relative overflow-hidden rounded-3xl gradient-romance p-10 md:p-14 text-center text-white shadow-xl shadow-secondary/20"
        >
          <FloatingFlower
            className="absolute -top-4 -left-4 opacity-40 pointer-events-none"
            size={48}
          />
          <FloatingFlower
            className="absolute -bottom-4 -right-4 opacity-40 pointer-events-none"
            size={48}
          />
          <h2 className="font-display text-3xl md:text-4xl mb-4 relative z-10">
            Ready to bloom together?
          </h2>
          <p className="text-white/85 max-w-lg mx-auto mb-8 relative z-10">
            Sign in to your Bloom Space and pick up where you left off — moments, tasks, flowers,
            and your story await.
          </p>
          <Link
            to="/login"
            className="relative z-10 inline-flex items-center gap-2 bg-white text-secondary font-medium px-8 py-3.5 rounded-full hover:bg-white/95 transition-colors shadow-lg"
          >
            <Heart size={18} />
            <span>Sign in to your space</span>
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-outline-variant/40 px-5 md:px-[var(--spacing-margin-desktop)] py-10">
        <div className="max-w-[var(--spacing-container-max)] mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <img src={BRAND.logo} alt="" className="h-8 w-auto rounded-md object-contain opacity-80" />
            <p className="text-sm text-muted">{BRAND.copyright}</p>
          </div>
          <nav className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
            {[
              { label: 'Privacy', to: '/privacy' },
              { label: 'Support', to: '/support' },
            ].map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                className="text-sm text-secondary/60 hover:text-foreground transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  </div>
)

export default LandingPage
