import React, { createContext, useContext, useState, useEffect } from 'react'

export type BlogThemeMode = 'dark' | 'light'

interface BlogThemeContextType {
  theme: BlogThemeMode
  toggleTheme: () => void
  distractionFree: boolean
  setDistractionFree: (val: boolean) => void
  toggleDistractionFree: () => void
  fontSize: 'normal' | 'large' | 'xlarge'
  setFontSize: (size: 'normal' | 'large' | 'xlarge') => void
}

const BlogThemeContext = createContext<BlogThemeContextType | undefined>(undefined)

export const BlogThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<BlogThemeMode>(() => {
    const saved = localStorage.getItem('afiq_blog_theme')
    return (saved === 'light' ? 'light' : 'dark') as BlogThemeMode
  })

  const [distractionFree, setDistractionFree] = useState(false)
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal')

  useEffect(() => {
    localStorage.setItem('afiq_blog_theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const toggleDistractionFree = () => {
    setDistractionFree((prev) => !prev)
  }

  return (
    <BlogThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        distractionFree,
        setDistractionFree,
        toggleDistractionFree,
        fontSize,
        setFontSize,
      }}
    >
      <div className={theme === 'light' ? 'afiq-blog-light' : 'afiq-blog-dark'}>
        {children}
      </div>
    </BlogThemeContext.Provider>
  )
}

export const useBlogTheme = () => {
  const context = useContext(BlogThemeContext)
  if (!context) {
    throw new Error('useBlogTheme must be used within BlogThemeProvider')
  }
  return context
}
