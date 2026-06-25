import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

const BackButton = ({ to, label = 'Back' }) => (
  <Link
    to={to}
    className="inline-flex items-center gap-2 text-sm text-muted hover:text-primary transition-colors mb-6 group"
  >
    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
    {label}
  </Link>
)

export default BackButton
