import React, { useState, useEffect } from 'react'
import type { ProfileSettings, EducationItem } from '../../types'
import { getProfile, updateProfile } from '../../services/dbService'
import { ImageUploadWidget } from './ImageUploadWidget'
import { sound } from '../../utils/sound'
import {
  User,
  Save,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MapPin,
  Mail,
  Clock,
  Type,
  FileText,
  GraduationCap,
  Download,
  Plus,
  Trash2,
  ExternalLink,
  Phone,
} from 'lucide-react'

interface AdminProfileProps {
  onSaved?: () => void
}

const DEFAULT_PROFILE: ProfileSettings = {
  name: 'AFIQ',
  fullName: 'Afiq',
  headline: "HEY, I'M AFIQ.",
  subtitle: 'Creative Developer | Modern Web & Spatial Engineer',
  tagline: 'Turning Ideas Into Extraordinary Digital Experiences.',
  bio: 'A passionate Class 10 developer (SSC 2027 batch) whose curiosity ignited in Class 5, inspired by my elder brother. Starting on a mobile phone before transitioning to a laptop, my journey evolved from C & C++ (2022) and HTML/CSS/JS (2023) through relentless practice (2024), to Python & Firebase (2025), and modern 2026 web stacks (TypeScript, React 19, Tailwind v4, Three.js, Framer Motion). Driven by an ambitious vision for high-impact Video Editing, Motion Graphics & Creative Visual Design.',
  location: 'Rajshahi, Bangladesh',
  availability: 'Available for Select Opportunities & Creative Projects',
  email: 'iaafiq.rcs@gmail.com',
  avatarUrl: '/assets/afiq-avatar.png',
  outroHeadline: "LET'S BUILD SOMETHING EXTRAORDINARY",
  outroSubtitle: 'Open for visionary projects, spatial web collaborations, and creative technical frontiers.',
}

export const AdminProfile: React.FC<AdminProfileProps> = ({ onSaved }) => {
  const [profile, setProfile] = useState<ProfileSettings>(DEFAULT_PROFILE)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const data = await getProfile()
        if (data) {
          const rawSubtitle = data.subtitle || ''
          const cleanSubtitle = /AI|Machine Learning/i.test(rawSubtitle)
            ? DEFAULT_PROFILE.subtitle
            : rawSubtitle

          const rawBio = data.bio || ''
          const cleanBio = /Machine Learning|Artificial Intelligence/i.test(rawBio)
            ? DEFAULT_PROFILE.bio
            : rawBio

          const rawOutro = data.outroSubtitle || ''
          const cleanOutro = /AI|Machine Learning/i.test(rawOutro)
            ? DEFAULT_PROFILE.outroSubtitle
            : rawOutro

          const rawAvatar = data.avatarUrl || ''
          const cleanAvatar =
            rawAvatar.trim().length > 0 &&
            !rawAvatar.includes('photo-1534528741775-53994a69daeb')
              ? rawAvatar
              : DEFAULT_PROFILE.avatarUrl

          setProfile({
            ...DEFAULT_PROFILE,
            ...data,
            avatarUrl: cleanAvatar,
            subtitle: cleanSubtitle || DEFAULT_PROFILE.subtitle,
            bio: cleanBio || DEFAULT_PROFILE.bio,
            outroSubtitle: cleanOutro || DEFAULT_PROFILE.outroSubtitle,
          })
        }
      } catch (err) {
        console.error('Error loading profile:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    sound.playClick()

    try {
      await updateProfile(profile)
      sound.playSuccess()
      setMessage({ type: 'success', text: 'Profile configuration updated successfully in Firestore.' })
      if (onSaved) onSaved()
      setTimeout(() => setMessage(null), 4000)
    } catch (err: any) {
      sound.playClick()
      setMessage({ type: 'error', text: err.message || 'Failed to update profile.' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 font-mono text-sm">
        Loading profile settings from Firestore...
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-[#080d1a]/80 border border-white/10 backdrop-blur-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <User className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold text-white">Profile & Identity</h2>
          </div>
          <p className="text-xs text-slate-400">
            Control the hero headline, personal bio, contact email, and cinematic outro texts.
          </p>
        </div>

        <button
          onClick={handleSubmit}
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-xl border text-xs font-mono flex items-center gap-2.5 ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Hero Section Texts */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/60 border border-white/10 space-y-4">
          <h3 className="text-sm font-mono font-semibold text-cyan-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Hero Headline & Taglines</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Main Headline (Hero 3D)
              </label>
              <input
                type="text"
                value={profile.headline}
                onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Subtitle (Role / Title)
            </label>
            <input
              type="text"
              value={profile.subtitle}
              onChange={(e) => setProfile({ ...profile, subtitle: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Hero Tagline
            </label>
            <input
              type="text"
              value={profile.tagline}
              onChange={(e) => setProfile({ ...profile, tagline: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>
        </div>

        {/* Bio & Details */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/60 border border-white/10 space-y-4">
          <h3 className="text-sm font-mono font-semibold text-violet-400 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            <span>About Me Bio & Details</span>
          </h3>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Personal Bio (Rendered in About section)
            </label>
            <textarea
              rows={4}
              value={profile.bio}
              onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-sans leading-relaxed focus:border-cyan-400 focus:outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Location</span>
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Availability Status</span>
              </label>
              <input
                type="text"
                value={profile.availability}
                onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>Primary Email</span>
              </label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-cyan-400" />
              <span>Contact Phone / WhatsApp (Optional)</span>
            </label>
            <input
              type="text"
              value={profile.phone || ''}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="+880 1XXXXXXXXX"
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ImageUploadWidget
              label="Profile / Avatar Image"
              aspectRatioHint="Square 1:1"
              value={profile.avatarUrl || ''}
              onChange={(url) => setProfile({ ...profile, avatarUrl: url })}
            />
            <ImageUploadWidget
              label="Cover / Banner Image (Optional)"
              aspectRatioHint="Landscape 16:9"
              value={profile.coverUrl || ''}
              onChange={(url) => setProfile({ ...profile, coverUrl: url })}
            />
          </div>
        </div>

        {/* Geographic Identity & Location Details */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/60 border border-white/10 space-y-4">
          <h3 className="text-sm font-mono font-semibold text-cyan-400 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span>Geographic Identity & Location Details</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">Country</label>
              <input
                type="text"
                value={profile.country || ''}
                placeholder="Bangladesh"
                onChange={(e) => setProfile({ ...profile, country: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">Division / State</label>
              <input
                type="text"
                value={profile.division || ''}
                placeholder="Chittagong"
                onChange={(e) => setProfile({ ...profile, division: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">City / District</label>
              <input
                type="text"
                value={profile.city || ''}
                placeholder="Chittagong"
                onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Career Ambitions, Languages & Interests */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/60 border border-white/10 space-y-4">
          <h3 className="text-sm font-mono font-semibold text-violet-400 flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Career Ambitions, Languages & Interests</span>
          </h3>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">Career Goals & Vision</label>
            <textarea
              rows={3}
              value={profile.careerGoals || ''}
              placeholder="e.g. Advancing towards becoming a leading Creative Developer, mastering spatial web engineering, video editing & creative visual design."
              onChange={(e) => setProfile({ ...profile, careerGoals: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-sans leading-relaxed focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">Languages Known (comma-separated)</label>
              <input
                type="text"
                value={Array.isArray(profile.languages) ? profile.languages.join(', ') : (profile.languages || '')}
                placeholder="English, Bengali, Hindi"
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    languages: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">Interests & Hobbies (comma-separated)</label>
              <input
                type="text"
                value={Array.isArray(profile.interests) ? profile.interests.join(', ') : (profile.interests || '')}
                placeholder="3D Web Graphics, Video Editing, Creative Coding"
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    interests: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* CV / Resume Management */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/60 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-semibold text-emerald-400 flex items-center gap-2">
              <Download className="w-4 h-4" />
              <span>CV / Resume Download Management</span>
            </h3>
            {profile.cvUrl && (
              <a
                href={profile.cvUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline font-mono"
              >
                <span>Test CV Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
          <p className="text-xs text-slate-400">
            Provide a direct link or cloud link (Google Drive, Dropbox, GitHub, Cloudinary) to your downloadable CV. The &ldquo;Download CV&rdquo; button on the Hero and About sections will automatically link to this file.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                CV / Resume File URL
              </label>
              <input
                type="url"
                value={profile.cvUrl || ''}
                onChange={(e) => setProfile({ ...profile, cvUrl: e.target.value })}
                placeholder="https://drive.google.com/... or https://yourdomain.com/AFIQ_Resume.pdf"
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-300 mb-1.5">
                Suggested Download Filename
              </label>
              <input
                type="text"
                value={profile.cvFilename || ''}
                onChange={(e) => setProfile({ ...profile, cvFilename: e.target.value })}
                placeholder="AFIQ_Developer_Resume.pdf"
                className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Education Management */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/60 border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-mono font-semibold text-cyan-400 flex items-center gap-2">
              <GraduationCap className="w-4 h-4" />
              <span>Academic & Education Milestones</span>
            </h3>

            <button
              type="button"
              onClick={() => {
                sound.playClick()
                const currentEdu = Array.isArray(profile.education) ? [...profile.education] : []
                currentEdu.push({
                  id: `edu-${Date.now()}`,
                  institution: '',
                  degree: '',
                  fieldOfStudy: '',
                  startDate: '',
                  endDate: '',
                  current: true,
                  description: '',
                })
                setProfile({ ...profile, education: currentEdu })
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education</span>
            </button>
          </div>

          <p className="text-xs text-slate-400">
            List your university degree, college, or ongoing academic studies.
          </p>

          {Array.isArray(profile.education) && profile.education.length > 0 ? (
            <div className="space-y-4">
              {profile.education.map((edu: EducationItem, idx: number) => (
                <div
                  key={edu.id || idx}
                  className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-cyan-400 font-semibold">
                      Education Entry #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        sound.playClick()
                        const updated = (profile.education as EducationItem[]).filter(
                          (_, i) => i !== idx
                        )
                        setProfile({ ...profile, education: updated })
                      }}
                      className="p-1 rounded-lg text-slate-500 hover:text-red-400 transition-colors"
                      title="Remove entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Institution / University
                      </label>
                      <input
                        type="text"
                        value={edu.institution || ''}
                        onChange={(e) => {
                          const updated = [...(profile.education as EducationItem[])]
                          updated[idx] = { ...updated[idx], institution: e.target.value }
                          setProfile({ ...profile, education: updated })
                        }}
                        placeholder="e.g. University of Chittagong / Independent University"
                        className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Degree / Diploma
                      </label>
                      <input
                        type="text"
                        value={edu.degree || ''}
                        onChange={(e) => {
                          const updated = [...(profile.education as EducationItem[])]
                          updated[idx] = { ...updated[idx], degree: e.target.value }
                          setProfile({ ...profile, education: updated })
                        }}
                        placeholder="e.g. B.Sc. in Computer Science & Engineering"
                        className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Field of Study / Focus
                      </label>
                      <input
                        type="text"
                        value={edu.fieldOfStudy || ''}
                        onChange={(e) => {
                          const updated = [...(profile.education as EducationItem[])]
                          updated[idx] = { ...updated[idx], fieldOfStudy: e.target.value }
                          setProfile({ ...profile, education: updated })
                        }}
                        placeholder="Computer Science, Software Engineering"
                        className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Timeline / Years
                      </label>
                      <input
                        type="text"
                        value={edu.startDate || ''}
                        onChange={(e) => {
                          const updated = [...(profile.education as EducationItem[])]
                          updated[idx] = { ...updated[idx], startDate: e.target.value }
                          setProfile({ ...profile, education: updated })
                        }}
                        placeholder="2023 - Present"
                        className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        Brief Note / Honors
                      </label>
                      <input
                        type="text"
                        value={edu.description || ''}
                        onChange={(e) => {
                          const updated = [...(profile.education as EducationItem[])]
                          updated[idx] = { ...updated[idx], description: e.target.value }
                          setProfile({ ...profile, education: updated })
                        }}
                        placeholder="Science Group / Secondary School Certificate (SSC 2027)"
                        className="w-full px-3 py-2 rounded-lg bg-black/60 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 text-center text-xs text-slate-500">
              No education items configured yet. Click &ldquo;Add Education&rdquo; above to add your institution.
            </div>
          )}
        </div>

        {/* Cinematic Outro / Footer */}
        <div className="p-6 rounded-2xl bg-[#080d1a]/60 border border-white/10 space-y-4">
          <h3 className="text-sm font-mono font-semibold text-pink-400 flex items-center gap-2">
            <Type className="w-4 h-4" />
            <span>Cinematic Outro Banner</span>
          </h3>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Outro Headline
            </label>
            <input
              type="text"
              value={profile.outroHeadline || ''}
              onChange={(e) => setProfile({ ...profile, outroHeadline: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5">
              Outro Subtitle
            </label>
            <input
              type="text"
              value={profile.outroSubtitle || ''}
              onChange={(e) => setProfile({ ...profile, outroSubtitle: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white text-xs font-mono focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-black font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
