import React, { useState, useEffect } from 'react'
import {
  Settings,
  Cloud,
  Database,
  CheckCircle2,
  Sparkles,
  Eye,
  Globe,
  Save,
  AlertCircle,
} from 'lucide-react'
import type { SectionVisibilitySettings, SEOSettings } from '../../types'
import {
  getSectionVisibility,
  updateSectionVisibility,
  DEFAULT_SECTION_VISIBILITY,
  getSEOSettings,
  updateSEOSettings,
  DEFAULT_SEO_SETTINGS,
} from '../../services/dbService'
import { ImageUploadWidget } from './ImageUploadWidget'
import { sound } from '../../utils/sound'

export const AdminSettings: React.FC = () => {
  // Visibility State
  const [visibility, setVisibility] = useState<SectionVisibilitySettings>(DEFAULT_SECTION_VISIBILITY)
  const [visibilityLoading, setVisibilityLoading] = useState(true)
  const [savingVisibility, setSavingVisibility] = useState(false)
  const [visMessage, setVisMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // SEO State
  const [seo, setSeo] = useState<SEOSettings>(DEFAULT_SEO_SETTINGS)
  const [keywordsText, setKeywordsText] = useState('')
  const [seoLoading, setSeoLoading] = useState(true)
  const [savingSeo, setSavingSeo] = useState(false)
  const [seoMessage, setSeoMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        const [visData, seoData] = await Promise.all([
          getSectionVisibility(),
          getSEOSettings(),
        ])
        setVisibility(visData)
        setSeo(seoData)
        setKeywordsText(seoData.keywords ? seoData.keywords.join(', ') : '')
      } catch (err) {
        console.warn('Error loading settings:', err)
      } finally {
        setVisibilityLoading(false)
        setSeoLoading(false)
      }
    }
    loadData()
  }, [])

  const handleToggleSection = (key: keyof SectionVisibilitySettings) => {
    sound.playClick()
    setVisibility((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  const handleSaveVisibility = async () => {
    sound.playClick()
    setSavingVisibility(true)
    setVisMessage(null)
    try {
      await updateSectionVisibility(visibility)
      sound.playSuccess()
      setVisMessage({ type: 'success', text: 'Section visibility configuration saved in Firestore.' })
      setTimeout(() => setVisMessage(null), 3500)
    } catch (err: any) {
      sound.playClick()
      setVisMessage({ type: 'error', text: err.message || 'Failed to save visibility settings.' })
    } finally {
      setSavingVisibility(false)
    }
  }

  const handleSaveSEO = async (e: React.FormEvent) => {
    e.preventDefault()
    sound.playClick()
    setSavingSeo(true)
    setSeoMessage(null)

    const parsedKeywords = keywordsText
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean)

    try {
      const payload: Partial<SEOSettings> = {
        ...seo,
        keywords: parsedKeywords,
      }
      await updateSEOSettings(payload)
      setSeo((prev) => ({ ...prev, ...payload }))
      sound.playSuccess()
      setSeoMessage({ type: 'success', text: 'SEO metadata updated successfully in Firestore.' })
      setTimeout(() => setSeoMessage(null), 3500)
    } catch (err: any) {
      sound.playClick()
      setSeoMessage({ type: 'error', text: err.message || 'Failed to save SEO settings.' })
    } finally {
      setSavingSeo(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Settings className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">System Settings &amp; Infrastructure</h2>
          </div>
          <p className="text-xs text-slate-400">
            Section visibility toggles, SEO metadata, free image CDN setup, and production guidelines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Firebase Connected</span>
          </span>
        </div>
      </div>

      {/* 1. Live Section Visibility Control */}
      <div className="p-6 rounded-2xl bg-[#080d1a]/70 border border-cyan-500/30 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Section Visibility Controls</h3>
              <p className="text-xs text-slate-400">
                Instantly show or hide specific sections on the public portfolio website.
              </p>
            </div>
          </div>

          <button
            onClick={handleSaveVisibility}
            disabled={savingVisibility || visibilityLoading}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_20px_rgba(0,240,255,0.3)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingVisibility ? 'Saving...' : 'Save Visibility'}</span>
          </button>
        </div>

        {visMessage && (
          <div
            className={`p-3.5 rounded-xl text-xs font-mono flex items-center gap-2 ${
              visMessage.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border border-red-500/30 text-red-300'
            }`}
          >
            {visMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{visMessage.text}</span>
          </div>
        )}

        {/* Section Toggles Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {[
            { key: 'hero' as const, label: 'Hero Intro & 3D Title', desc: 'Main futuristic intro and 3D canvas' },
            { key: 'about' as const, label: 'About Me & Milestones', desc: 'Personal bio, academic journey, education' },
            { key: 'services' as const, label: 'What I Create / Services', desc: 'Service offerings & engineering cards' },
            { key: 'skills' as const, label: 'Skills & Tech Stack', desc: 'Interactive animated technology grids' },
            { key: 'featured' as const, label: 'Flagship Featured Project', desc: 'Deep dive into premier deployed app' },
            { key: 'projects' as const, label: 'Featured Projects Showcase', desc: 'Searchable grid of selected works' },
            { key: 'creative' as const, label: 'Creative Works Gallery', desc: 'Graphics, posters, branding showcase' },
            { key: 'journey' as const, label: 'Learning Journey Timeline', desc: 'Milestones & engineering evolution' },
            { key: 'whatsNew' as const, label: "What's New & System Releases", desc: 'Version specs, updates & announcement feed' },
            { key: 'reviews' as const, label: 'Visitor Reviews & Testimonials', desc: 'Community star ratings & feedback' },
            { key: 'contact' as const, label: 'Direct Transmissions / Contact', desc: 'Working contact form & socials' },
          ].map((item) => {
            const isVisible = visibility[item.key]
            return (
              <div
                key={item.key}
                onClick={() => handleToggleSection(item.key)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  isVisible
                    ? 'bg-white/[0.04] border-cyan-500/30 hover:border-cyan-500/50'
                    : 'bg-black/40 border-white/5 opacity-60 hover:opacity-80'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-white font-mono">{item.label}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                </div>
                <div
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 ${
                    isVisible ? 'bg-cyan-500' : 'bg-white/20'
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition duration-200 ${
                      isVisible ? 'translate-x-4.5' : 'translate-x-1'
                    }`}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 2. SEO & Social Meta Configuration */}
      <form
        onSubmit={handleSaveSEO}
        className="p-6 rounded-2xl bg-[#080d1a]/70 border border-violet-500/30 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">SEO &amp; OpenGraph Social Metadata</h3>
              <p className="text-xs text-slate-400">
                Optimize search engine indexing and social link preview embeds.
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSeo || seoLoading}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{savingSeo ? 'Saving...' : 'Save SEO'}</span>
          </button>
        </div>

        {seoMessage && (
          <div
            className={`p-3.5 rounded-xl text-xs font-mono flex items-center gap-2 ${
              seoMessage.type === 'success'
                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border border-red-500/30 text-red-300'
            }`}
          >
            {seoMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{seoMessage.text}</span>
          </div>
        )}

        <div className="space-y-4 text-xs font-mono">
          <div>
            <label className="block text-slate-300 mb-1.5">Page Title (&lt;title&gt;)</label>
            <input
              type="text"
              value={seo.title || ''}
              onChange={(e) => setSeo({ ...seo, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-slate-300 mb-1.5">Meta Description</label>
            <textarea
              rows={2}
              value={seo.description || ''}
              onChange={(e) => setSeo({ ...seo, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:border-cyan-400 focus:outline-none font-sans"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 mb-1.5">Author</label>
              <input
                type="text"
                value={seo.author || ''}
                onChange={(e) => setSeo({ ...seo, author: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 mb-1.5">Twitter / X Handle</label>
              <input
                type="text"
                value={seo.twitterHandle || ''}
                placeholder="@afiq_dev"
                onChange={(e) => setSeo({ ...seo, twitterHandle: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 mb-1.5">Keywords (comma-separated)</label>
            <input
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="AFIQ, Portfolio, Creative Developer, Three.js, React 19, Modern Web"
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <ImageUploadWidget
              label="OpenGraph Social Share Image (1200x630px Recommended)"
              aspectRatioHint="16:9 Landscape"
              value={seo.ogImage || ''}
              onChange={(url) => setSeo({ ...seo, ogImage: url })}
            />
          </div>
        </div>
      </form>

      {/* 3. Free External Image Hosting Architecture */}
      <div className="p-6 rounded-2xl bg-[#080d1a]/70 border border-white/10 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Cloud className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">0$ Paid Storage Architecture</h3>
            <p className="text-xs text-slate-400">
              Avoid Firebase Cloud Storage bills by using direct image URLs or free image CDN upload.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Method A */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
            <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
              Method 1: Direct Image URL Paste (Recommended)
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Upload your images to free hosts like <strong>ImgBB</strong>, <strong>Postimages</strong>, <strong>GitHub Releases/Repo</strong>, or <strong>Unsplash</strong>, then copy and paste the direct image link into any thumbnail or photo field.
            </p>
          </div>

          {/* Method B */}
          <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
            <h4 className="text-xs font-mono font-bold text-violet-300 uppercase tracking-wider">
              Method 2: Cloudinary Unsigned Upload (Optional)
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Add your Cloudinary Cloud Name and unsigned Upload Preset to <code className="text-violet-300 text-[11px]">.env</code>:
            </p>
            <div className="p-2 rounded bg-black/60 border border-white/5 font-mono text-[10px] text-slate-400 space-y-1">
              <div>VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name</div>
              <div>VITE_CLOUDINARY_UPLOAD_PRESET=your_preset</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Connected Firebase Project */}
      <div className="p-6 rounded-2xl bg-[#080d1a]/70 border border-white/10 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Active Firebase Project Telemetry</h3>
            <p className="text-xs text-slate-400">Production credentials initialized in modular SDK.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
            <span className="text-slate-400">Project ID:</span>
            <span className="text-white font-bold">my-web-b8034</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
            <span className="text-slate-400">Auth Domain:</span>
            <span className="text-white font-bold">my-web-b8034.firebaseapp.com</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
            <span className="text-slate-400">Primary Admin:</span>
            <span className="text-cyan-300 font-bold">contact.afiq16@gmail.com</span>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
            <span className="text-slate-400">Hosting Mode:</span>
            <span className="text-emerald-400 font-bold">SPA Client Routed</span>
          </div>
        </div>
      </div>

      {/* 5. Dynamic Section Auto-Visibility Rule */}
      <div className="p-6 rounded-2xl bg-[#080d1a]/70 border border-white/10 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h3 className="text-base font-bold text-white">Zero Fake Content Policy</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          Your portfolio is designed to always remain authentic. When any collection has <strong>0 published entries</strong> (e.g., when you have not yet added a project), that entire section and its corresponding navigation link will smoothly hide themselves from the live website without generating layout errors or blank gaps.
        </p>
      </div>
    </div>
  )
}
