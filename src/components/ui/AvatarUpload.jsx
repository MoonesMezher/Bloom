import { Camera } from 'lucide-react'

const AvatarUpload = ({ src, label, onChange, size = 'lg', readOnly = false }) => {
  const sizeClass = size === 'lg' ? 'w-16 h-16 sm:w-20 sm:h-20' : 'w-12 h-12'

  const handleFile = (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      onChange(null, 'Image must be under 2MB')
      return
    }
    onChange(file)
  }

  if (readOnly) {
    return (
      <div className={`relative shrink-0 ${sizeClass}`}>
        <img
          src={src}
          alt={label}
          className={`${sizeClass} rounded-full object-cover border-2 border-surface ring-2 ring-secondary/30`}
        />
      </div>
    )
  }

  return (
    <label className={`relative group cursor-pointer shrink-0 ${sizeClass}`}>
      <img
        src={src}
        alt={label}
        className={`${sizeClass} rounded-full object-cover border-2 border-surface ring-2 ring-primary/30`}
      />
      <span className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
        <Camera size={20} className="text-white" />
      </span>
      <input type="file" accept="image/*" className="sr-only" onChange={handleFile} />
    </label>
  )
}

export default AvatarUpload
