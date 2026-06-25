import { useState } from 'react'
import { Flower2, Gift } from 'lucide-react'
import { useAppData } from '../../context/AppDataContext'
import { useUI } from '../../context/UIContext'
import Modal from './Modal'
import LoadingSpinner from './LoadingSpinner'
import { playTap } from '../../utils/sounds'

const PRESETS = [5, 10, 25, 50]

const FlowerScore = ({ compact = false }) => {
  const { data, partnerDisplayName, giftFlowers, isGiftingFlowers } = useAppData()
  const { confirm } = useUI()
  const [giftOpen, setGiftOpen] = useState(false)
  const [amount, setAmount] = useState('10')
  const [giftNote, setGiftNote] = useState('')

  const balance = data.flowers.me
  const parsed = Math.floor(Number(amount))
  const isValid = Number.isFinite(parsed) && parsed >= 1 && parsed <= balance

  const openGiftModal = () => {
    setAmount(balance >= 10 ? '10' : String(Math.max(1, balance)))
    setGiftOpen(true)
  }

  const handleGift = () => {
    if (!isValid) return
    confirm({
      title: 'Send flower gift?',
      message: `Gift ${parsed} flowers to ${partnerDisplayName}? This cannot be undone.`,
      confirmLabel: 'Send gift',
      onConfirm: async () => {
        const ok = await giftFlowers(parsed, giftNote.trim() || null)
        if (ok) {
          setGiftOpen(false)
          setGiftNote('')
        }
      },
    })
  }

  if (compact) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <span className="flex items-center gap-1 text-primary font-semibold">
          <Flower2 size={16} />
          {data.flowers.me}
        </span>
        <span className="text-muted">·</span>
        <span className="flex items-center gap-1 text-secondary font-medium">
          <Flower2 size={14} />
          {partnerDisplayName}: {data.flowers.partner}
        </span>
      </div>
    )
  }

  return (
    <>
      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex-1 grid grid-cols-2 gap-4">
          <div className="text-center sm:text-left">
            <p className="text-xs text-muted uppercase tracking-wider mb-1">Your flowers</p>
            <p className="font-display text-3xl text-primary flex items-center justify-center sm:justify-start gap-2">
              <Flower2 size={28} className="animate-[float_4s_ease-in-out_infinite]" />
              {data.flowers.me}
            </p>
            <p className="text-[10px] text-muted mt-1">
              {data.taskStreak.me}/4 tasks to next +10
            </p>
          </div>
          <div className="text-center sm:text-left">
            <p className="text-xs text-muted uppercase tracking-wider mb-1">{partnerDisplayName}</p>
            <p className="font-display text-3xl text-secondary flex items-center justify-center sm:justify-start gap-2">
              <Flower2 size={28} />
              {data.flowers.partner}
            </p>
            <p className="text-[10px] text-muted mt-1">
              {data.taskStreak.partner}/4 tasks
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openGiftModal}
          disabled={balance < 1}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl gradient-romance text-white text-sm font-semibold disabled:opacity-40"
        >
          <Gift size={16} />
          Gift flowers
        </button>
      </div>

      <Modal open={giftOpen} onClose={() => setGiftOpen(false)} title="Gift flowers 🌸">
        <p className="text-sm text-muted mb-5">
          Send flowers to {partnerDisplayName}. You have {balance} flowers.
        </p>
        <div className="flex flex-wrap gap-2 mb-4">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={preset > balance}
              onClick={() => { playTap(); setAmount(String(preset)) }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors disabled:opacity-30 ${
                Number(amount) === preset
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-outline-variant text-muted hover:border-primary/40'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        <label className="block text-xs text-muted mb-1.5" htmlFor="gift-amount">
          Custom amount
        </label>
        <input
          id="gift-amount"
          type="number"
          min={1}
          max={balance}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50 mb-2"
        />
        {!isValid && amount !== '' && (
          <p className="text-xs text-red-500 mb-4">Enter 1–{balance} flowers</p>
        )}
        <label className="block text-xs text-muted mb-1.5" htmlFor="gift-note">
          Note (optional)
        </label>
        <input
          id="gift-note"
          type="text"
          value={giftNote}
          onChange={(e) => setGiftNote(e.target.value)}
          placeholder="A sweet message with your gift…"
          maxLength={120}
          className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50 mb-2"
        />
        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-end mt-6">
          <button
            type="button"
            onClick={() => { playTap(); setGiftOpen(false) }}
            className="px-4 py-2.5 rounded-xl border border-outline-variant text-sm font-medium text-muted hover:bg-surface-container-low"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleGift}
            disabled={!isValid || isGiftingFlowers}
            className="px-4 py-2.5 rounded-xl gradient-romance text-white text-sm font-semibold disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isGiftingFlowers ? (
              <>
                <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                Sending…
              </>
            ) : (
              'Send gift'
            )}
          </button>
        </div>
      </Modal>
    </>
  )
}

export default FlowerScore
