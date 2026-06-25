import { playTap } from '../../utils/sounds'

const FilterPills = ({ options, value, onChange, className = '' }) => (
  <div
    className={`flex flex-wrap p-1 gap-1 bg-surface-container-low/60 backdrop-blur rounded-2xl border border-outline-variant/30 ${className}`}
    role="tablist"
  >
    {options.map((opt) => {
      const label = typeof opt === 'string' ? opt : opt.label
      const key = typeof opt === 'string' ? opt : opt.value
      const Icon = typeof opt === 'object' ? opt.icon : null
      const active = value === key
      return (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => { if (value !== key) playTap(); onChange(key) }}
          className={`flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl text-sm font-medium transition-all ${
            active
              ? 'bg-primary text-white shadow-sm'
              : 'text-muted hover:text-foreground hover:bg-surface-container'
          }`}
        >
          {Icon && <Icon size={15} />}
          {label}
        </button>
      )
    })}
  </div>
)

export default FilterPills
