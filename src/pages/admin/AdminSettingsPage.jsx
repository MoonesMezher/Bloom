import { useState } from 'react'
import { Download, FileJson, Archive } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useUI } from '../../context/UIContext'
import { galleryImages } from '../../data/mockData'
import LoadingSpinner from '../../components/ui/LoadingSpinner'

const buildAdminExport = (spaces) => ({
  registry: spaces,
  exportedAt: new Date().toISOString(),
})

const AdminSettingsPage = () => {
  const { spaces } = useAuth()
  const { showToast } = useUI()
  const [exporting, setExporting] = useState(null)

  const exportJson = () => {
    setExporting('json')
    const payload = buildAdminExport(spaces)
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `bloom-admin-export-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setTimeout(() => {
      setExporting(null)
      showToast('JSON exported', 'success')
    }, 600)
  }

  const exportZip = async () => {
    setExporting('zip')
    try {
      const payload = buildAdminExport(spaces)
      const JSZip = (await import('jszip')).default
      const zip = new JSZip()
      zip.file('data.json', JSON.stringify(payload, null, 2))
      const imagesFolder = zip.folder('images')
      await Promise.all(
        galleryImages.slice(0, 3).map(async (i) => {
          try {
            const res = await fetch(i.src)
            imagesFolder.file(`gallery-${i.id}.jpg`, await res.blob())
          } catch {
            /* skip missing assets */
          }
        })
      )
      const content = await zip.generateAsync({ type: 'blob' })
      const url = URL.createObjectURL(content)
      const a = document.createElement('a')
      a.href = url
      a.download = `bloom-admin-memories-${new Date().toISOString().slice(0, 10)}.zip`
      a.click()
      URL.revokeObjectURL(url)
      showToast('ZIP downloaded', 'success')
    } catch (err) {
      showToast(err.message || 'Export failed', 'error')
    } finally {
      setTimeout(() => setExporting(null), 600)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl text-foreground">Settings</h1>
        <p className="text-sm text-muted mt-1">Export registry data and backups</p>
      </div>

      <section className="glass-card rounded-2xl divide-y divide-outline-variant/30">
        {[
          {
            icon: FileJson,
            label: 'Export JSON',
            desc: `Space registry (${spaces.length} space${spaces.length === 1 ? '' : 's'})`,
            onClick: exportJson,
            loading: exporting === 'json',
          },
          {
            icon: Archive,
            label: 'Download ZIP',
            desc: 'Registry JSON + sample gallery images',
            onClick: exportZip,
            loading: exporting === 'zip',
          },
        ].map(({ icon: Icon, label, desc, onClick, loading }) => (
          <div
            key={label}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <Icon size={18} />
              </div>
              <div>
                <p className="font-medium text-sm text-foreground">{label}</p>
                <p className="text-xs text-muted">{desc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClick}
              disabled={loading || exporting !== null}
              className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg gradient-romance text-white text-xs font-semibold disabled:opacity-60 w-full sm:w-auto"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" className="border-white/30 border-t-white border-r-white/70" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download size={14} />
                  Download
                </>
              )}
            </button>
          </div>
        ))}
      </section>
    </div>
  )
}

export default AdminSettingsPage
