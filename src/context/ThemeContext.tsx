
import React, { createContext, useContext, useEffect } from 'react';

type Theme = 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Always dark, no state needed
  const theme: Theme = 'dark';
  
  // No-op function for compatibility
  const toggleTheme = () => { console.log("Theme is locked to Dark Mode"); };

  // Ensure body classes are correct on mount
  useEffect(() => {
    // 1. Remove light mode class
    document.body.classList.remove('light-mode');
    
    // 2. Add Project Lumina background
    document.body.classList.add('bg-lumina');
    
    // 3. FORCE TAILWIND DARK MODE
    // This is critical for any class prefixed with `dark:` to work
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
