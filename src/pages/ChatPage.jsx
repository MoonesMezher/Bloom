import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Heart, Flower2 } from 'lucide-react'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import { usePartnerPresence } from '../hooks/usePartnerPresence'
import { formatLastSeen } from '../utils/presence'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { FloatingFlower } from '../components/ui/FloatingFlower'
import { playTap } from '../utils/sounds'

const ChatPage = () => {
  const { partnerSession } = useAuth()
  const { data, partnerDisplayName, sendMessage, isSendingMessage, toggleLike, isLiked } = useAppData()
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  const spaceId = partnerSession?.spaceId
  const userId = partnerSession?.userId || partnerSession?.partnerId
  const otherUserId = partnerSession?.otherUserId

  const { online, lastSeen } = usePartnerPresence(
    spaceId,
    userId,
    otherUserId,
    data.partnerLastSeen
  )

  const statusLabel = formatLastSeen(lastSeen, online)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [data.messages])

  const handleSend = async (e) => {
    e.preventDefault()
    if (!input.trim() || isSendingMessage) return
    playTap()
    const text = input
    setInput('')
    await sendMessage(text)
  }

  const handleLikeMessage = (e, msgId) => {
    e.stopPropagation()
    playTap()
    toggleLike('messages', msgId)
  }

  return (
    <div className="relative flex flex-col h-full min-h-0 bg-background text-foreground">
      <FloatingFlower className="pointer-events-none absolute top-24 left-2 opacity-20 hidden sm:block" size={40} />
      <FloatingFlower className="pointer-events-none absolute top-32 right-3 opacity-15 hidden sm:block" size={32} />
      <FloatingFlower className="pointer-events-none absolute bottom-28 left-4 opacity-15 hidden md:block" size={28} />
      <FloatingFlower className="pointer-events-none absolute bottom-36 right-2 opacity-20 hidden md:block" size={36} />
      <header className="shrink-0 z-20 bg-surface/90 backdrop-blur-xl border-b border-outline-variant/40 px-4 md:px-8 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <img
            src={data.avatars.partner}
            alt=""
            className="w-11 h-11 rounded-full object-cover ring-2 ring-primary/30"
          />
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-foreground truncate">{partnerDisplayName}</h1>
            <p className={`text-xs flex items-center gap-1.5 ${online ? 'text-primary' : 'text-muted'}`}>
              {online ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  {statusLabel}
                </>
              ) : (
                <>
                  <Flower2 size={12} className="opacity-70" />
                  {statusLabel}
                </>
              )}
            </p>
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 md:px-8 py-4">
        <div className="max-w-2xl mx-auto space-y-4 pb-4">
          {data.messages.map((msg) => {
            const isMe = msg.from === 'me'
            const liked = isLiked('messages', msg.id)
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] sm:max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      isMe
                        ? 'gradient-romance text-white rounded-br-md'
                        : 'bg-surface border border-outline-variant/40 text-foreground rounded-bl-md'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <p className={`text-[10px] mt-1.5 ${isMe ? 'text-white/70' : 'text-muted'}`}>
                      {msg.time}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleLikeMessage(e, msg.id)}
                    className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full transition-colors ${
                      liked
                        ? 'text-primary bg-primary/10'
                        : 'text-muted hover:text-primary hover:bg-primary/5'
                    }`}
                    aria-label={liked ? 'Unlike message' : 'Like message'}
                  >
                    <Heart size={12} fill={liked ? 'currentColor' : 'none'} />
                    {liked ? 'Loved' : 'Like'}
                  </button>
                </div>
              </motion.div>
            )
          })}
          <div ref={bottomRef} />
        </div>
      </div>

      <form
        onSubmit={handleSend}
        className="shrink-0 bg-surface/95 backdrop-blur-xl border-t border-outline-variant/40 px-4 md:px-8 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:py-4"
      >
        <div className="max-w-2xl mx-auto flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${partnerDisplayName}…`}
            className="flex-1 bg-surface-container-low border border-outline-variant/50 rounded-full px-5 py-3 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary/50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSendingMessage}
            className="shrink-0 w-12 h-12 rounded-full gradient-romance text-white flex items-center justify-center disabled:opacity-40 transition-opacity"
            aria-label="Send message"
          >
            {isSendingMessage ? <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" /> : <Send size={18} />}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatPage
