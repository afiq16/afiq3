import React, { useState } from 'react'
import { sound } from '../../utils/sound'
import { uploadImage, validateImageUrl } from '../../services/imageService'
import { Image as ImageIcon, Upload, Link, Check, AlertCircle, X } from 'lucide-react'

interface ImageUploadWidgetProps {
  value: string
  onChange: (url: string) => void
  label?: string
  aspectRatioHint?: string
  placeholder?: string
}

export const ImageUploadWidget: React.FC<ImageUploadWidgetProps> = ({
  value,
  onChange,
  label = 'Image / Asset URL',
  aspectRatioHint,
  placeholder = 'https://images.unsplash.com/... or paste direct image URL',
}) => {
  const [activeTab, setActiveTab] = useState<'url' | 'upload'>('url')
  const [urlInput, setUrlInput] = useState(value || '')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleApplyUrl = async () => {
    if (!urlInput.trim()) return
    setError(null)
    setIsLoading(true)
    try {
      const isValid = await validateImageUrl(urlInput.trim())
      if (!isValid) {
        throw new Error('Image could not be loaded. Please check the URL.')
      }
      onChange(urlInput.trim())
      setSuccess(true)
      sound.playSuccess()
      setTimeout(() => setSuccess(false), 2000)
    } catch (err: any) {
      setError(err.message || 'Invalid image URL')
      sound.playClick()
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setIsLoading(true)
    try {
      const result = await uploadImage(file)
      setUrlInput(result.url)
      onChange(result.url)
      setSuccess(true)
      sound.playSuccess()
      setTimeout(() => setSuccess(false), 2000)
    } catch (err: any) {
      setError(err.message || 'Image upload/processing failed.')
      sound.playClick()
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setUrlInput('')
    onChange('')
    sound.playClick()
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-mono text-slate-300 font-semibold flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-cyan-400" />
          <span>{label}</span>
          {aspectRatioHint && (
            <span className="text-[10px] text-slate-500 font-normal">
              ({aspectRatioHint})
            </span>
          )}
        </label>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-black/50 border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
              activeTab === 'url'
                ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Direct URL
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`px-2.5 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Upload File
          </button>
        </div>
      </div>

      {/* Input Tab: Direct URL */}
      {activeTab === 'url' && (
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Link className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="url"
              placeholder={placeholder}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white placeholder-slate-600 text-xs font-mono focus:border-cyan-400 focus:outline-none transition-colors"
            />
          </div>
          <button
            type="button"
            onClick={handleApplyUrl}
            disabled={isLoading || !urlInput.trim()}
            className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-semibold transition-all disabled:opacity-40 cursor-pointer flex items-center gap-1.5"
          >
            {isLoading ? (
              'Verifying...'
            ) : success ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Applied</span>
              </>
            ) : (
              'Apply'
            )}
          </button>
        </div>
      )}

      {/* Input Tab: File Upload with Local Optimization */}
      {activeTab === 'upload' && (
        <div>
          <label className="border-2 border-dashed border-white/15 hover:border-cyan-400/50 rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors bg-white/[0.01] hover:bg-white/[0.03]">
            <Upload className="w-6 h-6 text-cyan-400 mb-1" />
            <span className="text-xs font-mono text-slate-300 font-medium">
              Click to select and auto-optimize image
            </span>
            <span className="text-[10px] font-mono text-slate-500 mt-0.5">
              Client-side WebP compression (0$ paid storage cost)
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
              disabled={isLoading}
            />
          </label>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-1.5 text-xs text-rose-400 font-mono">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Live Preview Box */}
      {value && (
        <div className="relative rounded-xl border border-white/15 overflow-hidden bg-black/60 max-h-48 flex items-center justify-center p-2 group">
          <img
            src={value}
            alt="Asset Preview"
            className="max-h-44 w-auto object-contain rounded-lg"
            onError={() => setError('Image failed to render')}
          />
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/80 hover:bg-rose-600/80 text-white transition-colors cursor-pointer"
            title="Remove image"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
