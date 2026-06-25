import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Heart } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useUI } from '../../context/UIContext'
import LoadingSpinner from '../../components/ui/LoadingSpinner'
import {
  normalizePartnerEmail,
  validateNewSpacePartners,
} from '../../utils/validateSpaceForm'

const inputClass =
  'w-full bg-surface-container-low border border-outline-variant/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-primary/50'

const inputErrorClass =
  'w-full bg-surface-container-low border border-red-500/50 rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-red-500/70'

const CreateSpacePage = () => {
  const navigate = useNavigate()
  const { addSpace, spaces } = useAuth()
  const { showToast } = useUI()
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({
    spaceName: '',
    partner1Name: '',
    partner1Email: '',
    partner1Password: '',
    partner2Name: '',
    partner2Email: '',
    partner2Password: '',
  })

  const emailConflict = useMemo(() => {
    const e1 = normalizePartnerEmail(form.partner1Email)
    const e2 = normalizePartnerEmail(form.partner2Email)
    if (e1 && e2 && e1 === e2) {
      return 'Partner emails must be different'
    }
    return ''
  }, [form.partner1Email, form.partner2Email])

  const update = (key) => (e) => {
    setFormError('')
    setForm((f) => ({ ...f, [key]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')

    const partner1 = {
      name: form.partner1Name,
      email: form.partner1Email,
      password: form.partner1Password,
    }
    const partner2 = {
      name: form.partner2Name,
      email: form.partner2Email,
      password: form.partner2Password,
    }

    const validationError = validateNewSpacePartners({ partner1, partner2 }, spaces)
    if (validationError) {
      setFormError(validationError)
      showToast(validationError, 'error')
      return
    }

    setSubmitting(true)
    try {
      await addSpace({
        name: form.spaceName,
        partner1,
        partner2,
      })

      showToast('Bloom Space created. Partners can sign in at /login.', 'success')
      navigate('/admin/spaces')
    } catch (err) {
      const message = err.message || 'Could not create space'
      setFormError(message)
      showToast(message, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const emailInputClass = (prefix) => {
    const email = form[`${prefix}Email`]
    if (!emailConflict || !email) return inputClass
    const other =
      prefix === 'partner1' ? form.partner2Email : form.partner1Email
    if (
      normalizePartnerEmail(email) &&
      normalizePartnerEmail(email) === normalizePartnerEmail(other)
    ) {
      return inputErrorClass
    }
    return inputClass
  }

  return (
    <div className="max-w-xl mx-auto">
      <Link
        to="/admin/spaces"
        className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground mb-6"
      >
        <ArrowLeft size={16} />
        Back to spaces
      </Link>

      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl gradient-romance flex items-center justify-center text-white">
            <Heart size={18} />
          </div>
          <div>
            <h1 className="font-display text-2xl text-foreground">New Bloom Space</h1>
            <p className="text-sm text-muted">Each partner needs a unique email</p>
          </div>
        </div>

        {formError && (
          <p className="mb-4 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
            {formError}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5" htmlFor="spaceName">
              Space name
            </label>
            <input
              id="spaceName"
              type="text"
              required
              value={form.spaceName}
              onChange={update('spaceName')}
              placeholder="Alex & Jordan"
              className={inputClass}
            />
          </div>

          {[
            { prefix: 'partner1', title: 'Partner 1' },
            { prefix: 'partner2', title: 'Partner 2' },
          ].map(({ prefix, title }) => (
            <fieldset
              key={prefix}
              className="space-y-3 border border-outline-variant/30 rounded-2xl p-4"
            >
              <legend className="text-sm font-semibold text-foreground px-1">{title}</legend>
              <input
                type="text"
                required
                placeholder="Display name"
                value={form[`${prefix}Name`]}
                onChange={update(`${prefix}Name`)}
                className={inputClass}
              />
              <input
                type="email"
                required
                placeholder="Email (unique)"
                value={form[`${prefix}Email`]}
                onChange={update(`${prefix}Email`)}
                className={emailInputClass(prefix)}
                aria-invalid={Boolean(emailConflict)}
              />
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={form[`${prefix}Password`]}
                onChange={update(`${prefix}Password`)}
                className={inputClass}
              />
            </fieldset>
          ))}

          {emailConflict && (
            <p className="text-sm text-red-500">{emailConflict}</p>
          )}

          <button
            type="submit"
            disabled={submitting || Boolean(emailConflict)}
            className="w-full gradient-romance text-white font-medium py-3.5 rounded-full flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {submitting ? (
              <>
                <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                Creating space…
              </>
            ) : (
              'Create Bloom Space'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CreateSpacePage
