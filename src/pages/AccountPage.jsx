import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Save } from 'lucide-react'
import BackButton from '../components/ui/BackButton'
import AvatarUpload from '../components/ui/AvatarUpload'
import PageContainer from '../components/ui/PageContainer'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useAppData } from '../context/AppDataContext'
import { couple } from '../data/mockData'

const cardClass =
  'bg-surface border border-outline-variant/50 rounded-2xl shadow-[var(--shadow-card)]'

const AccountPage = () => {
  const { data, updateProfile, setPartnerNickname, setYourNickname, setAvatar, isSaving } = useAppData()
  const [form, setForm] = useState({
    yourName: data.profile.yourName,
    partnerName: data.profile.partnerName,
    anniversary: data.profile.anniversary,
    partnerNickname: data.partnerNickname,
    yourNickname: data.yourNickname,
  })

  useEffect(() => {
    setForm({
      yourName: data.profile.yourName,
      partnerName: data.profile.partnerName,
      anniversary: data.profile.anniversary,
      partnerNickname: data.partnerNickname,
      yourNickname: data.yourNickname,
    })
  }, [
    data.profile.yourName,
    data.profile.partnerName,
    data.profile.anniversary,
    data.partnerNickname,
    data.yourNickname,
  ])

  const handleSave = async () => {
    await updateProfile({
      yourName: form.yourName,
      partnerName: form.partnerName,
      anniversary: form.anniversary,
    })
    await setPartnerNickname(form.partnerNickname)
    await setYourNickname(form.yourNickname)
  }

  return (
    <PageContainer narrow>
      <BackButton to="/settings" label="Back to Settings" />

      <div className={`${cardClass} p-6 sm:p-8`}>
        <h1 className="font-display text-2xl sm:text-3xl text-foreground mb-6">Account</h1>

        <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 pb-6 border-b border-outline-variant/20">
          <AvatarUpload
            src={data.avatars.me}
            label="Your photo"
            onChange={(file, err) => setAvatar('me', file, err)}
          />
          <AvatarUpload
            src={data.avatars.partner}
            label="Partner photo"
            readOnly
          />
          <div className="text-center sm:text-left">
            <p className="font-display text-lg text-foreground">
              {form.yourName} & {form.partnerNickname || form.partnerName}
            </p>
            <p className="text-sm text-muted flex items-center justify-center sm:justify-start gap-1">
              <Heart size={14} className="text-primary" fill="currentColor" />
              Together for {couple.togetherSince}
            </p>
            <p className="text-xs text-muted mt-1">Tap your photo to update</p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { key: 'yourName', label: 'Your name' },
            { key: 'partnerName', label: 'Partner name' },
            { key: 'yourNickname', label: 'Your nickname (pet name)' },
            { key: 'partnerNickname', label: "Partner's nickname" },
            { key: 'anniversary', label: 'Anniversary' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-muted mb-1.5" htmlFor={key}>{label}</label>
              <input
                id={key}
                type="text"
                value={form[key]}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                className="w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50"
              />
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={isSaving}
          className="w-full mt-8 py-3 rounded-xl gradient-romance text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {isSaving ? (
            <>
              <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
              Saving…
            </>
          ) : (
            <>
              <Save size={18} />
              Save changes
            </>
          )}
        </button>

        <p className="text-center text-xs text-muted mt-6">
          <Link to="/chat" className="text-primary hover:underline">Go to chat →</Link>
        </p>
      </div>
    </PageContainer>
  )
}

export default AccountPage
