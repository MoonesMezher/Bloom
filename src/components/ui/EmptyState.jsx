import { Flower2 } from 'lucide-react'

const EmptyState = ({ title = 'Nothing here yet', description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
      <Flower2 size={28} />
    </div>
    <h3 className="font-display text-lg text-foreground mb-2">{title}</h3>
    {description && <p className="text-sm text-muted max-w-sm mb-6">{description}</p>}
    {action}
  </div>
)

export default EmptyState
