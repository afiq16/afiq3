import { useState, useEffect, useCallback } from 'react'
import type {
  Project,
  Skill,
  ServiceOffer,
  CreativeWork,
  JourneyMilestone,
  VisitorReview,
  SocialLinkItem,
  ProfileSettings,
  StatItem,
} from '../types'
import {
  getProfile,
  getProjects,
  getSkills,
  getServices,
  getCreativeWorks,
  getJourney,
  getReviews,
  getSocialLinks,
} from '../services/dbService'
import { PERSONAL_INFO, JOURNEY, SKILLS, SERVICES } from '../data/portfolioData'

const DEFAULT_PROFILE: ProfileSettings = {
  name: PERSONAL_INFO.name,
  fullName: PERSONAL_INFO.fullName,
  headline: PERSONAL_INFO.headline,
  subtitle: PERSONAL_INFO.subtitle,
  tagline: PERSONAL_INFO.tagline,
  bio: PERSONAL_INFO.bio,
  location: PERSONAL_INFO.location,
  availability: PERSONAL_INFO.availability,
  email: PERSONAL_INFO.email,
  avatarUrl: '/assets/afiq-avatar.png',
  outroHeadline: "LET'S BUILD SOMETHING EXTRAORDINARY",
  outroSubtitle: 'Open for visionary projects, spatial web collaborations, and creative technical frontiers.',
}

export function usePortfolioData(options?: { includeScheduled?: boolean }) {
  const includeScheduled = options?.includeScheduled ?? false
  const [profile, setProfile] = useState<ProfileSettings>(DEFAULT_PROFILE)
  const [projects, setProjects] = useState<Project[]>([])
  const [skills, setSkills] = useState<Skill[]>([])
  const [services, setServices] = useState<ServiceOffer[]>([])
  const [creativeWorks, setCreativeWorks] = useState<CreativeWork[]>([])
  const [journey, setJourney] = useState<JourneyMilestone[]>([])
  const [reviews, setReviews] = useState<VisitorReview[]>([])
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(async () => {
    try {
      const [
        profileData,
        projectsData,
        skillsData,
        servicesData,
        creativeData,
        journeyData,
        reviewsData,
        socialsData,
      ] = await Promise.all([
        getProfile(),
        getProjects(true, includeScheduled),
        getSkills(true),
        getServices(true),
        getCreativeWorks(true),
        getJourney(true),
        getReviews('approved'),
        getSocialLinks(true),
      ])

      // Profile: Use Firestore if saved, else default with strict AI/ML sanitization
      if (profileData) {
        const rawSubtitle = profileData.subtitle || ''
        const cleanSubtitle = /AI|Machine Learning/i.test(rawSubtitle)
          ? DEFAULT_PROFILE.subtitle
          : rawSubtitle

        const rawBio = profileData.bio || ''
        const cleanBio = /Machine Learning|Artificial Intelligence/i.test(rawBio)
          ? DEFAULT_PROFILE.bio
          : rawBio

        const rawOutro = profileData.outroSubtitle || ''
        const cleanOutro = /AI|Machine Learning/i.test(rawOutro)
          ? DEFAULT_PROFILE.outroSubtitle
          : rawOutro

        const rawAvatar = profileData.avatarUrl || ''
        const cleanAvatar =
          rawAvatar.trim().length > 0 &&
          !rawAvatar.includes('photo-1534528741775-53994a69daeb')
            ? rawAvatar
            : DEFAULT_PROFILE.avatarUrl

        setProfile({
          ...DEFAULT_PROFILE,
          ...profileData,
          avatarUrl: cleanAvatar,
          subtitle: cleanSubtitle || DEFAULT_PROFILE.subtitle,
          bio: cleanBio || DEFAULT_PROFILE.bio,
          outroSubtitle: cleanOutro || DEFAULT_PROFILE.outroSubtitle,
        })
      }

      setProjects(projectsData || [])

      // Skills: Filter out any legacy AI/ML items from Firestore, ensuring pure human-mastered skills
      const filteredSkills = (skillsData || []).filter(
        (s) => !/AI|Machine Learning|PyTorch|Neural|Autonomous agent/i.test(`${s.name} ${s.category} ${s.description} ${s.highlight}`)
      )
      const hasFoundationalSkills = filteredSkills.some(
        (s) => s.name === 'C & C++' || s.name.startsWith('C &') || s.name === 'C'
      )
      setSkills(
        filteredSkills.length >= 6 && hasFoundationalSkills
          ? filteredSkills
          : SKILLS
      )

      // Services: Filter out any legacy services with AI
      const filteredServices = (servicesData || []).filter(
        (s) => !/AI|Machine Learning/i.test(`${s.title} ${s.subtitle} ${s.description} ${(s.items || []).join(' ')}`)
      )
      setServices(
        filteredServices.length > 0 ? filteredServices : SERVICES
      )

      setCreativeWorks(creativeData || [])

      // Journey: Filter out any legacy roadmap milestones mentioning AI or ML
      const filteredJourney = (journeyData || []).filter(
        (j) => !/Machine Learning|Autonomous Systems|AI/i.test(`${j.title} ${j.description} ${(j.skillsLearned || []).join(' ')}`)
      )
      const isLegacyJourney = filteredJourney.some(
        (j) => j.title === 'First Code & Python Mastery' || (j.year === '2023' && j.title?.includes('Python'))
      )
      setJourney(
        filteredJourney.length >= 5 && !isLegacyJourney
          ? filteredJourney
          : JOURNEY
      )

      setReviews(reviewsData || [])
      setSocialLinks(socialsData || [])
    } catch (err) {
      console.warn('Error loading dynamic portfolio data from Firestore, falling back to verified standards:', err)
      setProjects([])
      setSkills(SKILLS)
      setServices(SERVICES)
      setCreativeWorks([])
      setJourney(JOURNEY)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const featuredProject = projects.find((p) => p.featured) || (projects.length > 0 ? projects[0] : undefined)

  // Real stats calculated dynamically from active data, preventing fake/hardcoded numbers
  const dynamicStats: StatItem[] = [
    {
      label: 'Projects Created',
      value: projects.length > 0 ? `${projects.length}` : '0',
      subtext: projects.length > 0 ? 'Live in Showcase' : 'Starting Fresh',
      icon: 'FolderGit2',
    },
    {
      label: 'Skills & Tools',
      value: skills.length > 0 ? `${skills.length}` : '0',
      subtext: skills.length > 0 ? 'Active Tech Stack' : 'Expanding Stack',
      icon: 'Layers',
    },
    {
      label: 'Curiosity & Passion',
      value: '100%',
      subtext: 'Obsessed with Quality',
      icon: 'Sparkles',
    },
    {
      label: 'Learning Milestones',
      value: journey.length > 0 ? `${journey.length}` : '0',
      subtext: 'Roadmap Phases',
      icon: 'Milestone',
    },
  ]

  return {
    profile,
    projects,
    featuredProject,
    skills,
    services,
    creativeWorks,
    journey,
    journeyMilestones: journey,
    reviews,
    socialLinks,
    stats: dynamicStats,
    loading,
    refresh: fetchData,
  }
}
