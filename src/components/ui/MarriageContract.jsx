import { Heart, Flower2 } from 'lucide-react'
import { BRAND } from '../../constants/brand'

const MarriageContract = ({ title, preamble, articles, closing }) => (
  <article className="relative bg-surface border-2 border-primary/25 rounded-2xl p-6 sm:p-10 shadow-[var(--shadow-card)]">
    <div className="absolute top-4 right-4 opacity-20">
      <Flower2 size={48} className="text-primary" />
    </div>

    <header className="text-center border-b border-outline-variant/40 pb-6 mb-8">
      <p className="text-[10px] uppercase tracking-[0.3em] text-muted mb-2">Sacred Agreement</p>
      <h1 className="font-display text-2xl sm:text-3xl text-foreground">{title}</h1>
      <p className="text-sm text-muted mt-2 flex items-center justify-center gap-1">
        <Heart size={14} className="text-primary" fill="currentColor" />
        {BRAND.name} · you and me
      </p>
    </header>

    {preamble && (
      <p className="text-sm text-muted leading-relaxed mb-8 italic text-center max-w-lg mx-auto">
        {preamble}
      </p>
    )}

    <ol className="space-y-6">
      {articles.map((article, i) => (
        <li key={i} className="text-sm">
          <h2 className="font-display text-base text-foreground mb-2">
            Article {i + 1}. {article.title}
          </h2>
          <p className="text-muted leading-relaxed pl-4 border-l-2 border-primary/20">{article.body}</p>
        </li>
      ))}
    </ol>

    {closing && (
      <footer className="mt-10 pt-6 border-t border-outline-variant/40 text-center">
        <p className="text-xs text-muted leading-relaxed mb-6">{closing}</p>
        <div className="flex justify-center gap-12">
          <div>
            <div className="w-32 border-t border-foreground/30 mb-1 mx-auto" />
            <p className="text-xs font-semibold">Me</p>
          </div>
          <div>
            <div className="w-32 border-t border-foreground/30 mb-1 mx-auto" />
            <p className="text-xs font-semibold">You</p>
          </div>
        </div>
      </footer>
    )}
  </article>
)

export default MarriageContract
