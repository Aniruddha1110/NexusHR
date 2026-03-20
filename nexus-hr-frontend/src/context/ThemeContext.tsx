import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

type Theme = 'dark' | 'light'

interface ThemeContextType {
  theme:       Theme
  toggleTheme: () => void
  isDark:      boolean
}

const ThemeContext = createContext<ThemeContextType>({
  theme:       'dark',
  toggleTheme: () => {},
  isDark:      true,
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    // Read saved preference from localStorage, default to dark
    return (localStorage.getItem('nexushr-theme') as Theme) ?? 'dark'
  })

  useEffect(() => {
    // Apply theme to <html> element so CSS [data-theme] selector works
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('nexushr-theme', theme)
  }, [theme])

  const toggleTheme = () =>
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  )
}

// Custom hook for easy use in any component
export const useTheme = () => useContext(ThemeContext)